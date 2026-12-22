import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../utils/storageKeys';

/**
 * Local Prototype Authentication Context (Prompts 7 & 8).
 *
 * SECURITY NOTE: This uses AsyncStorage purely as a local prototype.
 * It is NOT production-grade authentication (no server, no secure password hashing,
 * no encrypted keychain/token lifecycle).
 */

const AuthContext = createContext(null);

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function generateUserId() {
  return `user-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  // Prompt 8: Restore saved session on app startup.
  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const storedSession = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_SESSION);
        if (!storedSession) return;

        const parsed = JSON.parse(storedSession);
        if (parsed && parsed.id && parsed.email && isMounted) {
          setUser(parsed);
        }
      } catch (error) {
        console.warn('Failed to restore saved SkillStreak session:', error);
        if (isMounted) {
          setAuthError('Could not restore your previous session. Please log in again.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();
    return () => {
      isMounted = false;
    };
  }, []);

  const readUsers = useCallback(async () => {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.USERS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  }, []);

  const register = useCallback(
    async ({ name, email, password }) => {
      setAuthError('');
      try {
        const cleanName = typeof name === 'string' ? name.trim() : '';
        const cleanEmail = normalizeEmail(email);

        const users = await readUsers();
        const existing = users.find((u) => normalizeEmail(u.email) === cleanEmail);

        if (existing) {
          const message = 'Email already registered. Please log in instead.';
          setAuthError(message);
          return { success: false, error: message };
        }

        const newUserRecord = {
          id: generateUserId(),
          name: cleanName,
          email: cleanEmail,
          // Prototype local storage only — never store plain passwords in production.
          password,
          createdAt: new Date().toISOString(),
        };

        const nextUsers = [...users, newUserRecord];
        await AsyncStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(nextUsers));

        const sessionUser = {
          id: newUserRecord.id,
          name: newUserRecord.name,
          email: newUserRecord.email,
          createdAt: newUserRecord.createdAt,
        };

        await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_SESSION, JSON.stringify(sessionUser));
        setUser(sessionUser);

        return { success: true, user: sessionUser };
      } catch (error) {
        console.warn('Registration storage error:', error);
        const message = 'Could not save your account locally. Please try again.';
        setAuthError(message);
        return { success: false, error: message };
      }
    },
    [readUsers]
  );

  const login = useCallback(
    async ({ email, password }) => {
      setAuthError('');
      try {
        const cleanEmail = normalizeEmail(email);
        const users = await readUsers();
        const matched = users.find((u) => normalizeEmail(u.email) === cleanEmail);

        if (!matched) {
          const message = 'No account found with this email address.';
          setAuthError(message);
          return { success: false, error: message };
        }

        if (matched.password !== password) {
          const message = 'Incorrect password. Please try again.';
          setAuthError(message);
          return { success: false, error: message };
        }

        const sessionUser = {
          id: matched.id,
          name: matched.name,
          email: matched.email,
          createdAt: matched.createdAt,
        };

        await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_SESSION, JSON.stringify(sessionUser));
        setUser(sessionUser);

        return { success: true, user: sessionUser };
      } catch (error) {
        console.warn('Login storage error:', error);
        const message = 'Could not sign in right now. Please try again.';
        setAuthError(message);
        return { success: false, error: message };
      }
    },
    [readUsers]
  );

  const logout = useCallback(async () => {
    setAuthError('');
    try {
      // Only remove the active session key. Do NOT touch registered users or
      // per-user practice session journals.
      await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_SESSION);
      setUser(null);
      return { success: true };
    } catch (error) {
      console.warn('Logout storage cleanup error:', error);
      const message = 'Could not clear your session on this device. Please try again.';
      setAuthError(message);
      return { success: false, error: message };
    }
  }, []);

  const clearAuthError = useCallback(() => setAuthError(''), []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      authError,
      register,
      login,
      logout,
      clearAuthError,
    }),
    [user, isLoading, authError, register, login, logout, clearAuthError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
