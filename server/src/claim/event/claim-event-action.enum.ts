import { registerEnumType } from '@nestjs/graphql';

// Rule 26: what someone did to a claim. SAVED covers changing the title and adding or removing an expense.
export enum ClaimEventAction {
  CREATED = 'CREATED',
  SAVED = 'SAVED',
  SENT = 'SENT',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

registerEnumType(ClaimEventAction, { name: 'ClaimEventAction' });
