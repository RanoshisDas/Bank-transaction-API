import {Controller, Get, Param, Request, UseGuards} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TransactionsService } from './transactions.service';
import { JwtAuthGuard } from '../guard/jwt-auth.guard';
import {Serialize} from "../interceptors/serialize.interceptor";
import {TransactionDto} from "../dtos/transaction.dto";

@ApiTags('Transactions')
@Controller('transactions')
@Serialize(TransactionDto)
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  getTransactions(@Request() req) {
    return this.transactionsService.getTransactions(req.user.id);
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  getTransactionById(@Param('id') id:string){
      return this.transactionsService.getTransactionById(parseInt(id));
  }

}
