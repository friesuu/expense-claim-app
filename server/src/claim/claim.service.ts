import { Injectable } from '@nestjs/common';
import { CreateClaimInput } from './dto/create-claim.input.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Claim } from './entities/claim.entity.js';
import { Repository } from 'typeorm';
import { ClaimStatus } from './claim-status.enum.js';

@Injectable()
export class ClaimService {
  constructor(
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,
  ) {}

  async create(createClaimInput: CreateClaimInput): Promise<Claim> {
    const claim = this.claimRepository.create({
      ownerId: createClaimInput.ownerId,
      title: createClaimInput.title ?? null,
      status: ClaimStatus.DRAFT,
    });

    // Saving to database
    return this.claimRepository.save(claim);
  }

  findOne(claimId: string): Promise<Claim | null> {
    return this.claimRepository.findOneBy({ claimId });
  }

  // update(id: number, updateClaimInput: UpdateClaimInput) {
  //   return `This action updates a #${id} claim`;
  // }

  remove(id: number) {
    return `This action removes a #${id} claim`;
  }
}
