'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authClient } from '@/lib/auth-client';
import { api, setStoredToken } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deactivatedError, setDeactivatedError] = useState(null);

  const syncAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/token', {
        method: 'GET',
        cache: 'no-store',
        credentials: 'include',
      });

      if (res.status === 403) {
        const d = await res.json().catch(() => ({}));
        setStoredToken(null);
        setDeactivatedError(d.message || 'Your account has been deactivated.');
        setUser(null);
        setLoading(false);
        return null;
      }

      if (!res.ok) {
        setStoredToken(null);
        setDeactivatedError(null);
        setUser(null);
        setLoading(false);
        return null;
      }

      const data = await res.json();
      setStoredToken(data.token);
      setDeactivatedError(null);
      setUser(data.user);
      setLoading(false);
      return data.user;
    } catch {
      setStoredToken(null);
      setUser(null);
      setLoading(false);
      return null;
    }
  }, []);

  useEffect(() => {
    syncAuth();
  }, [syncAuth]);

  const signInWithEmail = async (email, password) => {
    const res = await authClient.signIn.email({ email, password });
    if (res?.error) {
      throw new Error(res.error.message || 'Invalid email or password.');
    }
    return syncAuth();
  };

  const signUpCustomer = async ({ name, email, password, phone }) => {
    // Public registration strictly creates Customer role only
    const res = await authClient.signUp.email({
      name,
      email,
      password,
      phone,
    });
    if (res?.error) {
      throw new Error(res.error.message || 'Registration failed.');
    }
    return syncAuth();
  };

  const signInWithGoogle = async (callbackURL = '/dashboard') => {
    const res = await authClient.signIn.social({
      provider: 'google',
      callbackURL,
      errorCallbackURL: '/login',
    });
    if (res?.error) {
      throw new Error(res.error.message || 'Google sign-in failed.');
    }
  };

  const signOut = async () => {
    try {
      await authClient.signOut();
    } catch {}
    setStoredToken(null);
    setDeactivatedError(null);
    setUser(null);
  };

  const updateLocalUser = (next) => {
    setUser((prev) => ({ ...(prev || {}), ...(next || {}) }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        deactivatedError,
        refreshUser: syncAuth,
        updateLocalUser,
        signInWithEmail,
        signUpCustomer,
        signInWithGoogle,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
