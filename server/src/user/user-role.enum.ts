import { registerEnumType } from '@nestjs/graphql';

export enum UserRole {
  STAFF = 'STAFF',
  MANAGER = 'MANAGER',
}

registerEnumType(UserRole, { name: 'UserRole' });
