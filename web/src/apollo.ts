import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';

// Where the server is. 127.0.0.1 (not localhost) matches what the server listens on.
const httpLink = new HttpLink({ uri: 'http://127.0.0.1:3000/graphql', credentials: 'include' });

export const client = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache({
    // Our IDs aren't called "id", so tell the cache which field identifies each type
    typePolicies: {
      Claim: { keyFields: ['claimId'] },
      Expense: { keyFields: ['expenseId'] },
      User: { keyFields: ['userId'] },
      ExpenseType: { keyFields: ['expenseTypeId'] },
      ClaimEvent: { keyFields: ['claimEventId']}
    },
  }),
});