/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n    mutation Login ($input: LoginInput!) {\n        login(input: $input) {\n            userId\n            name\n            role\n        }\n    }\n": typeof types.LoginDocument,
    "\n    mutation Logout {\n        logout\n    }    \n": typeof types.LogoutDocument,
    "\n  query Me {\n    me {\n      userId\n      name\n      role\n    }\n  }\n": typeof types.MeDocument,
    "\n  query ClaimDetails($claimId: ID!) {\n    claim(claimId: $claimId) {\n      claimId\n      title\n      status\n      total\n      createdAt\n      ownerId\n      rejectionReason\n      decidedAt\n      hasChangedSinceRejection\n      owner {\n        userId\n        name\n      }\n      decidedBy {\n        userId\n        name\n      }\n      expenses {\n        expenseId\n        description\n        expenseDate\n        amount\n        expenseType {\n          expenseTypeId\n          typeName\n        }\n      }\n      history {\n        claimEventId\n        action\n        statusBefore\n        statusAfter\n        reason\n        createdAt\n        actor {\n          userId\n          name\n        }\n      }\n    }\n  }\n": typeof types.ClaimDetailsDocument,
    "\n  query WaitingDecisionsCount {\n    waitingDecisionsCount\n  }  \n": typeof types.WaitingDecisionsCountDocument,
    "\n  query ExpenseTypes {\n    expenseTypes {\n      expenseTypeId\n      typeName\n      isActive\n    }\n  }\n": typeof types.ExpenseTypesDocument,
    "\n  mutation CreateClaim($input: CreateClaimInput!) {\n    createClaim(input: $input) {\n      claimId\n    }\n  }\n": typeof types.CreateClaimDocument,
    "\n  mutation UpdateClaim($input: UpdateClaimInput!) {\n    updateClaim(input: $input) {\n      claimId\n      title\n      hasChangedSinceRejection\n    }\n  }\n": typeof types.UpdateClaimDocument,
    "\n  mutation AddExpense($input: AddExpenseInput!) {\n    addExpense(input: $input) {\n      expenseId\n    }\n  }\n": typeof types.AddExpenseDocument,
    "\n  mutation RemoveExpense($expenseId: ID!) {\n    removeExpense(expenseId: $expenseId)\n  }\n": typeof types.RemoveExpenseDocument,
    "\n  mutation SendClaim($claimId: ID!) {\n    sendClaim(claimId: $claimId) {\n      claimId\n      status\n    }\n  }\n": typeof types.SendClaimDocument,
    "\n  mutation ApproveClaim($claimId: ID!) {\n    approveClaim(claimId: $claimId) {\n      claimId\n      status\n    }\n  }\n": typeof types.ApproveClaimDocument,
    "\n  mutation RejectClaim($input: RejectClaimInput!) {\n    rejectClaim(input: $input) {\n      claimId\n      status\n    }\n  }\n": typeof types.RejectClaimDocument,
    "\n  query ClaimList($page: Int!, $search: String, $status: ClaimStatus) {\n    claims(page: $page, search: $search, status: $status) {\n      totalCount\n      items {\n        claimId\n        title\n        status\n        total\n        createdAt\n        owner {\n          userId\n          name\n        }\n      }\n    }\n  }\n": typeof types.ClaimListDocument,
    "\n  query MonthlyReport($month: String!) {\n    monthlyReport(month: $month) {\n      month\n      byExpenseType {\n        count\n        total\n        rows {\n          name\n          count\n          total\n        }\n      }\n      byStaff {\n        count\n        total\n        rows {\n          name\n          count\n          total\n        }\n      }\n    }\n  }\n": typeof types.MonthlyReportDocument,
};
const documents: Documents = {
    "\n    mutation Login ($input: LoginInput!) {\n        login(input: $input) {\n            userId\n            name\n            role\n        }\n    }\n": types.LoginDocument,
    "\n    mutation Logout {\n        logout\n    }    \n": types.LogoutDocument,
    "\n  query Me {\n    me {\n      userId\n      name\n      role\n    }\n  }\n": types.MeDocument,
    "\n  query ClaimDetails($claimId: ID!) {\n    claim(claimId: $claimId) {\n      claimId\n      title\n      status\n      total\n      createdAt\n      ownerId\n      rejectionReason\n      decidedAt\n      hasChangedSinceRejection\n      owner {\n        userId\n        name\n      }\n      decidedBy {\n        userId\n        name\n      }\n      expenses {\n        expenseId\n        description\n        expenseDate\n        amount\n        expenseType {\n          expenseTypeId\n          typeName\n        }\n      }\n      history {\n        claimEventId\n        action\n        statusBefore\n        statusAfter\n        reason\n        createdAt\n        actor {\n          userId\n          name\n        }\n      }\n    }\n  }\n": types.ClaimDetailsDocument,
    "\n  query WaitingDecisionsCount {\n    waitingDecisionsCount\n  }  \n": types.WaitingDecisionsCountDocument,
    "\n  query ExpenseTypes {\n    expenseTypes {\n      expenseTypeId\n      typeName\n      isActive\n    }\n  }\n": types.ExpenseTypesDocument,
    "\n  mutation CreateClaim($input: CreateClaimInput!) {\n    createClaim(input: $input) {\n      claimId\n    }\n  }\n": types.CreateClaimDocument,
    "\n  mutation UpdateClaim($input: UpdateClaimInput!) {\n    updateClaim(input: $input) {\n      claimId\n      title\n      hasChangedSinceRejection\n    }\n  }\n": types.UpdateClaimDocument,
    "\n  mutation AddExpense($input: AddExpenseInput!) {\n    addExpense(input: $input) {\n      expenseId\n    }\n  }\n": types.AddExpenseDocument,
    "\n  mutation RemoveExpense($expenseId: ID!) {\n    removeExpense(expenseId: $expenseId)\n  }\n": types.RemoveExpenseDocument,
    "\n  mutation SendClaim($claimId: ID!) {\n    sendClaim(claimId: $claimId) {\n      claimId\n      status\n    }\n  }\n": types.SendClaimDocument,
    "\n  mutation ApproveClaim($claimId: ID!) {\n    approveClaim(claimId: $claimId) {\n      claimId\n      status\n    }\n  }\n": types.ApproveClaimDocument,
    "\n  mutation RejectClaim($input: RejectClaimInput!) {\n    rejectClaim(input: $input) {\n      claimId\n      status\n    }\n  }\n": types.RejectClaimDocument,
    "\n  query ClaimList($page: Int!, $search: String, $status: ClaimStatus) {\n    claims(page: $page, search: $search, status: $status) {\n      totalCount\n      items {\n        claimId\n        title\n        status\n        total\n        createdAt\n        owner {\n          userId\n          name\n        }\n      }\n    }\n  }\n": types.ClaimListDocument,
    "\n  query MonthlyReport($month: String!) {\n    monthlyReport(month: $month) {\n      month\n      byExpenseType {\n        count\n        total\n        rows {\n          name\n          count\n          total\n        }\n      }\n      byStaff {\n        count\n        total\n        rows {\n          name\n          count\n          total\n        }\n      }\n    }\n  }\n": types.MonthlyReportDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation Login ($input: LoginInput!) {\n        login(input: $input) {\n            userId\n            name\n            role\n        }\n    }\n"): (typeof documents)["\n    mutation Login ($input: LoginInput!) {\n        login(input: $input) {\n            userId\n            name\n            role\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation Logout {\n        logout\n    }    \n"): (typeof documents)["\n    mutation Logout {\n        logout\n    }    \n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Me {\n    me {\n      userId\n      name\n      role\n    }\n  }\n"): (typeof documents)["\n  query Me {\n    me {\n      userId\n      name\n      role\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ClaimDetails($claimId: ID!) {\n    claim(claimId: $claimId) {\n      claimId\n      title\n      status\n      total\n      createdAt\n      ownerId\n      rejectionReason\n      decidedAt\n      hasChangedSinceRejection\n      owner {\n        userId\n        name\n      }\n      decidedBy {\n        userId\n        name\n      }\n      expenses {\n        expenseId\n        description\n        expenseDate\n        amount\n        expenseType {\n          expenseTypeId\n          typeName\n        }\n      }\n      history {\n        claimEventId\n        action\n        statusBefore\n        statusAfter\n        reason\n        createdAt\n        actor {\n          userId\n          name\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query ClaimDetails($claimId: ID!) {\n    claim(claimId: $claimId) {\n      claimId\n      title\n      status\n      total\n      createdAt\n      ownerId\n      rejectionReason\n      decidedAt\n      hasChangedSinceRejection\n      owner {\n        userId\n        name\n      }\n      decidedBy {\n        userId\n        name\n      }\n      expenses {\n        expenseId\n        description\n        expenseDate\n        amount\n        expenseType {\n          expenseTypeId\n          typeName\n        }\n      }\n      history {\n        claimEventId\n        action\n        statusBefore\n        statusAfter\n        reason\n        createdAt\n        actor {\n          userId\n          name\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query WaitingDecisionsCount {\n    waitingDecisionsCount\n  }  \n"): (typeof documents)["\n  query WaitingDecisionsCount {\n    waitingDecisionsCount\n  }  \n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ExpenseTypes {\n    expenseTypes {\n      expenseTypeId\n      typeName\n      isActive\n    }\n  }\n"): (typeof documents)["\n  query ExpenseTypes {\n    expenseTypes {\n      expenseTypeId\n      typeName\n      isActive\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateClaim($input: CreateClaimInput!) {\n    createClaim(input: $input) {\n      claimId\n    }\n  }\n"): (typeof documents)["\n  mutation CreateClaim($input: CreateClaimInput!) {\n    createClaim(input: $input) {\n      claimId\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateClaim($input: UpdateClaimInput!) {\n    updateClaim(input: $input) {\n      claimId\n      title\n      hasChangedSinceRejection\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateClaim($input: UpdateClaimInput!) {\n    updateClaim(input: $input) {\n      claimId\n      title\n      hasChangedSinceRejection\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AddExpense($input: AddExpenseInput!) {\n    addExpense(input: $input) {\n      expenseId\n    }\n  }\n"): (typeof documents)["\n  mutation AddExpense($input: AddExpenseInput!) {\n    addExpense(input: $input) {\n      expenseId\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RemoveExpense($expenseId: ID!) {\n    removeExpense(expenseId: $expenseId)\n  }\n"): (typeof documents)["\n  mutation RemoveExpense($expenseId: ID!) {\n    removeExpense(expenseId: $expenseId)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SendClaim($claimId: ID!) {\n    sendClaim(claimId: $claimId) {\n      claimId\n      status\n    }\n  }\n"): (typeof documents)["\n  mutation SendClaim($claimId: ID!) {\n    sendClaim(claimId: $claimId) {\n      claimId\n      status\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ApproveClaim($claimId: ID!) {\n    approveClaim(claimId: $claimId) {\n      claimId\n      status\n    }\n  }\n"): (typeof documents)["\n  mutation ApproveClaim($claimId: ID!) {\n    approveClaim(claimId: $claimId) {\n      claimId\n      status\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RejectClaim($input: RejectClaimInput!) {\n    rejectClaim(input: $input) {\n      claimId\n      status\n    }\n  }\n"): (typeof documents)["\n  mutation RejectClaim($input: RejectClaimInput!) {\n    rejectClaim(input: $input) {\n      claimId\n      status\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ClaimList($page: Int!, $search: String, $status: ClaimStatus) {\n    claims(page: $page, search: $search, status: $status) {\n      totalCount\n      items {\n        claimId\n        title\n        status\n        total\n        createdAt\n        owner {\n          userId\n          name\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query ClaimList($page: Int!, $search: String, $status: ClaimStatus) {\n    claims(page: $page, search: $search, status: $status) {\n      totalCount\n      items {\n        claimId\n        title\n        status\n        total\n        createdAt\n        owner {\n          userId\n          name\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MonthlyReport($month: String!) {\n    monthlyReport(month: $month) {\n      month\n      byExpenseType {\n        count\n        total\n        rows {\n          name\n          count\n          total\n        }\n      }\n      byStaff {\n        count\n        total\n        rows {\n          name\n          count\n          total\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query MonthlyReport($month: String!) {\n    monthlyReport(month: $month) {\n      month\n      byExpenseType {\n        count\n        total\n        rows {\n          name\n          count\n          total\n        }\n      }\n      byStaff {\n        count\n        total\n        rows {\n          name\n          count\n          total\n        }\n      }\n    }\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;