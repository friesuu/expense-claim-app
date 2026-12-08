import { useState } from 'react';
import { useApolloClient, useQuery } from '@apollo/client/react';
import { FormControl, InputLabel, MenuItem, Select, type SelectChangeEvent } from '@mui/material';
import { graphql } from '../gql';
import { getCurrentUserId, setCurrentUserId } from '../current-user';

// The list of sample users. This query needs no "Use as" header.
const UsersQuery = graphql(`
  query Users {
    users {
      userId
      name
      role
    }
  }
`);

// Lets you switch which sample user the app acts as. Practice only, not secure.
export function UseAsSelection() {
  const client = useApolloClient();
  const { data, loading } = useQuery(UsersQuery);
  const [userId, setUserId] = useState(getCurrentUserId() ?? '');

  async function handleChange(event: SelectChangeEvent) {
    const newUserId = event.target.value;
    setCurrentUserId(newUserId);
    setUserId(newUserId);
    // Forget what the previous user saw, and reload everything as the new user
    await client.resetStore();
  }

  return (
    <FormControl size="small" sx={{ minWidth: 200 }}>
      <InputLabel id="use-as-label">Use as</InputLabel>
      <Select
        labelId="use-as-label"
        label="Use as"
        value={loading ? '' : userId}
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