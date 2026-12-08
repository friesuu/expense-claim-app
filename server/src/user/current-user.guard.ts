import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { UserService } from './user.service.js';
import { User } from './entities/user.entity.js';
import { isUUID } from 'class-validator';

@Injectable()
export class CurrentUserGuard implements CanActivate {
  // 1. Ask for anything the check needs, in this case, a service
  constructor(private readonly userService: UserService) {}

  // 2. Runs before the resolver. return true or something to continue and throw to stop
  async canActivate(context: ExecutionContext): Promise<boolean> {
    //3. get the request from the GraphQL context
    const req = GqlExecutionContext.create(context).getContext().req;
    const userId = req.headers['x-user-id'];

    if (typeof userId !== 'string' || !isUUID(userId)) {
      throw new UnauthorizedException('Choose a user in the "Use as" box.');
    }

    const user = await this.userService.findOne(userId);
    if (!user) {
      throw new UnauthorizedException('That user does not exist.');
    }

    req.actingUser = user; // saved on the request for @ActingUser() to read
    return true;
  }
}
