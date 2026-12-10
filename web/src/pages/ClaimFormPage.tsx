import { Link as RouterLink, useLocation, useNavigate, useParams } from 'react-router';
import { skipToken, useMutation, useQuery } from '@apollo/client/react';
import { Alert, Button, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import { AddExpenseForm } from '../components/claim-form/AddExpenseForm';
import { ExpenseList } from '../components/claim-form/ExpenseList';
import { TitleForm } from '../components/claim-form/TitleForm';
import { StatusChip } from '../components/StatusChip';
import {
  ClaimDetailsQuery,
  CreateClaimMutation,
  ExpenseTypesQuery,
  SendClaimMutation,
  UpdateClaimMutation,
  invalidateClaimLists,
  refreshClaimsAfterMutation,
} from '../claim-workflow/operations';
import { canEditClaim } from '../claim-workflow/permissions';
import { getCurrentUserId, useCurrentUserId } from '../current-user';

export function ClaimFormPage() {
  const { claimId } = useParams();
  const userId = useCurrentUserId();

  if (!userId) {
    return <Alert severity="info">Choose a user in the “Use as” box.</Alert>;
  }

  return claimId
    ? <EditClaim key={claimId + ':' + userId} claimId={claimId} userId={userId} />
    : <NewClaim key={userId} userId={userId} />;
}

function NewClaim({ userId }: { userId: string }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [createClaim, { loading, error }] = useMutation(CreateClaimMutation, {
    update: invalidateClaimLists,
  });

  async function handleSave(title: string | null) {
    try {
      const { data } = await createClaim({ variables: { input: { title } } });
      if (data && getCurrentUserId() === userId) {
        navigate('/claims/' + data.createClaim.claimId + '/edit', {
          replace: true,
          state,
        });
      }
    } catch {
      // Apollo exposes the error below.
    }
  }

  return (
    <Stack spacing={3}>
      <Typography variant="h5" component="h1">New claim</Typography>
      {error && <Alert severity="error">{error.message}</Alert>}
      <TitleForm
        defaultTitle=""
        submitLabel="Save draft"
        saving={loading}
        onSave={handleSave}
      />
      <Typography color="text.secondary">
        Save the draft first, then add your expenses.
      </Typography>
    </Stack>
  );
}

function EditClaim({ claimId, userId }: { claimId: string; userId: string }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { data, loading, error, refetch } = useQuery(ClaimDetailsQuery, {
    variables: { claimId },
    fetchPolicy: 'cache-and-network',
  });
  const [updateClaim, updateState] = useMutation(UpdateClaimMutation, {
    update: invalidateClaimLists,
  });
  const [sendClaim, sendState] = useMutation(SendClaimMutation, refreshClaimsAfterMutation);

  const canEdit = data ? canEditClaim(data.claim, userId) : false;
  const expenseTypes = useQuery(ExpenseTypesQuery, canEdit ? {} : skipToken);

  if (loading && !data) return <CircularProgress aria-label="Loading claim" />;
  if (error || !data) {
    return <Alert severity="info">{error?.message ?? 'Claim not found.'}</Alert>;
  }

    const { claim } = data;
    // A rejected claim must be changed before it can be resubmitted (same rule as the server's send()).
    const needsFix = claim.status === 'REJECTED' && !claim.hasChangedSinceRejection;
    const activeTypes = expenseTypes.data?.expenseTypes.filter((type) => type.isActive) ?? [];
    const detailsPath = '/claims/' + claimId;

  function refreshClaim() {
    void refetch().catch(() => {
      // The claim query displays any refresh error above.
    });
  }

  async function handleSaveTitle(title: string | null) {
    try {
      await updateClaim({ variables: { input: { claimId, title } } });
    } catch {
      // Apollo exposes the error below.
    }
  }

  async function handleSubmitClaim() {
    try {
      await sendClaim({ variables: { claimId } });
      if (getCurrentUserId() === userId) {
        navigate(detailsPath, { replace: true, state });
      }
    } catch {
      // Apollo exposes the error below.
    }
  }

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
        <Typography variant="h5" component="h1">Edit claim</Typography>
        <StatusChip status={claim.status} />
        <Button component={RouterLink} to={detailsPath} state={state} sx={{ ml: 'auto' }}>
          View claim
        </Button>
      </Stack>

      {!canEdit && (
        <Alert severity="info">
          {claim.ownerId !== userId
            ? 'Only the person who made this claim can change or send it.'
            : claim.status === 'APPROVED'
              ? "This claim has been approved and can't be changed."
              : "This claim is waiting for a manager and can't be changed."}
        </Alert>
      )}

      {claim.status === 'REJECTED' && claim.rejectionReason && (
        <Alert severity="error">Rejected: {claim.rejectionReason}</Alert>
      )}

      {updateState.error && <Alert severity="error">{updateState.error.message}</Alert>}
      <TitleForm
        key={claim.title ?? ''}
        defaultTitle={claim.title ?? ''}
        submitLabel="Save title"
        saving={updateState.loading}
        disabled={!canEdit || sendState.loading}
        onSave={handleSaveTitle}
      />

      <Stack spacing={1}>
        <Typography variant="h6" component="h2">Expenses</Typography>
        <ExpenseList
          expenses={claim.expenses}
          total={claim.total}
          canEdit={canEdit}
          onRemoved={refreshClaim}
        />
      </Stack>

      {canEdit && (
        <>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Stack spacing={2}>
              <Typography variant="subtitle1" component="h2">Add an expense</Typography>
              {expenseTypes.error ? (
                <Alert severity="error">{expenseTypes.error.message}</Alert>
              ) : expenseTypes.loading ? (
                <Typography>Loading expense types…</Typography>
              ) : activeTypes.length === 0 ? (
                <Alert severity="info">No active expense types are available.</Alert>
              ) : (
                <AddExpenseForm
                  claimId={claimId}
                  expenseTypes={activeTypes}
                  onAdded={refreshClaim}
                />
              )}
            </Stack>
          </Paper>

          <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
            {sendState.error && <Alert severity="error">{sendState.error.message}</Alert>}
            <Typography color="text.secondary">
              {needsFix ? 'Change or fix the claim before resubmitting' : 'Submit to send for review'}
            </Typography>
            <Button
              variant="contained"
              disabled={needsFix || loading || updateState.loading || sendState.loading}
              onClick={() => void handleSubmitClaim()}
            >
              {claim.status === 'REJECTED' ? 'Resubmit claim' : 'Submit claim'}
            </Button>
          </Stack>
        </>
      )}
    </Stack>
  );
}