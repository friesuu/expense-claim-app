import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import { FormTextField } from '../components/FormTextField';
import { getErrorMessage } from './error-message';
import {
  ApproveClaimMutation,
  RejectClaimMutation,
  refreshClaimsAfterMutation,
} from './operations';
import { rejectionSchema, type RejectionFields } from './validation';

export function ClaimDecisions({ claimId }: { claimId: string }) {
  const [rejecting, setRejecting] = useState(false);
  const [approveError, setApproveError] = useState<string>();
  const [rejectError, setRejectError] = useState<string>();
  const [approveClaim, approval] = useMutation(ApproveClaimMutation, refreshClaimsAfterMutation);
  const [rejectClaim, rejection] = useMutation(RejectClaimMutation, refreshClaimsAfterMutation);

  const form = useForm<RejectionFields>({
    resolver: zodResolver(rejectionSchema),
    defaultValues: { reason: '' },
  });
  const busy = approval.loading || rejection.loading || form.formState.isSubmitting;

  function closeRejection() {
    form.reset();
    setRejectError(undefined);
    setRejecting(false);
  }

  async function approve() {
    setApproveError(undefined);
    try {
      await approveClaim({ variables: { claimId } });
    } catch (error) {
      setApproveError(getErrorMessage(error));
    }
  }

  async function reject({ reason }: RejectionFields) {
    setRejectError(undefined);
    try {
      await rejectClaim({ variables: { input: { claimId, reason } } });
      closeRejection();
    } catch (error) {
      setRejectError(getErrorMessage(error));
    }
  }

  return (
    <Stack spacing={2}>
      {approveError && <Alert severity="error">{approveError}</Alert>}

      <Stack direction="row" spacing={1}>
        <Button variant="contained" color="success" disabled={busy || rejecting}
          onClick={() => void approve()}>
          Approve
        </Button>
        <Button variant="outlined" color="error" disabled={busy} onClick={() => setRejecting(true)}>
          Reject…
        </Button>
      </Stack>

      <Dialog
        open={rejecting}
        onClose={() => { if (!busy) closeRejection(); }}
        aria-labelledby="reject-claim-title"
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" noValidate onSubmit={form.handleSubmit(reject)}>
          <DialogTitle id="reject-claim-title">Reject claim</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {rejectError && <Alert severity="error">{rejectError}</Alert>}
              <FormTextField
                name="reason"
                control={form.control}
                label="Rejection reason"
                disabled={busy}
                multiline
                minRows={3}
                fullWidth
                autoFocus
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button type="button" disabled={busy} onClick={closeRejection}>Cancel</Button>
            <Button type="submit" color="error" variant="contained" disabled={busy}>
              Reject claim
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Stack>
  );
}