import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { JwtService } from '@nestjs/jwt';
import { CurrentUser } from '../user/current-use.decorator.js';
import { User } from '../user/entities/user.entity.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { LoginInput } from './login.input.js';
import { AUTH_COOKIE, SESSION_DURATION_SECONDS } from './auth.constant.js';
import type { Response } from 'express';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict' as const,
  path: '/',
};

@Resolver()
export class AuthResolver {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
  ) {}

  @Mutation(() => User)
  async login(
    @Args('input') input: LoginInput,
    @Context() ctx: { res: Response },
  ) {
    const user = await this.authService.login(input.email, input.password);
    const token = await this.jwtService.signAsync({ sub: user.userId }); // only the ID
    ctx.res.cookie(AUTH_COOKIE, token, {
      ...cookieOptions,
      maxAge: SESSION_DURATION_SECONDS * 1000,
    });
    return user;
  }

  @Mutation(() => Boolean)
  logout(@Context() ctx: { res: Response }) {
    ctx.res.clearCookie(AUTH_COOKIE, cookieOptions);
    return true;
  }

  @Query(() => User)
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: User) {
    return user;
  }
}
