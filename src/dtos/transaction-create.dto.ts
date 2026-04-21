import { IsNotEmpty, IsNumber, IsPositive, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TransactionCreateDto {
  @ApiProperty({ example: 500, description: 'Amount must be a positive number' })
  @IsNumber()
  @IsPositive()
  @IsNotEmpty()
  amount: number;

  @ApiProperty({ example: 'Monthly salary' })
  @IsString()
  description: string;
}
