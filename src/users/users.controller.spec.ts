import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

const mockUsersService = () => ({
  register: jest.fn(),
  login: jest.fn(),
  getProfile: jest.fn(),
  deposit: jest.fn(),
  withdraw: jest.fn(),
  closeAccount: jest.fn(),
});

describe('UsersController', () => {
  let controller: UsersController;
  let service: ReturnType<typeof mockUsersService>;

  beforeEach(async () => {
    service = mockUsersService();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: service }],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('delegates to UsersService.register and returns result', async () => {
      const dto = { name: 'Jane', email: 'jane@example.com', contact: '555', password: 'Pass1word' };
      service.register.mockResolvedValue({ message: 'User registered successfully', user: { id: 1 } });

      const result = await controller.register(dto);

      expect(service.register).toHaveBeenCalledWith(dto);
      expect(result.message).toBe('User registered successfully');
    });
  });

  describe('login', () => {
    it('delegates to UsersService.login and returns token', async () => {
      const dto = { email: 'jane@example.com', password: 'Pass1word' };
      service.login.mockResolvedValue({ accessToken: 'abc' });

      const result = await controller.login(dto);

      expect(service.login).toHaveBeenCalledWith(dto);
      expect(result.accessToken).toBe('abc');
    });
  });

  describe('getProfile', () => {
    it('extracts userId from request and returns profile', async () => {
      const req = { user: { id: 7 } };
      service.getProfile.mockResolvedValue({ id: 7, name: 'Jane' });

      const result = await controller.getProfile(req);

      expect(service.getProfile).toHaveBeenCalledWith(7);
      expect((result as any).name).toBe('Jane');
    });
  });

  describe('deposit', () => {
    it('delegates to UsersService.deposit with userId and dto', async () => {
      const req = { user: { id: 3 } };
      const dto = { amount: 100, description: 'bonus' };
      service.deposit.mockResolvedValue({ message: 'Deposit successful', balance: 600 });

      const result = await controller.deposit(req, dto);

      expect(service.deposit).toHaveBeenCalledWith(3, dto);
      expect((result as any).balance).toBe(600);
    });
  });

  describe('withdraw', () => {
    it('delegates to UsersService.withdraw with userId and dto', async () => {
      const req = { user: { id: 3 } };
      const dto = { amount: 50, description: 'coffee' };
      service.withdraw.mockResolvedValue({ message: 'Withdrawal successful', balance: 450 });

      const result = await controller.withdraw(req, dto);

      expect(service.withdraw).toHaveBeenCalledWith(3, dto);
      expect((result as any).balance).toBe(450);
    });
  });

  describe('closeAccount', () => {
    it('delegates to UsersService.closeAccount with userId', async () => {
      const req = { user: { id: 3 } };
      service.closeAccount.mockResolvedValue({ message: 'Account closed successfully' });

      const result = await controller.closeAccount(req);

      expect(service.closeAccount).toHaveBeenCalledWith(3);
      expect((result as any).message).toBe('Account closed successfully');
    });
  });
});
