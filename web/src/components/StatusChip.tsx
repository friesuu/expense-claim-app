import { Box } from '@mui/material';
import type { ClaimStatus } from '../gql/graphql';

export const STATUS_LABELS: Record<ClaimStatus, string> = {
  DRAFT: 'Draft',
  SUBMITTED: 'Waiting for manager',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
};

export function StatusChip({ status }: { status: ClaimStatus }) {
  const key = status.toLowerCase(); // draft | submitted | approved | rejected
  return (
    <Box
      component="span"
      className="ec-status"
      sx={{
        display: 'inline-flex', alignItems: 'center', gap: '6px', height: 22, px: 1, borderRadius: '8px',
        fontSize: 12, lineHeight: '16px', fontWeight: 500, whiteSpace: 'nowrap',
        bgcolor: `var(--ec-status-${key}-bg)`, color: `var(--ec-status-${key}-text)`,
        '&::before': { content: '""', width: 6, height: 6, borderRadius: '50%', bgcolor: 'currentColor' },
      }}
    >
      {STATUS_LABELS[status]}
    </Box>
  );
}