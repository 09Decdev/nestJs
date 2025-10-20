import {
  Controller,
  Post,
  Req,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import * as fileModel from 'src/minio-client/file.model';
import { FileUploadService } from './file-upload.service';
import { BufferedFile } from 'src/minio-client/file.model';

@Controller('file-upload')
export class FileUploadController {
  constructor(private readonly fileUploadService: FileUploadService) {}

  @Post('single')
  @UseInterceptors(FileInterceptor('file'))
  async uploadSingle(@UploadedFile() file: fileModel.BufferedFile) {
    const userId = 'user1'; // lấy từ token
    return this.fileUploadService.upLoadFile(file, userId);
  }

  @Post('multiple')
  @UseInterceptors(FilesInterceptor('files', 10))
  async uploadMultiple(@UploadedFiles() files: BufferedFile[], @Req() req) {
    const userId = req.user?.id ?? 'nguyenhungvy'; // hoặc lấy từ auth
    return this.fileUploadService.uploadFiles(files, userId);
  }
}
