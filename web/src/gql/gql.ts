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
    "\n  query Users {\n    users {\n      userId\n      name\n      role\n    }\n  }\n": typeof types.UsersDocument,
    "\n  query ClaimDetails($claimId: ID!) {\n    claim(claimId: $claimId) {\n      claimId\n      title\n      status\n      total\n      createdAt\n      rejectionReason\n      decidedAt\n      owner {\n        userId\n        name\n      }\n      decidedBy {\n        userId\n        name\n      }\n      expenses {\n        expenseId\n        description\n        expenseDate\n        amount\n        expenseType {\n          expenseTypeId\n          typeName\n        }\n      }\n    }\n  }\n": typeof types.ClaimDetailsDocument,
    "\n  query ClaimList($status: ClaimStatus) {\n    claims(status: $status) {\n      claimId\n      title\n      status\n      total\n      createdAt\n      owner {\n        userId\n        name\n      }\n    }\n  }\n": typeof types.ClaimListDocument,
};
const documents: Documents = {
    "\n  query Users {\n    users {\n      userId\n      name\n      role\n    }\n  }\n": types.UsersDocument,
    "\n  query ClaimDetails($claimId: ID!) {\n    claim(claimId: $claimId) {\n      claimId\n      title\n      status\n      total\n      createdAt\n      rejectionReason\n      decidedAt\n      owner {\n        userId\n        name\n      }\n      decidedBy {\n        userId\n        name\n      }\n      expenses {\n        expenseId\n        description\n        expenseDate\n        amount\n        expenseType {\n          expenseTypeId\n          typeName\n        }\n      }\n    }\n  }\n": types.ClaimDetailsDocument,
    "\n  query ClaimList($status: ClaimStatus) {\n    claims(status: $status) {\n      claimId\n      title\n      status\n      total\n      createdAt\n      owner {\n        userId\n        name\n      }\n    }\n  }\n": types.ClaimListDocument,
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
export function graphql(source: "\n  query Users {\n    users {\n      userId\n      name\n      role\n    }\n  }\n"): (typeof documents)["\n  query Users {\n    users {\n      userId\n      name\n      role\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ClaimDetails($claimId: ID!) {\n    claim(claimId: $claimId) {\n      claimId\n      title\n      status\n      total\n      createdAt\n      rejectionReason\n      decidedAt\n      owner {\n        userId\n        name\n      }\n      decidedBy {\n        userId\n        name\n      }\n      expenses {\n        expenseId\n        description\n        expenseDate\n        amount\n        expenseType {\n          expenseTypeId\n          typeName\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query ClaimDetails($claimId: ID!) {\n    claim(claimId: $claimId) {\n      claimId\n      title\n      status\n      total\n      createdAt\n      rejectionReason\n      decidedAt\n      owner {\n        userId\n        name\n      }\n      decidedBy {\n        userId\n        name\n      }\n      expenses {\n        expenseId\n        description\n        expenseDate\n        amount\n        expenseType {\n          expenseTypeId\n          typeName\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ClaimList($status: ClaimStatus) {\n    claims(status: $status) {\n      claimId\n      title\n      status\n      total\n      createdAt\n      owner {\n        userId\n        name\n      }\n    }\n  }\n"): (typeof documents)["\n  query ClaimList($status: ClaimStatus) {\n    claims(status: $status) {\n      claimId\n      title\n      status\n      total\n      createdAt\n      owner {\n        userId\n        name\n      }\n    }\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;