import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from './transaction.entity';

@Injectable()
export class TransactionsService {
  constructor(@InjectRepository(Transaction) private readonly transactionRepository: Repository<Transaction>) {}

    createTransaction(tans: Partial<Transaction>) {
      const transaction=this.transactionRepository.create(tans);
      return this.transactionRepository.save(transaction);
    }

    getTransactions(userId: number) {
    return this.transactionRepository.find({
        where: { user: { id: userId } },
        order: { date: 'DESC' },
        relations: ['user'],
    });
  }

  async getTransactionById(id:number){
      const tran=await this.transactionRepository.findOne({where:{id},relations:['user']});
      if(!tran) throw new NotFoundException('Transaction not found');
      return tran;
  }
}
