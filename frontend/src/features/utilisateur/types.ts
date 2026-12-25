import type { AuthRole } from '../auth/types';

export type UserRole = AuthRole;
export type UserStatus = 'Actif' | 'En attente' | 'Suspendu';

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  lastLogin: string;
}
