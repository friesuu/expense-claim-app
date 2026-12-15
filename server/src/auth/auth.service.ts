import { Injectable, UnauthorizedException } from '@nestjs/common';
import { User } from '../user/entities/user.entity.js';
import { UserService } from '../user/user.service.js';
import {
  afterRightPassword,
  afterWrongPassword,
  isLocked,
} from './login-lock.js';
import { checkPassword, DUMMY_PASSWORD_HASH } from './password.js';

const LOCKED =
  'Account locked. Incorrect password entered 5 times. Wait for 15 minutes';
const WRONG_LOGIN = 'Email or password is wrong';

@Injectable()
export class AuthService {
  constructor(private readonly userService: UserService) {}

  async login(email: string, password: string): Promise<User> {
    const user = await this.userService.findByEmail(email);

    if (!user || !user.isActive) {
      await checkPassword(DUMMY_PASSWORD_HASH, password); // costs the same time as a real check
      throw new UnauthorizedException(WRONG_LOGIN);
    }

    const now = new Date();
    if (isLocked(user, now)) throw new UnauthorizedException(LOCKED);

    if (!(await checkPassword(user.passwordHash, password))) {
      const next = afterWrongPassword(user, now);
      await this.userService.saveLockState(user.userId, next);
      throw new UnauthorizedException(
        isLocked(next, now) ? LOCKED : WRONG_LOGIN,
      );
    }

    await this.userService.saveLockState(user.userId, afterRightPassword());
    return user;
  }
}
