import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity.js';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  findAll(): Promise<User[]> {
    return this.userRepository.find({ order: { name: 'ASC' } });
  }

  findOne(userId: string): Promise<User | null> {
    return this.userRepository.findOneBy({ userId });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOneBy({ email });
  }

  async saveLockState(
    userId: string,
    lockState: Pick<User, 'failedLoginCount' | 'lockedUntil'>,
  ): Promise<void> {
    await this.userRepository.update({ userId }, lockState);
  }
}
