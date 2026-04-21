import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsService } from './transactions.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Transaction } from './transaction.entity';

const mockTransaction = (overrides = {}): Partial<Transaction> => ({
  id: 1,
  preAmount: 500,
  postAmount: 600,
  credit: 100,
  debit: 0,
  date: new Date('2024-01-01'),
  description: 'salary',
  ...overrides,
});

const makeTransactionRepo = (overrides: Partial<Record<string, jest.Mock>> = {}) => ({
  find: jest.fn(),
  ...overrides,
});

async function buildModule(txRepo: any) {
  const module: TestingModule = await Test.createTestingModule({
    providers: [
      TransactionsService,
      { provide: getRepositoryToken(Transaction), useValue: txRepo },
    ],
  }).compile();
  return module.get<TransactionsService>(TransactionsService);
}

describe('TransactionsService', () => {
  it('should be defined', async () => {
    const service = await buildModule(makeTransactionRepo());
    expect(service).toBeDefined();
  });

  describe('getTransactions', () => {
    it('returns all transactions for the user ordered by date DESC', async () => {
      const txs = [
        mockTransaction({ id: 2, date: new Date('2024-01-02') }),
        mockTransaction({ id: 1, date: new Date('2024-01-01') }),
      ];
      const txRepo = makeTransactionRepo({ find: jest.fn().mockResolvedValue(txs) });
      const service = await buildModule(txRepo);

      const result = await service.getTransactions(5);

      expect(txRepo.find).toHaveBeenCalledWith({
        where: { user: { id: 5 } },
        order: { date: 'DESC' },
      });
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe(2);
    });

    it('returns an empty array when user has no transactions', async () => {
      const txRepo = makeTransactionRepo({ find: jest.fn().mockResolvedValue([]) });
      const service = await buildModule(txRepo);

      const result = await service.getTransactions(99);

      expect(result).toEqual([]);
    });
  });
});
