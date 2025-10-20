import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FileEntity } from './file.enitty';

@Injectable()
export class FileRepository {
  constructor(
    @InjectRepository(FileEntity)
    private readonly repo: Repository<FileEntity>,
  ) {}

  async createFile(userId: string, url: string) {
    const file = this.repo.create({
      userId,
      url,
    });
    return await this.repo.save(file);
  }

  async deleteFileByUrl(url: string) {
    return this.repo.delete({ url });
  }

  async findByUser(userId: string) {
    return this.repo.find({ where: { userId } });
  }
}
