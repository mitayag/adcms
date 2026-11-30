export interface AuthBranch {
  id: string;
  code: string;
  name: string;
  isPrimary: boolean;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  isActive: boolean;
  mfaEnabled: boolean;
  passwordChangedAt: Date | null;
}

export interface AuthContext {
  sessionId: string;
  user: AuthUser;
  roles: string[];
  permissions: string[];
  branches: AuthBranch[];
  mfaPending: boolean;
  mfaSetupRequired: boolean;
  reauthAt: Date | null;
  reauthValid: boolean;
  requestId?: string;
  ip?: string;
  userAgent?: string;
}
