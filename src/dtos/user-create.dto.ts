import {IsEmail, IsNotEmpty, IsNumberString, IsString, Matches, MaxLength, MinLength} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UserCreateDto {
  @ApiProperty({ example: 'Ranoshis Das' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'ranoshisdas@gmail.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: '6294209813' })
  @IsNumberString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(10)
  contact: string;

  @ApiProperty({ example: 'Password123', minLength: 6 })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, { message: 'password too weak' })
  password: string;
}
