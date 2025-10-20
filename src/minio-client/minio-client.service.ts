import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { MinioService } from 'nestjs-minio-client';
import { config } from './config';
import { BufferedFile } from './file.model';
import { randomUUID } from 'crypto';

@Injectable()
export class MinioClientService {
  private readonly logger = new Logger(MinioClientService.name);
  private readonly baseBucket = config.MINIO_BUCKET;
  private readonly maxFileSize = 50 * 1024 * 1024;

  constructor(private readonly minio: MinioService) {}

  public get client() {
    return this.minio.client;
  }

  public async upload(
    file: BufferedFile,
    baseBucket: string = this.baseBucket,
  ) {
    const allowedMimeTypes = [
      'video/mp4',
      'image/jpeg',
      'image/png',
      'image/jpg',
      'application/pdf',
      'text/plain',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'application/zip',
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new HttpException(
        `File type ${file.mimetype} is not supported`,
        HttpStatus.BAD_REQUEST,
      );
    }

    if (file.size > this.maxFileSize) {
      throw new HttpException(
        `File size exceeds the limit of ${this.maxFileSize / (1024 * 1024)}MB`,
        HttpStatus.BAD_REQUEST,
      );
    }

    const ext = file.originalname.substring(file.originalname.lastIndexOf('.'));
    const fileName = `${randomUUID()}${ext}`;

    const metaData = {
      'Content-Type': file.mimetype,
      'X-Amz-Meta-OriginalName': encodeURIComponent(file.originalname),
    };

    try {
      await this.client.putObject(baseBucket, fileName, file.buffer, metaData);
      this.logger.log(`✅ File uploaded successfully: ${fileName}`);

      return {
        fileName,
        url: `http://${config.MINIO_ENDPOINT}:${config.MINIO_PORT}/${config.MINIO_BUCKET}/${fileName}`,
      };
    } catch (err) {
      this.logger.error(`❌ Upload failed: ${err.message}`);
      throw new HttpException(
        'Error uploading file',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  public async getFileUrl(
    objectName: string,
    baseBucket: string = this.baseBucket,
  ) {
    try {
      const url = `${config.MINIO_ENDPOINT}:${config.MINIO_PORT}/${baseBucket}/${objectName}`;
      return { url };
    } catch (err) {
      this.logger.error(`❌ Get URL failed: ${err.message}`);
      throw new HttpException(
        'Error getting file URL',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  public async delete(
    objectName: string,
    baseBucket: string = this.baseBucket,
  ) {
    try {
      await this.client.removeObject(baseBucket, objectName);
      this.logger.log(`🗑️ File deleted: ${objectName}`);
      return { message: 'File deleted successfully' };
    } catch (err) {
      this.logger.error(`❌ Delete failed: ${err.message}`);
      throw new HttpException(
        'Error deleting file',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
