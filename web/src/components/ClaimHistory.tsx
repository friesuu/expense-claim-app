import { Box, Divider, Stack, Typography } from '@mui/material';
import type { ClaimDetailsQuery, ClaimEventAction } from '../gql/graphql';
import { formatDateAndTime } from '../format';
import { STATUS_LABELS } from './StatusChip';

type ClaimEventRow = ClaimDetailsQuery['claim']['history'][number];

const ACTION_LABELS: Record<ClaimEventAction, string> = {
  CREATED: 'created the claim',
  SAVED: 'saved changes',
  SENT: 'sent the claim',
  APPROVED: 'approved the claim',
  REJECTED: 'rejected the claim',
};

// Rule 27: every step of the claim, newest first (the server sends them in that order).
export function ClaimHistory({ events }: { events: ClaimEventRow[] }) {
  return (
    <Stack spacing={1}>
      <Typography variant="h6" component="h2">
        History
      </Typography>

      {events.length === 0 ? (
        <Typography sx={{ color: 'text.secondary' }}>No history yet.</Typography>
      ) : (
        <Stack component="ol" spacing={1.5} sx={{ m: 0, p: 0, listStyle: 'none' }} divider={<Divider component="li" />}>
          {events.map((event) => (
            <Box component="li" key={event.claimEventId}>
              <Typography>
                <strong>{event.actor.name}</strong> {ACTION_LABELS[event.action]}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {formatDateAndTime(event.createdAt)}
                {event.statusBefore && event.statusBefore !== event.statusAfter &&
                  ` · ${STATUS_LABELS[event.statusBefore]} → ${STATUS_LABELS[event.statusAfter]}`}
              </Typography>
              {event.reason && <Typography variant="body2">Reason: {event.reason}</Typography>}
            </Box>
          ))}
        </Stack>
      )}
    </Stack>
  );
}