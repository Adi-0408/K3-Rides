import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import { api } from '../services/api';
import { clearUserRecordCache } from '../services/api/helpers';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('k3_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('k3_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser || fbUser.isAnonymous) {
        clearUserRecordCache();
        localStorage.removeItem('k3_token');
        localStorage.removeItem('k3_user');
        setToken(null);
        setUser(null);
        setLoading(false);
        return;
      }

      // Keep admin master session separate from customer/driver AuthContext
      if (fbUser.email?.toLowerCase() === 'k3transport@26.com' && localStorage.getItem('k3_admin_token')) {
        setLoading(false);
        return;
      }

      try {
        const [idToken, res] = await Promise.all([fbUser.getIdToken(), api.getMe()]);
        if (res.success && res.user) {
          localStorage.setItem('k3_token', idToken);
          try {
            localStorage.setItem('k3_user', JSON.stringify(res.user));
          } catch {}
          setToken(idToken);
          setUser((prev) =>
            prev && JSON.stringify(prev) === JSON.stringify(res.user) ? prev : res.user
          );
        }
      } catch (err) {
        console.warn('Firebase session sync notice:', err.message);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback((authToken, userData) => {
    localStorage.setItem('k3_token', authToken);
    try {
      localStorage.setItem('k3_user', JSON.stringify(userData));
    } catch {}
    setToken(authToken);
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    clearUserRecordCache();
    localStorage.removeItem('k3_token');
    localStorage.removeItem('k3_user');
    setToken(null);
    setUser(null);
    signOut(auth).catch(() => {});
  }, []);

  const updateUser = useCallback((updatedData) => {
    if (!updatedData || typeof updatedData !== 'object') return;
    setUser((prev) => {
      const next = { ...(prev || {}), ...updatedData };
      if (prev && JSON.stringify(prev) === JSON.stringify(next)) {
        return prev;
      }
      try {
        localStorage.setItem('k3_user', JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const contextValue = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: !!user,
      login,
      logout,
      updateUser,
    }),
    [user, token, loading, login, logout, updateUser]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
