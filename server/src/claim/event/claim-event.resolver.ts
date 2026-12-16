import { NotFoundException } from '@nestjs/common';
import { Parent, ResolveField, Resolver } from '@nestjs/graphql';
import { User } from '../../user/entities/user.entity.js';
import { UserService } from '../../user/user.service.js';
import { ClaimEvent } from './claim-event.entity.js';

@Resolver(() => ClaimEvent)
export class ClaimEventResolver {
  constructor(private readonly userService: UserService) {}

  // Who did it, so the details page can show their name.
  @ResolveField(() => User)
  async actor(@Parent() event: ClaimEvent): Promise<User> {
    const actor = await this.userService.findOne(event.actorId);
    if (!actor) throw new NotFoundException('User not found.'); // can't happen: foreign key
    return actor;
  }
}
