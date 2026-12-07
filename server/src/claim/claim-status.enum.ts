import { registerEnumType } from '@nestjs/graphql';

export enum ClaimStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

registerEnumType(ClaimStatus, { name: 'ClaimStatus' });
// First ClaimStatus is for the class in this file
// Second ClaimStatus is it's name in the GraphQL API, so it can be renamed to anything
