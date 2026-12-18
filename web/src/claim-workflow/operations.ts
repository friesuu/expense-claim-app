import type { ApolloCache } from '@apollo/client';
import { graphql } from '../gql';

export const ClaimDetailsQuery = graphql(`
  query ClaimDetails($claimId: ID!) {
    claim(claimId: $claimId) {
      claimId
      title
      status
      total
      createdAt
      ownerId
      rejectionReason
      decidedAt
      hasChangedSinceRejection
      owner {
        userId
        name
      }
      decidedBy {
        userId
        name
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
      history {
        claimEventId
        action
        statusBefore
        statusAfter
        reason
        createdAt
        actor {
          userId
          name
        }
      }
    }
  }
`);

export const WaitingDecisionsCountQuery = graphql (`
  query WaitingDecisionsCount {
    waitingDecisionsCount
  }  
`)

export const ExpenseTypesQuery = graphql(`
  query ExpenseTypes {
    expenseTypes {
      expenseTypeId
      typeName
      isActive
    }
  }
`);

export const CreateClaimMutation = graphql(`
  mutation CreateClaim($input: CreateClaimInput!) {
    createClaim(input: $input) {
      claimId
    }
  }
`);

export const UpdateClaimMutation = graphql(`
  mutation UpdateClaim($input: UpdateClaimInput!) {
    updateClaim(input: $input) {
      claimId
      title
      hasChangedSinceRejection
    }
  }
`);

export const AddExpenseMutation = graphql(`
  mutation AddExpense($input: AddExpenseInput!) {
    addExpense(input: $input) {
      expenseId
    }
  }
`);

export const RemoveExpenseMutation = graphql(`
  mutation RemoveExpense($expenseId: ID!) {
    removeExpense(expenseId: $expenseId)
  }
`);

export const SendClaimMutation = graphql(`
  mutation SendClaim($claimId: ID!) {
    sendClaim(claimId: $claimId) {
      claimId
      status
    }
  }
`);

export const ApproveClaimMutation = graphql(`
  mutation ApproveClaim($claimId: ID!) {
    approveClaim(claimId: $claimId) {
      claimId
      status
    }
  }
`);

export const RejectClaimMutation = graphql(`
  mutation RejectClaim($input: RejectClaimInput!) {
    rejectClaim(input: $input) {
      claimId
      status
    }
  }
`);

export function invalidateClaimLists(cache: ApolloCache) {
  cache.evict({ id: 'ROOT_QUERY', fieldName: 'claims' });
}

export const refreshClaimsAfterMutation = {
  refetchQueries: [ClaimDetailsQuery, WaitingDecisionsCountQuery],
  update: invalidateClaimLists,
};