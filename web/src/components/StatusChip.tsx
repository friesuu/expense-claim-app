import { Chip, type ChipProps } from '@mui/material';
import type { ClaimStatus } from '../gql/graphql';

// Each claim step's label and colour. Record<ClaimStatus, ...> makes TypeScript
// insist on an entry for every status, so a new status can't be forgotten.
const LABELS: Record<ClaimStatus, string> = {
  DRAFT: 'Draft',
  SUBMITTED: 'Waiting for manager',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
};

const COLORS: Record<ClaimStatus, ChipProps['color']> = {
  DRAFT: 'default',
  SUBMITTED: 'warning',
  APPROVED: 'success',
  REJECTED: 'error',
};

export function StatusChip({ status }: { status: ClaimStatus }) {
  return <Chip size="small" label={LABELS[status]} color={COLORS[status]} />;
}