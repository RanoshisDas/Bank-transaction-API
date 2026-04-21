import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Request,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UserCreateDto } from '../dtos/user-create.dto';
import { LoginDto } from '../dtos/login.dto';
import { TransactionCreateDto } from '../dtos/transaction-create.dto';
import { JwtAuthGuard } from '../guard/jwt-auth.guard';
import {UserDto} from "../dtos/user.dto";
import {Serialize} from "../interceptors/serialize.interceptor";
import {TransactionDto} from "../dtos/transaction.dto";

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  register(@Body() dto: UserCreateDto) {
    return this.usersService.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.usersService.login(dto);
  }

  @Get('profile')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Serialize(UserDto)
  getProfile(@Request() req:any) {
    return req.user;
  }

  @Patch('deposit')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Serialize(TransactionDto)
  deposit(@Request() req:any, @Body() dto: TransactionCreateDto) {
    return this.usersService.deposit(req.user.id, dto);
  }

  @Patch('withdraw')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Serialize(TransactionDto)
  withdraw(@Request() req:any, @Body() dto: TransactionCreateDto) {
    return this.usersService.withdraw(req.user.id, dto);
  }

  @Delete('close')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  closeAccount(@Request() req) {
    return this.usersService.closeAccount(req.user.id);
  }
}
