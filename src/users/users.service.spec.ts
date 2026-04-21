import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Transaction } from '../transactions/transaction.entity';
import { JwtService } from '@nestjs/jwt';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import * as crypto from 'crypto';

const hashPassword = (pw: string) =>
  crypto.createHash('sha256').update(pw).digest('hex');

const mockUser = (): User =>
  ({
    id: 1,
    name: 'John Doe',
    email: 'john@example.com',
    contact: '1234567890',
    password: hashPassword('Password1'),
    balance: 500,
    isClosed: false,
    transactions: [],
  }) as User;

const makeUserRepo = (overrides: Partial<Record<string, jest.Mock>> = {}) => ({
  findOne: jest.fn(),
  create: jest.fn((dto) => dto),
  save: jest.fn(async (u) => u),
  ...overrides,
});

const makeTxRepo = () => ({
  create: jest.fn((dto) => dto),
  save: jest.fn(async (t) => t),
  find: jest.fn(),
});

const makeJwt = () => ({
  sign: jest.fn(() => 'mock-token'),
});

async function buildModule(userRepo: any, txRepo: any, jwt: any) {
  const module: TestingModule = await Test.createTestingModule({
    providers: [
      UsersService,
      { provide: getRepositoryToken(User), useValue: userRepo },
      { provide: getRepositoryToken(Transaction), useValue: txRepo },
      { provide: JwtService, useValue: jwt },
    ],
  }).compile();
  return module.get<UsersService>(UsersService);
}

// ─── register ────────────────────────────────────────────────────────────────

describe('UsersService – register', () => {
  it('registers a new user and returns without password', async () => {
    const userRepo = makeUserRepo({ findOne: jest.fn().mockResolvedValue(null) });
    const service = await buildModule(userRepo, makeTxRepo(), makeJwt());

    const result = await service.register({
      name: 'John Doe',
      email: 'john@example.com',
      contact: '1234567890',
      password: 'Password1',
    });

    expect(result.message).toBe('User registered successfully');
    expect((result.user as any).password).toBeUndefined();
    expect(userRepo.save).toHaveBeenCalled();
  });

  it('throws ConflictException when email is taken', async () => {
    const userRepo = makeUserRepo({ findOne: jest.fn().mockResolvedValue(mockUser()) });
    const service = await buildModule(userRepo, makeTxRepo(), makeJwt());

    await expect(
      service.register({ name: 'A', email: 'john@example.com', contact: '9999', password: 'Password1' }),
    ).rejects.toThrow(ConflictException);
  });

  it('throws ConflictException when contact is taken', async () => {
    const userRepo = makeUserRepo({
      findOne: jest
        .fn()
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(mockUser()),
    });
    const service = await buildModule(userRepo, makeTxRepo(), makeJwt());

    await expect(
      service.register({ name: 'A', email: 'new@example.com', contact: '1234567890', password: 'Password1' }),
    ).rejects.toThrow(ConflictException);
  });
});

// ─── login ────────────────────────────────────────────────────────────────────

describe('UsersService – login', () => {
  it('returns an access token on valid credentials', async () => {
    const userRepo = makeUserRepo({ findOne: jest.fn().mockResolvedValue(mockUser()) });
    const jwt = makeJwt();
    const service = await buildModule(userRepo, makeTxRepo(), jwt);

    const result = await service.login({ email: 'john@example.com', password: 'Password1' });

    expect(result.accessToken).toBe('mock-token');
    expect(jwt.sign).toHaveBeenCalledWith({ sub: 1, email: 'john@example.com' }, { expiresIn: '1d' });
  });

  it('throws UnauthorizedException for unknown email', async () => {
    const userRepo = makeUserRepo({ findOne: jest.fn().mockResolvedValue(null) });
    const service = await buildModule(userRepo, makeTxRepo(), makeJwt());

    await expect(service.login({ email: 'nobody@example.com', password: 'Password1' })).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('throws UnauthorizedException for wrong password', async () => {
    const userRepo = makeUserRepo({ findOne: jest.fn().mockResolvedValue(mockUser()) });
    const service = await buildModule(userRepo, makeTxRepo(), makeJwt());

    await expect(service.login({ email: 'john@example.com', password: 'WrongPass1' })).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('throws ForbiddenException for a closed account', async () => {
    const closed = { ...mockUser(), isClosed: true };
    const userRepo = makeUserRepo({ findOne: jest.fn().mockResolvedValue(closed) });
    const service = await buildModule(userRepo, makeTxRepo(), makeJwt());

    await expect(service.login({ email: 'john@example.com', password: 'Password1' })).rejects.toThrow(
      ForbiddenException,
    );
  });
});

// ─── deposit ─────────────────────────────────────────────────────────────────

describe('UsersService – deposit', () => {
  it('increases balance and saves a transaction record', async () => {
    const user = mockUser();
    const userRepo = makeUserRepo({ findOne: jest.fn().mockResolvedValue(user) });
    const txRepo = makeTxRepo();
    const service = await buildModule(userRepo, txRepo, makeJwt());

    const result = await service.deposit(1, { amount: 200, description: 'salary' });

    expect(result.balance).toBe(700);
    expect(result.message).toBe('Deposit successful');
    expect(txRepo.save).toHaveBeenCalled();
    const savedTx = txRepo.create.mock.calls[0][0];
    expect(savedTx.preAmount).toBe(500);
    expect(savedTx.postAmount).toBe(700);
    expect(savedTx.credit).toBe(200);
    expect(savedTx.debit).toBe(0);
  });

  it('throws ForbiddenException on closed account', async () => {
    const userRepo = makeUserRepo({ findOne: jest.fn().mockResolvedValue({ ...mockUser(), isClosed: true }) });
    const service = await buildModule(userRepo, makeTxRepo(), makeJwt());

    await expect(service.deposit(1, { amount: 100, description: 'x' })).rejects.toThrow(ForbiddenException);
  });
});

// ─── withdraw ─────────────────────────────────────────────────────────────────

describe('UsersService – withdraw', () => {
  it('decreases balance and saves a transaction record', async () => {
    const user = mockUser();
    const userRepo = makeUserRepo({ findOne: jest.fn().mockResolvedValue(user) });
    const txRepo = makeTxRepo();
    const service = await buildModule(userRepo, txRepo, makeJwt());

    const result = await service.withdraw(1, { amount: 100, description: 'rent' });

    expect(result.balance).toBe(400);
    expect(result.message).toBe('Withdrawal successful');
    const savedTx = txRepo.create.mock.calls[0][0];
    expect(savedTx.debit).toBe(100);
    expect(savedTx.credit).toBe(0);
  });

  it('throws BadRequestException when balance is insufficient', async () => {
    const userRepo = makeUserRepo({ findOne: jest.fn().mockResolvedValue(mockUser()) });
    const service = await buildModule(userRepo, makeTxRepo(), makeJwt());

    await expect(service.withdraw(1, { amount: 9999, description: 'too much' })).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws ForbiddenException on closed account', async () => {
    const userRepo = makeUserRepo({ findOne: jest.fn().mockResolvedValue({ ...mockUser(), isClosed: true }) });
    const service = await buildModule(userRepo, makeTxRepo(), makeJwt());

    await expect(service.withdraw(1, { amount: 50, description: 'x' })).rejects.toThrow(ForbiddenException);
  });
});

// ─── closeAccount ─────────────────────────────────────────────────────────────

describe('UsersService – closeAccount', () => {
  it('closes account when balance is zero', async () => {
    const user = { ...mockUser(), balance: 0 };
    const userRepo = makeUserRepo({ findOne: jest.fn().mockResolvedValue(user) });
    const service = await buildModule(userRepo, makeTxRepo(), makeJwt());

    const result = await service.closeAccount(1);

    expect(result.message).toBe('Account closed successfully');
    expect(userRepo.save).toHaveBeenCalledWith(expect.objectContaining({ isClosed: true }));
  });

  it('throws BadRequestException when balance is non-zero', async () => {
    const userRepo = makeUserRepo({ findOne: jest.fn().mockResolvedValue(mockUser()) });
    const service = await buildModule(userRepo, makeTxRepo(), makeJwt());

    await expect(service.closeAccount(1)).rejects.toThrow(BadRequestException);
  });

  it('throws BadRequestException when account is already closed', async () => {
    const userRepo = makeUserRepo({
      findOne: jest.fn().mockResolvedValue({ ...mockUser(), balance: 0, isClosed: true }),
    });
    const service = await buildModule(userRepo, makeTxRepo(), makeJwt());

    await expect(service.closeAccount(1)).rejects.toThrow(BadRequestException);
  });
});
