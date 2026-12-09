import { useApolloClient, useQuery } from '@apollo/client/react';
import { FormControl, InputLabel, MenuItem, Select, type SelectChangeEvent } from '@mui/material';
import { useState } from 'react';
import { UsersQuery } from '../claim-workflow/operations';
import { setCurrentUserId, useCurrentUserId } from '../current-user';

// Can choose switch which sample user the app acts as. Practice only, not secure.
export function UseAsSelection() {
  const client = useApolloClient();
  const { data, loading } = useQuery(UsersQuery);
  const userId = useCurrentUserId();
  const [switching, setSwitching] = useState(false);

  async function handleChange(event: SelectChangeEvent) {
    setSwitching(true);
    setCurrentUserId(event.target.value);

    try {
      await client.resetStore();
    } catch {
      // The current screen displays its query error for the selected user.
    } finally {
      setSwitching(false);
    }
  }

  return (
    <FormControl size="small" sx={{ minWidth: 200 }}>
      <InputLabel id="use-as-label">Use as</InputLabel>
      <Select
        labelId="use-as-label"
        label="Use as"
        value={data?.users.some((user) => user.userId === userId) ? userId ?? '' : ''}
        disabled={loading || switching}
        onChange={handleChange}
        sx={{ bgcolor: 'background.paper' }}
      >
        {data?.users.map((user) => (
          <MenuItem key={user.userId} value={user.userId}>
            {user.name} ({user.role === 'MANAGER' ? 'Manager' : 'Staff'})
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}