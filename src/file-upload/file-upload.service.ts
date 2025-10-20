import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BufferedFile } from 'src/minio-client/file.model';
import { MinioClientService } from './../minio-client/minio-client.service';
import { FileRepository } from './file.repository';
import { FileEntity } from './file.enitty';

@Injectable()
export class FileUploadService {
  constructor(
    private readonly minioClientService: MinioClientService,
    private readonly fileRepository: FileRepository,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Upload 1 file đơn lẻ
   */
  async upLoadFile(image: BufferedFile, userId: string) {
    const uploaded = await this.minioClientService.upload(image);
    await this.fileRepository.createFile(userId, uploaded.url);
    return { image_url: uploaded.url };
  }

  /**
   * Upload nhiều file kèm rollback cả MinIO và DB nếu lỗi
   */
  async uploadFiles(images: BufferedFile[], userId: string) {
    const uploadedUrls: string[] = [];

    try {
      // 1. Upload từng file, rollback ngay nếu lỗi trong lúc upload
      for (const img of images) {
        try {
          const uploaded = await this.minioClientService.upload(img);
          uploadedUrls.push(uploaded.url);
        } catch (uploadErr) {
          // rollback các file đã upload trước đó
          await Promise.all(
            uploadedUrls.map(async (url) => {
              try {
                const filename = this.getFileNameFromUrl(url);
                if (filename) await this.minioClientService.delete(filename);
              } catch (e) {
                console.error(
                  `❌ Rollback failed file (upload stage): ${url}`,
                  e,
                );
              }
            }),
          );
          throw uploadErr;
        }
      }

      // 2. Transaction lưu vào DB
      await this.dataSource.transaction(async (manager) => {
        const fileRepo = manager.getRepository(FileEntity);

        for (const url of uploadedUrls) {
          const entity = await this.fileRepository.createFile(userId, url);
          await fileRepo.save(entity);
        }
      });

      return { image_urls: uploadedUrls };
    } catch (error) {
      // 3. Rollback MinIO nếu transaction DB fail
      await Promise.all(
        uploadedUrls.map(async (url) => {
          try {
            const filename = this.getFileNameFromUrl(url);
            if (filename) {
              await this.minioClientService.delete(filename);
            }
          } catch (deleteError) {
            console.error(
              `❌ Failed to delete file during rollback (DB stage): ${url}`,
              deleteError,
            );
          }
        }),
      );

      throw error;
    }
  }


  private getFileNameFromUrl(url: string): string | null {
    try {
      const pathname = new URL(url).pathname;
      return pathname.split('/').pop() ?? null;
    } catch (err) {
      console.error(`Invalid file URL: ${url}`, err);
      return null;
    }
  }
}
