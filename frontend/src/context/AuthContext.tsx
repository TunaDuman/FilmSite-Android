import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth0 } from 'react-native-auth0';
import { api, clearToken, getToken, setToken } from '../services/api';
import type { PortalUser } from '../types';

interface AuthContextValue {
  portalUser: PortalUser | null;
  loading: boolean;
  authError: string;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  portalUser: null,
  loading: true,
  authError: '',
  login: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { authorize, clearSession, getCredentials, isLoading, error: auth0Error } = useAuth0();
  const [portalUser, setPortalUser] = useState<PortalUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const hydrateUserFromBackend = useCallback(async (idToken: string) => {
    await setToken(idToken);
    const res = await api.getMe();
    setPortalUser(res.user);
  }, []);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      setLoading(true);
      setAuthError('');
      try {
        const storedToken = await getToken();
        if (storedToken) {
          const res = await api.getMe();
          if (active) {
            setPortalUser(res.user);
          }
          return;
        }

        const creds = await getCredentials();
        if (creds?.idToken) {
          await hydrateUserFromBackend(creds.idToken);
        }
      } catch {
        await clearToken();
        if (active) {
          setPortalUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (!isLoading) {
      restoreSession();
    }

    return () => {
      active = false;
    };
  }, [isLoading, getCredentials, hydrateUserFromBackend]);

  const login = useCallback(async () => {
    setLoading(true);
    setAuthError('');
    try {
      const credentials = await authorize({
        scope: 'openid profile email',
      });

      const idToken = credentials?.idToken;
      if (!idToken) {
        throw new Error('Auth0 kimlik doğrulama tokeni alınamadı.');
      }

      await hydrateUserFromBackend(idToken);
    } catch (err: any) {
      await clearToken();
      setPortalUser(null);
      setAuthError(err?.message || 'Oturum açılamadı.');
    } finally {
      setLoading(false);
    }
  }, [authorize, hydrateUserFromBackend]);

  const logout = useCallback(async () => {
    setLoading(true);
    setAuthError('');
    try {
      await clearSession();
    } catch {
      // Clear local session even if browser logout is dismissed
    } finally {
      await clearToken();
      setPortalUser(null);
      setLoading(false);
    }
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        portalUser,
        loading: loading || isLoading,
        authError,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function usePortalAuth() {
  return useContext(AuthContext);
}
