import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository} from 'typeorm';
import {JwtService} from '@nestjs/jwt';
import {randomBytes, scrypt} from 'crypto';
import {User} from './user.entity';
import {UserCreateDto} from '../dtos/user-create.dto';
import {LoginDto} from '../dtos/login.dto';
import {TransactionCreateDto} from '../dtos/transaction-create.dto';
import {promisify} from "util";
import {TransactionsService} from "../transactions/transactions.service";

const Scrypt = promisify(scrypt);

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private transactionService:TransactionsService,
    private readonly jwtService: JwtService,
  ) {}


  async register(dto: UserCreateDto) {
    const existingEmail = await this.userRepository.findOne({ where: { email: dto.email } });
    if (existingEmail) {
      throw new ConflictException('Email already in use');
    }

    const existingContact = await this.userRepository.findOne({ where: { contact: dto.contact } });
    if (existingContact) {
      throw new ConflictException('Contact number already in use');
    }

      const salt = randomBytes(8).toString('hex');
      const hash = (await Scrypt(dto.password, salt, 32)) as Buffer;
      const password = salt + "." + hash.toString('hex');

    const newUser = this.userRepository.create({...dto, password: password});

    const user= await this.userRepository.save(newUser);

    const payload = { id: user.id, email: user.email,name:user.name , isClosed: user.isClosed, balance: user.balance};
    const accessToken = this.jwtService.sign(payload, { expiresIn: '1d' });
    return { accessToken };
  }

  async login(dto: LoginDto) {
    const user = await this.userRepository.findOne({ where: { email: dto.email } });
    if (!user) {
      throw new UnauthorizedException('Wrong email or password');
    }
    if (user.isClosed) {
      throw new ForbiddenException('Account is closed');
    }

    const [salt, dbHash] = user.password.split('.');
    const hash = (await Scrypt(dto.password, salt, 32)) as Buffer;

    if (dbHash !== hash.toString('hex')) {
        throw new UnauthorizedException('Wrong email or password');
    }

    const payload = { id: user.id, email: user.email,name:user.name , isClosed: user.isClosed, balance: user.balance};
    const accessToken = this.jwtService.sign(payload, { expiresIn: '1d' });
    return { accessToken };
  }

  async getProfile(userId: number){
    const user = await this.userRepository.findOneBy({ id: userId});
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async deposit(userId: number, dto: TransactionCreateDto){
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    if (user.isClosed) throw new ForbiddenException('Account is closed');

    const preAmount = user.balance;
    user.balance += dto.amount;

    await this.userRepository.save(user);

    const transaction =await this.transactionService.createTransaction({
      preAmount,
      postAmount: user.balance,
      credit: dto.amount,
      debit: 0,
      date: new Date(),
      description: dto.description,
      user,
    });

    return transaction;
  }

  async withdraw(userId: number, dto: TransactionCreateDto) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    if (user.isClosed) throw new ForbiddenException('Account is closed');
    if (user.balance < dto.amount) {
      throw new BadRequestException('Insufficient balance');
    }

    const preAmount = user.balance;
    user.balance -= dto.amount;

    await this.userRepository.save(user);

    const transaction = this.transactionService.createTransaction({
      preAmount,
      postAmount: user.balance,
      credit: 0,
      debit: dto.amount,
      date: new Date(),
      description: dto.description,
      user,
    });

    return transaction;
  }

  async closeAccount(userId: number) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    if (user.isClosed) throw new BadRequestException('Account is already closed');
    if (user.balance > 0) {
      throw new BadRequestException(
        `Cannot close account with remaining balance of ${user.balance}. Please withdraw all funds first.`,
      );
    }

    user.isClosed = true;
    await this.userRepository.save(user);
    return { message: 'Account closed successfully' };
  }
}
