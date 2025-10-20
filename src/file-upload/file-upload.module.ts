import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MinioClientModule } from 'src/minio-client/minio-client.module';
import { FileUploadController } from './file-upload.controller';
import { FileUploadService } from './file-upload.service';
import { FileEntity } from './file.enitty';
import { FileRepository } from './file.repository';

@Module({
  imports: [MinioClientModule, TypeOrmModule.forFeature([FileEntity])],
  providers: [FileUploadService,FileRepository],
  controllers: [FileUploadController],
})
export class FileUploadModule {}

