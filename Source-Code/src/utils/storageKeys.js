/**
 * Centralized AsyncStorage keys.
 * Session keys are scoped by userId so each user sees only their own journal.
 */

export const STORAGE_KEYS = {
  USERS: '@skillstreak/users',
  CURRENT_SESSION: '@skillstreak/current_session',
};

export function getSessionsStorageKey(userId) {
  if (!userId || typeof userId !== 'string') {
    throw new Error('A valid userId is required to build a sessions storage key.');
  }
  return `@skillstreak/sessions:${userId.trim()}`;
}
