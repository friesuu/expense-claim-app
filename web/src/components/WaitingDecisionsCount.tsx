import { useQuery } from '@apollo/client/react';
import { CircularProgress, Typography } from '@mui/material';
import { useCurrentUser } from '../auth/useCurrentUser';
import { getErrorMessage } from '../claim-workflow/error-message';
import { WaitingDecisionsCountQuery } from '../claim-workflow/operations';

export function WaitingDecisionsCount() {
  const { currentUser } = useCurrentUser();
  const {data, loading, error} = useQuery(WaitingDecisionsCountQuery, {skip: currentUser?.role !== 'MANAGER'})

  if (currentUser?.role !== 'MANAGER') return null;
  if (loading && !data) return <CircularProgress aria-label='Loading count' size={15}/>
  if (error || !data) return <Typography variant="caption" color="text.secondary">Decisions waiting on you: {getErrorMessage(error)} </Typography>;

  return (
    <Typography variant="caption" sx={{ color: 'grey.600', p: 1.3, mb: 1 }}>
      Decisions waiting on you: {data.waitingDecisionsCount}
    </Typography>
  );
}