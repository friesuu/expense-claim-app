import { Module } from '@nestjs/common';
import { ClaimService } from './claim.service.js';
import { ClaimResolver } from './claim.resolver.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Claim } from './entities/claim.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Claim])],
  providers: [ClaimResolver, ClaimService],
})
export class ClaimModule {}
