import { useQuery } from '@apollo/client/react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { Link as RouterLink, useLocation, useParams } from 'react-router';
import { ClaimDecisions } from '../claim-workflow/ClaimDecisions';
import { ClaimDetailsQuery } from '../claim-workflow/operations';
import { canDecideClaim, canEditClaim } from '../claim-workflow/permissions';
import { StatusChip } from '../components/StatusChip';
import { formatDateTime, formatDay, formatMoney } from '../format';
import { useCurrentUser } from '../auth/useCurrentUser';
import { ClaimHistory } from '../components/ClaimHistory';

export function ClaimDetailsPage() {
  const { claimId = '' } = useParams();
  const { data, loading, error } = useQuery(ClaimDetailsQuery, {
    variables: { claimId },
    fetchPolicy: 'cache-and-network',
  });

  const { currentUser } = useCurrentUser();
  const userId = currentUser?.userId ?? null;
  const role = currentUser?.role;
  const location = useLocation();
  const listSearch = typeof location.state?.claimsSearch === 'string'
    ? location.state.claimsSearch
    : '';

  const backLink = (
    <Button
      component={RouterLink}
      to={{ pathname: '/claims', search: listSearch }}
      sx={{ alignSelf: 'flex-start' }}
    >
      Back to claims
    </Button>
  );

  if (loading && !data) {
    return <CircularProgress aria-label="Loading claim" />;
  }

  if (error || !data) {
    // e.g. "Claim not found." (also shown for claims this user may not see)
    return (
      <Stack spacing={2}>
        {backLink}
        <Alert severity="info">{error?.message ?? 'Claim not found.'}</Alert>
      </Stack>
    );
  }

  const claim = data.claim;
  const isDecided = claim.status === 'APPROVED' || claim.status === 'REJECTED';

  return (
    <Stack spacing={3}>
      {backLink}

      {/* Title and status */}
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
        <Typography variant="h5" component="h1">
          {claim.title ?? '(No title)'}
        </Typography>
        <StatusChip status={claim.status} />
      </Stack>

      {canEditClaim(claim, userId) && (
        <Button
          component={RouterLink}
          to={'/claims/' + claim.claimId + '/edit'}
          state={location.state}
          variant="outlined"
          sx={{ alignSelf: 'flex-start' }}
        >
          Edit claim
        </Button>
      )}

      {canDecideClaim(claim, userId, role) && (
        <ClaimDecisions key={claim.claimId + ':' + userId} claimId={claim.claimId} />
      )}

      {/* Rule 13: the owner can see why it was rejected */}
      {claim.status === 'REJECTED' && claim.rejectionReason && (
        <Alert severity="error">
          <strong>Rejected:</strong> {claim.rejectionReason}
        </Alert>
      )}

      {/* Summary, shown as Notion-style properties */}
      <Box
        component="dl"
        sx={{
          m: 0,
          display: 'grid',
          gridTemplateColumns: '160px 1fr',
          rowGap: 0.5,
          '& dt, & dd': { m: 0, minHeight: 32, display: 'flex', alignItems: 'center' },
          '& dt': { color: 'text.secondary' },
        }}
      >
        <dt>Made by</dt>
        <dd>{claim.owner.name}</dd>

        <dt>Created</dt>
        <dd>{formatDateTime(claim.createdAt)}</dd>

        {isDecided && claim.decidedBy && claim.decidedAt && (
          <>
            <dt>{claim.status === 'APPROVED' ? 'Approved by' : 'Rejected by'}</dt>
            <dd>
              {claim.decidedBy.name}, {formatDateTime(claim.decidedAt)}
            </dd>
          </>
        )}

        <dt>Total</dt>
        <dd>
          <strong>{formatMoney(claim.total)}</strong>
        </dd>
      </Box>

      {/* Expenses */}
      <Stack spacing={1}>
        <Typography variant="h6" component="h2">
          Expenses
        </Typography>

        {claim.expenses.length === 0 ? (
          <Typography sx={{ color: 'text.secondary' }}>No expenses yet.</Typography>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Description</TableCell>
                <TableCell align="right">Amount</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {claim.expenses.map((expense) => (
                <TableRow key={expense.expenseId}>
                  <TableCell>{formatDay(expense.expenseDate)}</TableCell>
                  <TableCell>{expense.expenseType.typeName}</TableCell>
                  <TableCell>{expense.description}</TableCell>
                  <TableCell align="right">{formatMoney(expense.amount)}</TableCell>
                </TableRow>
              ))}
              <TableRow sx={{ '& td': { borderTop: '1px solid var(--ec-border-strong)', borderBottom: 0, fontWeight: 600 } }}>
                <TableCell colSpan={3}>
                  Total
                </TableCell>
                <TableCell align="right">
                  {formatMoney(claim.total)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        )}
      </Stack>
      <ClaimHistory events={claim.history} />
    </Stack>
  );
}