import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import { LayoutAnimation, Platform, UIManager } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';
import { getSessionsStorageKey } from '../utils/storageKeys';
import { getTodayDateKey } from '../utils/progressUtils';

/**
 * Practice Sessions State & Per-User Persistence (Prompts 15, 16, 17, 18, 23, 24).
 *
 * PROTOTYPE STORAGE NOTE:
 * Sessions and local device media URIs are stored locally in AsyncStorage
 * keyed by userId. This is prototype-level storage — NOT a guaranteed
 * permanent cloud backup. Deleting files on the device can invalidate URIs.
 */

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental &&
  !global.nativeFabricUIManager
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const PracticeContext = createContext(null);

const initialState = {
  sessions: [],
  loadedUserId: null,
  isLoading: false,
  isRefreshing: false,
  storageError: '',
};

function generateSessionId() {
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function animateLayoutChange() {
  try {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  } catch {
    // Ignore animation errors on unsupported platforms
  }
}

function practiceReducer(state, action) {
  switch (action.type) {
    case 'LOAD_START':
      return {
        ...state,
        isLoading: !action.isRefresh,
        isRefreshing: Boolean(action.isRefresh),
        storageError: '',
      };

    case 'LOAD_SUCCESS':
      return {
        ...state,
        sessions: Array.isArray(action.payload.sessions) ? action.payload.sessions : [],
        loadedUserId: action.payload.userId,
        isLoading: false,
        isRefreshing: false,
        storageError: '',
      };

    case 'LOAD_ERROR':
      return {
        ...state,
        sessions: [],
        loadedUserId: action.payload.userId,
        isLoading: false,
        isRefreshing: false,
        storageError: action.payload.error || 'Could not load practice sessions.',
      };

    case 'RESET_FOR_LOGOUT':
      return {
        ...initialState,
      };

    case 'ADD_SESSION':
      return {
        ...state,
        sessions: [action.payload, ...state.sessions],
        storageError: '',
      };

    case 'UPDATE_SESSION':
      return {
        ...state,
        sessions: state.sessions.map((item) =>
          item.id === action.payload.id
            ? {
                ...item,
                ...action.payload.updates,
                updatedAt: new Date().toISOString(),
              }
            : item
        ),
        storageError: '',
      };

    case 'DELETE_SESSION':
      return {
        ...state,
        sessions: state.sessions.filter((item) => item.id !== action.payload),
        storageError: '',
      };

    case 'TOGGLE_FAVORITE':
      return {
        ...state,
        sessions: state.sessions.map((item) =>
          item.id === action.payload
            ? {
                ...item,
                isFavorite: !item.isFavorite,
                updatedAt: new Date().toISOString(),
              }
            : item
        ),
      };

    case 'SAVE_SELF_REVIEW':
      return {
        ...state,
        sessions: state.sessions.map((item) =>
          item.id === action.payload.sessionId
            ? {
                ...item,
                selfReview: {
                  improved: action.payload.selfReview.improved || '',
                  difficult: action.payload.selfReview.difficult || '',
                  happyWith: action.payload.selfReview.happyWith || '',
                  nextTime: action.payload.selfReview.nextTime || '',
                  updatedAt: new Date().toISOString(),
                },
                updatedAt: new Date().toISOString(),
              }
            : item
        ),
      };

    case 'SET_STORAGE_ERROR':
      return {
        ...state,
        storageError: action.payload || '',
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        storageError: '',
      };

    default:
      return state;
  }
}

export function PracticeProvider({ children }) {
  const { user } = useAuth();
  const activeUserId = user?.id || null;
  const [state, dispatch] = useReducer(practiceReducer, initialState);
  const skipNextSaveRef = useRef(true);

  const loadSessionsForUser = useCallback(async (userId, isRefresh = false) => {
    if (!userId) {
      skipNextSaveRef.current = true;
      dispatch({ type: 'RESET_FOR_LOGOUT' });
      return;
    }

    dispatch({ type: 'LOAD_START', isRefresh });
    skipNextSaveRef.current = true;

    try {
      const key = getSessionsStorageKey(userId);
      const raw = await AsyncStorage.getItem(key);

      // New users ALWAYS start with an empty journal (no sample data injected).
      if (!raw) {
        dispatch({
          type: 'LOAD_SUCCESS',
          payload: { userId, sessions: [] },
        });
        return;
      }

      const parsed = JSON.parse(raw);
      const safeSessions = Array.isArray(parsed)
        ? parsed.filter((item) => item && item.id && item.userId === userId)
        : [];

      dispatch({
        type: 'LOAD_SUCCESS',
        payload: { userId, sessions: safeSessions },
      });
    } catch (error) {
      console.warn('Failed to load practice sessions:', error);
      dispatch({
        type: 'LOAD_ERROR',
        payload: {
          userId,
          error: 'Could not read your saved practice journal. Please try refreshing.',
        },
      });
    }
  }, []);

  // Load sessions whenever the logged-in user changes, and immediately wipe on logout.
  useEffect(() => {
    if (!activeUserId) {
      skipNextSaveRef.current = true;
      dispatch({ type: 'RESET_FOR_LOGOUT' });
      return;
    }
    loadSessionsForUser(activeUserId, false);
  }, [activeUserId, loadSessionsForUser]);

  // Persist changes ONLY after the active user's sessions have loaded.
  useEffect(() => {
    if (!activeUserId || state.loadedUserId !== activeUserId) {
      return;
    }

    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }

    let isCancelled = false;

    async function persistSessions() {
      try {
        const key = getSessionsStorageKey(activeUserId);
        await AsyncStorage.setItem(key, JSON.stringify(state.sessions));
      } catch (error) {
        console.warn('Failed to save practice sessions:', error);
        if (!isCancelled) {
          dispatch({
            type: 'SET_STORAGE_ERROR',
            payload: 'Changes could not be saved locally. Check device storage space.',
          });
        }
      }
    }

    persistSessions();
    return () => {
      isCancelled = true;
    };
  }, [activeUserId, state.loadedUserId, state.sessions]);

  const addSession = useCallback(
    (sessionInput) => {
      if (!activeUserId) {
        return null;
      }

      const nowIso = new Date().toISOString();
      const newSession = {
        id: generateSessionId(),
        userId: activeUserId,
        skillName: (sessionInput.skillName || '').trim(),
        sessionTitle: (sessionInput.sessionTitle || '').trim(),
        sessionDate: (sessionInput.sessionDate || getTodayDateKey()).trim(),
        duration: Number.isFinite(Number(sessionInput.duration))
          ? Math.max(0, Number(sessionInput.duration))
          : 0,
        mediaType: sessionInput.mediaType || 'none',
        mediaUri: sessionInput.mediaUri || null,
        mediaFileName: sessionInput.mediaFileName || null,
        mediaFileSize: sessionInput.mediaFileSize || null,
        notes: (sessionInput.notes || '').trim(),
        selfReview: sessionInput.selfReview || {
          improved: '',
          difficult: '',
          happyWith: '',
          nextTime: '',
        },
        createdAt: nowIso,
        updatedAt: nowIso,
        isFavorite: Boolean(sessionInput.isFavorite),
      };

      animateLayoutChange();
      dispatch({ type: 'ADD_SESSION', payload: newSession });
      return newSession;
    },
    [activeUserId]
  );

  const updateSession = useCallback((sessionId, updates) => {
    if (!sessionId) return;

    const cleanUpdates = { ...updates };
    if (typeof cleanUpdates.skillName === 'string') {
      cleanUpdates.skillName = cleanUpdates.skillName.trim();
    }
    if (typeof cleanUpdates.sessionTitle === 'string') {
      cleanUpdates.sessionTitle = cleanUpdates.sessionTitle.trim();
    }
    if (typeof cleanUpdates.notes === 'string') {
      cleanUpdates.notes = cleanUpdates.notes.trim();
    }
    if (cleanUpdates.duration !== undefined) {
      const parsed = Number(cleanUpdates.duration);
      cleanUpdates.duration = Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
    }

    dispatch({
      type: 'UPDATE_SESSION',
      payload: { id: sessionId, updates: cleanUpdates },
    });
  }, []);

  const deleteSession = useCallback((sessionId) => {
    if (!sessionId) return;
    animateLayoutChange();
    dispatch({ type: 'DELETE_SESSION', payload: sessionId });
  }, []);

  const toggleFavorite = useCallback((sessionId) => {
    if (!sessionId) return;
    dispatch({ type: 'TOGGLE_FAVORITE', payload: sessionId });
  }, []);

  const saveSelfReview = useCallback((sessionId, selfReview) => {
    if (!sessionId) return;
    dispatch({
      type: 'SAVE_SELF_REVIEW',
      payload: { sessionId, selfReview },
    });
  }, []);

  const refreshSessions = useCallback(() => {
    if (!activeUserId) return Promise.resolve();
    return loadSessionsForUser(activeUserId, true);
  }, [activeUserId, loadSessionsForUser]);

  const getSessionById = useCallback(
    (sessionId) => state.sessions.find((item) => item.id === sessionId) || null,
    [state.sessions]
  );

  const clearStorageError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  // Defense-in-depth: never expose another user's sessions even during transitions.
  const visibleSessions =
    activeUserId && state.loadedUserId === activeUserId ? state.sessions : [];

  const value = useMemo(
    () => ({
      sessions: visibleSessions,
      isLoading: state.isLoading,
      isRefreshing: state.isRefreshing,
      storageError: state.storageError,
      addSession,
      updateSession,
      deleteSession,
      toggleFavorite,
      saveSelfReview,
      refreshSessions,
      getSessionById,
      clearStorageError,
    }),
    [
      visibleSessions,
      state.isLoading,
      state.isRefreshing,
      state.storageError,
      addSession,
      updateSession,
      deleteSession,
      toggleFavorite,
      saveSelfReview,
      refreshSessions,
      getSessionById,
      clearStorageError,
    ]
  );

  return <PracticeContext.Provider value={value}>{children}</PracticeContext.Provider>;
}

export function usePractice() {
  const ctx = useContext(PracticeContext);
  if (!ctx) {
    throw new Error('usePractice must be used inside a PracticeProvider.');
  }
  return ctx;
}
