import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from '@apollo/client';
import { getCurrentUserId } from './current-user';

// Where the server is. 127.0.0.1 (not localhost) matches what the server listens on.
const httpLink = new HttpLink({ uri: 'http://127.0.0.1:3000/graphql', credentials: 'include' });

// Adds the "Use as" user to every request as the x-user-id header.
const currentUserLink = new ApolloLink((operation, forward) => {
  const userId = getCurrentUserId();
  operation.setContext(({ headers = {} }) => ({
    headers: userId ? { ...headers, 'x-user-id': userId } : headers,
  }));
  return forward(operation);
});

export const client = new ApolloClient({
  link: currentUserLink.concat(httpLink),
  cache: new InMemoryCache({
    // Our IDs aren't called "id", so tell the cache which field identifies each type
    typePolicies: {
      Claim: { keyFields: ['claimId'] },
      Expense: { keyFields: ['expenseId'] },
      User: { keyFields: ['userId'] },
      ExpenseType: { keyFields: ['expenseTypeId'] },
    },
  }),
});