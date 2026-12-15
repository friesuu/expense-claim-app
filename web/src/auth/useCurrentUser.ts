import { useQuery } from '@apollo/client/react';
import { MeQuery } from './operations';

export function useCurrentUser() {
  const { data, loading } = useQuery(MeQuery);
  return { currentUser: data?.me ?? null, loading };
}