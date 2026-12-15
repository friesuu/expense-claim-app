import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { User } from '../user/entities/user.entity.js';
import { UserRole } from '../user/user-role.enum.js';
import { ROLES_KEY } from './roles.decorator.js';

const FORBIDDEN_MESSAGE = "You can't do this";

// Rule 23: runs after JwtAuthGuard. A resolver with @Roles(...) is blocked
// when the logged-in user's role isn't listed. No @Roles means any logged-in user.
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const allowedRoles = this.reflector.getAllAndOverride<
      UserRole[] | undefined
    >(ROLES_KEY, [context.getHandler(), context.getClass()]);
    if (!allowedRoles) return true;

    const user: User | undefined =
      GqlExecutionContext.create(context).getContext().req.actingUser;
    if (!user || !allowedRoles.includes(user.role)) {
      throw new ForbiddenException(FORBIDDEN_MESSAGE);
    }
    return true;
  }
}
