import { createContext, useCallback, useContext, useState } from 'react';
import api, { setAuthToken } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [providerProfile, setProviderProfile] = useState(null);

  const applySession = useCallback((nextToken, nextUser, nextProviderProfile = null) => {
    setAuthToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
    setProviderProfile(nextProviderProfile);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const { data } = await api.post('/auth/login', credentials);
      applySession(data.token, data.user, data.providerProfile || null);
      return data;
    },
    [applySession]
  );

  const register = useCallback(
    async (payload) => {
      const { data } = await api.post('/auth/register', payload);
      applySession(data.token, data.user, null);
      return data;
    },
    [applySession]
  );

  const claimInitialAdmin = useCallback(
    async (payload) => {
      const { data } = await api.post('/auth/claim-admin', payload);
      applySession(data.token, data.user, null);
      return data;
    },
    [applySession]
  );

  const refreshProfile = useCallback(async () => {
    if (!token) return null;
    const { data } = await api.get('/auth/me');
    setUser(data.user);
    setProviderProfile(data.providerProfile || null);
    return data;
  }, [token]);

  const updateWalletBalance = useCallback((nextBalance) => {
    setUser((prev) => (prev ? { ...prev, walletBalance: nextBalance } : prev));
  }, []);

  const logout = useCallback(() => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
    setProviderProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        providerProfile,
        setProviderProfile,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        claimInitialAdmin,
        refreshProfile,
        updateWalletBalance,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
