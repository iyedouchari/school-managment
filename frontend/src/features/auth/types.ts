export type AuthRole = 'ADMIN' | 'ENSEIGNANT' | 'ELEVE';

export type NavRole = 'admin' | 'teacher' | 'student';

export type AccountStatus = 'PENDING' | 'ACTIVE';

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: AuthRole;
  roleLabel: string;
  status: AccountStatus;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  lastName: string;
  firstName: string;
  email: string;
  role: Exclude<AuthRole, 'ADMIN'>;
  password: string;
}

export function authRoleToNavRole(role: AuthRole): NavRole {
  switch (role) {
    case 'ADMIN':
      return 'admin';
    case 'ENSEIGNANT':
      return 'teacher';
    case 'ELEVE':
      return 'student';
  }
}

export function navRoleToAuthRole(role: NavRole): AuthRole {
  switch (role) {
    case 'admin':
      return 'ADMIN';
    case 'teacher':
      return 'ENSEIGNANT';
    case 'student':
      return 'ELEVE';
  }
}
