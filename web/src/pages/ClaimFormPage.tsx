import { Link as RouterLink, useNavigate, useParams } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { Alert, Button, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import { graphql } from '../gql';
import { getCurrentUserId } from '../current-user';
import { TitleForm } from '../components/claim-form/TitleForm';
import { ExpenseList } from '../components/claim-form/ExpenseList';
import { AddExpenseForm } from '../components/claim-form/AddExpenseForm';
import { StatusChip } from '../components/StatusChip';

const createClaimMutation = graphql(`
  mutation CreateClaim($input: CreateClaimInput!) {
    createClaim(input: $input) {
      claimId
    }
  }
`);

const updateClaimMutation = graphql(`
  mutation UpdateClaim($input: UpdateClaimInput!) {
    updateClaim(input: $input) {
      claimId
      title
    }
  }
`);

const claimFormQuery = graphql(`
  query ClaimForm($claimId: ID!) {
    claim(claimId: $claimId) {
      claimId
      title
      status
      total
      owner {
        userId
      }
      expenses {
        expenseId
        description
        expenseDate
        amount
        expenseType {
          expenseTypeId
          typeName
        }
      }
    }
    expenseTypes {
      expenseTypeId
      typeName
      isActive
    }
  }
`);

// /claims/new → a new claim; /claims/:claimId/edit → edit that claim
export function ClaimFormPage() {
  const { claimId } = useParams();
  return claimId ? <EditClaim claimId={claimId} /> : <NewClaim />;
}

function NewClaim() {
  const navigate = useNavigate();
  const [createClaim, { loading, error }] = useMutation(createClaimMutation);

  async function handleSave(title: string | null) {
    try {
      const result = await createClaim({ variables: { input: { title } } });
      const newId = result.data?.createClaim.claimId;
      // Go straight to editing it, so expenses can be added.
      // replace: Back won't return to this empty "new" form.
      if (newId) navigate(`/claims/${newId}/edit`, { replace: true });
    } catch {
      // shown below from `error`
    }
  }

  return (
    <Stack spacing={3}>
      <Typography variant="h5" component="h1">
        New claim
      </Typography>
      {error && <Alert severity="error">{error.message}</Alert>}
      <TitleForm defaultTitle="" submitLabel="Save draft" saving={loading} onSave={handleSave} />
      <Typography sx={{ color: 'text.secondary' }}>
        Save the draft first, then add your expenses.
      </Typography>
    </Stack>
  );
}

function EditClaim({ claimId }: { claimId: string }) {
  const { data, loading, error, refetch } = useQuery(claimFormQuery, {
    variables: { claimId },
  });
  const [updateClaim, updateState] = useMutation(updateClaimMutation);

  if (loading && !data) return <CircularProgress aria-label="Loading claim" />;
  if (error || !data) {
    return <Alert severity="info">{error?.message ?? 'Claim not found.'}</Alert>;
  }

  const claim = data.claim;
  const activeTypes = data.expenseTypes.filter((type) => type.isActive);

  // Rules 3, 9, 15, mirrored on the screen; the server still decides
  const isOwner = claim.owner.userId === getCurrentUserId();
  const isEditableStatus = claim.status === 'DRAFT' || claim.status === 'REJECTED';
  const canEdit = isOwner && isEditableStatus;

  async function handleSaveTitle(title: string | null) {
    try {
      await updateClaim({ variables: { input: { claimId, title } } });
    } catch {
      // shown below from updateState.error
    }
  }

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
        <Typography variant="h5" component="h1">
          Edit claim
        </Typography>
        <StatusChip status={claim.status} />
        <Button component={RouterLink} to={`/claims/${claimId}`} sx={{ ml: 'auto' }}>
          View claim
        </Button>
      </Stack>

      {!canEdit && (
        <Alert severity="info">
          {!isOwner
            ? 'Only the person who made this claim can change or send it.'
            : claim.status === 'APPROVED'
              ? "This claim has been approved and can't be changed."
              : "This claim is waiting for a manager and can't be changed."}
        </Alert>
      )}

      {updateState.error && <Alert severity="error">{updateState.error.message}</Alert>}
      <TitleForm
        // key: start the form fresh if the saved title changes
        key={claim.title ?? ''}
        defaultTitle={claim.title ?? ''}
        submitLabel="Save title"
        saving={updateState.loading}
        disabled={!canEdit}
        onSave={handleSaveTitle}
      />

      <Stack spacing={1}>
        <Typography variant="h6" component="h2">
          Expenses
        </Typography>
        <ExpenseList
          expenses={claim.expenses}
          total={claim.total}
          canEdit={canEdit}
          onRemoved={() => refetch()}
        />
      </Stack>

      {canEdit && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Stack spacing={2}>
            <Typography variant="subtitle1" component="h2">
              Add an expense
            </Typography>
            <AddExpenseForm
              claimId={claimId}
              expenseTypes={activeTypes}
              onAdded={() => refetch()}
            />
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}