import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ApiError, getStoredToken, setStoredToken } from '@/api/client';
import { authService } from '@/features/auth/authService';
import {
  authRoleToNavRole,
  type AuthRole,
  type AuthUser,
  type NavRole,
  type RegisterPayload,
} from '@/features/auth/types';

interface AuthContextValue {
  user: AuthUser;
  token: string | null;
  isAuthenticated: boolean;
  isLoadingSession: boolean;
  authRole: AuthRole;
  navRole: NavRole;
  login: (
    email: string,
    password: string
  ) => Promise<{ user?: AuthUser; error?: string; status?: number }>;
  register: (payload: RegisterPayload) => Promise<{ user?: AuthUser; error?: string }>;
  resetPassword: (email: string, newPassword: string) => Promise<{ error?: string }>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ error?: string }>;
  logout: () => void;
}

const USER_STORAGE_KEY = 'edugestion_auth_user_v1';

const ANONYMOUS_USER: AuthUser = {
  id: '',
  firstName: 'Invité',
  lastName: 'EduGestion',
  email: '',
  role: 'ELEVE',
  roleLabel: 'Non connecté',
  status: 'PENDING',
};

function loadCachedUser(): AuthUser {
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as AuthUser;
    }
  } catch {
    // Ignore storage read errors
  }
  return ANONYMOUS_USER;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [user, setUser] = useState<AuthUser>(() =>
    getStoredToken() ? loadCachedUser() : ANONYMOUS_USER
  );
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => Boolean(getStoredToken()));
  const [isLoadingSession, setIsLoadingSession] = useState<boolean>(() => Boolean(getStoredToken()));

  const persistSession = useCallback((nextToken: string | null, nextUser: AuthUser, nextAuth: boolean) => {
    setToken(nextToken);
    setUser(nextUser);
    setIsAuthenticated(nextAuth);
    setStoredToken(nextToken);
    try {
      if (nextAuth) {
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        window.localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota issues
    }
  }, []);

  useEffect(() => {
    const existingToken = getStoredToken();
    if (!existingToken) {
      setIsLoadingSession(false);
      return;
    }

    let cancelled = false;
    authService
      .me(existingToken)
      .then((profile) => {
        if (!cancelled) {
          persistSession(existingToken, profile, true);
        }
      })
      .catch((err) => {
        if (!cancelled && err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          persistSession(null, ANONYMOUS_USER, false);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingSession(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [persistSession]);

  const login = useCallback(
    async (
      email: string,
      password: string
    ): Promise<{ user?: AuthUser; error?: string; status?: number }> => {
      try {
        const res = await authService.login({ email: email.trim(), password });
        persistSession(res.token, res.user, true);
        return { user: res.user };
      } catch (err) {
        const status = err instanceof ApiError ? err.status : undefined;
        const message =
          err instanceof Error
            ? err.message
            : 'Identifiants incorrects. Veuillez vérifier votre email et votre mot de passe.';
        return { error: message, status };
      }
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<{ user?: AuthUser; error?: string }> => {
      try {
        const created = await authService.register(payload);
        setUser(created);
        return { user: created };
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Impossible d'envoyer la demande d'inscription.";
        return { error: message };
      }
    },
    []
  );

  const resetPassword = useCallback(
    async (email: string, newPassword: string): Promise<{ error?: string }> => {
      try {
        await authService.resetPassword(email.trim(), newPassword);
        return {};
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Erreur lors de la réinitialisation du mot de passe.';
        return { error: message };
      }
    },
    []
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<{ error?: string }> => {
      try {
        await authService.changePassword(currentPassword, newPassword, token);
        return {};
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Erreur lors de la modification du mot de passe.';
        return { error: message };
      }
    },
    [token]
  );

  const logout = useCallback(() => {
    persistSession(null, ANONYMOUS_USER, false);
  }, [persistSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated,
      isLoadingSession,
      authRole: user.role,
      navRole: authRoleToNavRole(user.role),
      login,
      register,
      resetPassword,
      changePassword,
      logout,
    }),
    [
      user,
      token,
      isAuthenticated,
      isLoadingSession,
      login,
      register,
      resetPassword,
      changePassword,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth doit être utilisé à l’intérieur de <AuthProvider>.');
  }
  return ctx;
}
