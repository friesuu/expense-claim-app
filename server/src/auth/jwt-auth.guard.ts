import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { JwtService, TokenExpiredError } from '@nestjs/jwt';
import { UserService } from '../user/user.service.js';
import { AUTH_COOKIE } from './auth.constant.js';

const LOGIN_MESSAGE = 'Please log in';
const INACTIVE_MESSAGE = 'Inactive user. Unable to send any request';
const TOKEN_EXPIRED_MESSAGE =
  'Account token expired. Please sign in again to continue';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = GqlExecutionContext.create(context).getContext().req;
    const token = req.cookies?.[AUTH_COOKIE];
    if (!token) throw new UnauthorizedException(LOGIN_MESSAGE);

    let payload: { sub: string };
    try {
      payload = await this.jwtService.verifyAsync(token); // a bad signature or expiry throws here
    } catch (error) {
      if (error instanceof TokenExpiredError)
        throw new UnauthorizedException(TOKEN_EXPIRED_MESSAGE);
      throw new UnauthorizedException(LOGIN_MESSAGE);
    }

    const user = await this.userService.findOne(payload.sub);
    if (!user) throw new UnauthorizedException(LOGIN_MESSAGE); // Rule 19
    if (!user.isActive) throw new UnauthorizedException(INACTIVE_MESSAGE);
    req.actingUser = user; // @CurrentUser() reads this
    return true;
  }
}
