import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UsePipes,
  ValidationPipe
} from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { CreateUserDto } from 'src/port/response/dto/create.user.dto';
import { UserService } from './user.service';

@Controller('user')
@UsePipes(new ValidationPipe())
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('/all')
  getAllUsers() {
    return this.userService.findAll();
  }

  @Get('/:id')
  getUserById(@Param('id') id: string) {
    return this.userService.findOne(Number(id));
  }

  @Post('/create')
  createUser(@Body() userData: CreateUserDto) {
    const user = {
      name: userData.name,
      email: userData.email,
      password: userData.password,
      age: userData.age,
      isActive: userData.isActive,
    };
    return this.userService.create(user);
  }

  @Patch('/:id')
  updateUser(@Param('id') id: string, @Body() updateData: Partial<any>) {
    // Implement update logic here
    return this.userService.update(Number(id), updateData);
  }

  @Delete('/:id')
  deleteUser(@Param('id') id: string) {
    return this.userService.remove(Number(id));
  }
}
