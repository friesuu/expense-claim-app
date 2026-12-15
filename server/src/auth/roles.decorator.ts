import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../user/user-role.enum.js';

export const ROLES_KEY = 'roles';

// Only these roles may call the resolver (checked by RolesGuard).
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
