import {
    IsBoolean,
    IsEmail,
    IsNotEmpty,
    IsString,
    Length,
    Max,
    Min
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @Length(8, 20)
  @IsNotEmpty()
  password: string;

  @Min(1)
  @Max(100)
  age: number;

  @IsBoolean()
  isActive: boolean;
}
