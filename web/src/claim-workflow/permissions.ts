import type { ClaimDetailsQuery, UserRole } from '../gql/graphql';

type ClaimAccess = Pick<ClaimDetailsQuery['claim'], 'ownerId' | 'status'>;

export function canEditClaim(claim: ClaimAccess, userId: string | null): boolean {
  return claim.ownerId === userId && (claim.status === 'DRAFT' || claim.status === 'REJECTED');
}

export function canDecideClaim(
  claim: ClaimAccess,
  userId: string | null,
  role: UserRole | undefined,
): boolean {
  return userId !== null
    && role === 'MANAGER'
    && claim.ownerId !== userId
    && claim.status === 'SUBMITTED';
}