import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Repository } from 'typeorm/browser/repository/Repository.js';
import { ResourceNotFoundException } from 'src/port/exception/custom.exception';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) {  }

    findAll(): Promise<User[]> {
        return this.userRepository.find();
    }
    async findOne(id: number): Promise<User> {
        const user = await this.userRepository.findOneBy({id });
        if (!user) {
            throw new ResourceNotFoundException('User', id);
        }
        return user;
    }
    create(user: Partial<User>): Promise<User> {
        const newUser = this.userRepository.create(user);
        return this.userRepository.save(newUser);
    }

    async update(id:number, updateData: Partial<User>): Promise<any> {
        await this.userRepository.update(id, updateData);
        return this.userRepository.findOneBy({id});
    }

    async remove(id: number): Promise<any> {
        await this.findOne(id);
        return this.userRepository.delete(id);
    }
}
