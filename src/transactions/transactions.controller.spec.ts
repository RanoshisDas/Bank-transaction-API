import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';
import { Transaction } from './transaction.entity';

const mockTransactionsService = () => ({
  getTransactions: jest.fn(),
});

describe('TransactionsController', () => {
  let controller: TransactionsController;
  let service: ReturnType<typeof mockTransactionsService>;

  beforeEach(async () => {
    service = mockTransactionsService();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionsController],
      providers: [{ provide: TransactionsService, useValue: service }],
    }).compile();

    controller = module.get<TransactionsController>(TransactionsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getTransactions', () => {
    it('extracts userId from request and returns transaction list', async () => {
      const mockTxs: Partial<Transaction>[] = [
        { id: 1, credit: 200, debit: 0, description: 'salary', preAmount: 0, postAmount: 200, date: new Date() },
        { id: 2, credit: 0, debit: 50, description: 'coffee', preAmount: 200, postAmount: 150, date: new Date() },
      ];
      const req = { user: { id: 4 } };
      service.getTransactions.mockResolvedValue(mockTxs);

      const result = await controller.getTransactions(req);

      expect(service.getTransactions).toHaveBeenCalledWith(4);
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe(1);
    });

    it('returns an empty array when there are no transactions', async () => {
      const req = { user: { id: 4 } };
      service.getTransactions.mockResolvedValue([]);

      const result = await controller.getTransactions(req);

      expect(result).toEqual([]);
    });
  });
});
