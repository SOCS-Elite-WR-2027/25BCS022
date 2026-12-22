/**
 * Pure helper functions for organising, filtering, and summarising SkillStreak
 * practice sessions. (Prompts 19, 21, 22 & 24)
 *
 * All date-only strings (`YYYY-MM-DD`) are parsed in LOCAL calendar time rather
 * than UTC to prevent off-by-one-day shifts across negative UTC offsets.
 */

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];
const MONTH_NAMES_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const CORE_SKILLS = ['Guitar', 'Drawing', 'Photography'];

function ensureArray(sessions) {
  return Array.isArray(sessions) ? sessions.filter(Boolean) : [];
}

/**
 * Safely parses a date value (Date, timestamp, ISO string, or YYYY-MM-DD)
 * without shifting YYYY-MM-DD strings across timezones.
 *
 * @param {Date|string|number|null|undefined} value
 * @returns {Date|null} Valid Date instance or null if invalid.
 *
 * @example
 * parseSafeDate('2026-12-22') // Local 2026-12-22 00:00:00
 * parseSafeDate('not-a-date') // null
 */
export function parseSafeDate(value) {
  if (value === null || value === undefined || value === '') return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : new Date(value.getTime());
  }

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;

    const match = DATE_ONLY_REGEX.exec(trimmed);
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      const localDate = new Date(year, month - 1, day);
      if (
        localDate.getFullYear() === year &&
        localDate.getMonth() === month - 1 &&
        localDate.getDate() === day
      ) {
        return localDate;
      }
      return null;
    }

    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  return null;
}

/**
 * Formats a date value as a local `YYYY-MM-DD` key.
 *
 * @param {Date|string|number} value
 * @returns {string} `YYYY-MM-DD` string or empty string when invalid.
 *
 * @example
 * toDateKey(new Date(2026, 11, 22)) // '2026-12-22'
 */
export function toDateKey(value) {
  const date = parseSafeDate(value);
  if (!date) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns today's local calendar date as `YYYY-MM-DD`.
 *
 * @param {Date} [now=new Date()]
 * @returns {string}
 */
export function getTodayDateKey(now = new Date()) {
  return toDateKey(now);
}

/**
 * Formats a session date for human-readable display.
 *
 * @param {Date|string|number} value
 * @param {string} [fallback='Unknown date']
 * @returns {string}
 *
 * @example
 * formatSessionDate('2026-12-22') // '22 Dec 2026'
 * formatSessionDate('invalid')    // 'Unknown date'
 */
export function formatSessionDate(value, fallback = 'Unknown date') {
  const date = parseSafeDate(value);
  if (!date) return fallback;
  const day = date.getDate();
  const month = MONTH_NAMES_SHORT[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

/**
 * Formats a duration in minutes into a concise label.
 *
 * @param {number|string} minutes
 * @returns {string}
 *
 * @example
 * formatDuration(45) // '45 min'
 * formatDuration(75) // '1h 15m'
 */
export function formatDuration(minutes) {
  const num = Number(minutes);
  if (!Number.isFinite(num) || num <= 0) return '0 min';
  const rounded = Math.round(num);
  if (rounded < 60) return `${rounded} min`;
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;
  return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
}

/**
 * Returns the Monday-based local week start date key (`YYYY-MM-DD`) for a given date.
 *
 * @param {Date|string|number} value
 * @returns {string}
 *
 * @example
 * getWeekStartKey('2026-12-22') // '2026-12-21' (Monday)
 */
export function getWeekStartKey(value) {
  const date = parseSafeDate(value);
  if (!date) return '';
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = start.getDay(); // 0=Sun, 1=Mon, ...
  const diff = day === 0 ? -6 : 1 - day;
  start.setDate(start.getDate() + diff);
  return toDateKey(start);
}

/**
 * Calculates whole-day difference between two session dates.
 *
 * @param {Date|string|number} dateA
 * @param {Date|string|number} dateB
 * @returns {number|null} Absolute days apart, or null if either date is invalid.
 */
export function getDaysBetween(dateA, dateB) {
  const a = parseSafeDate(dateA);
  const b = parseSafeDate(dateB);
  if (!a || !b) return null;
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.abs(Math.round((utcB - utcA) / (1000 * 60 * 60 * 24)));
}

/**
 * Sorts sessions by `sessionDate` (falling back to `createdAt`).
 * Sessions with invalid dates are safely placed at the end.
 *
 * @param {Array<Object>} sessions
 * @param {'asc'|'desc'} [direction='desc']
 * @returns {Array<Object>} New sorted array.
 *
 * @example
 * sortSessionsByDate([{ sessionDate: '2026-12-01' }, { sessionDate: '2026-12-10' }], 'desc')
 * // [{ sessionDate: '2026-12-10' }, { sessionDate: '2026-12-01' }]
 */
export function sortSessionsByDate(sessions, direction = 'desc') {
  const list = ensureArray(sessions);
  const multiplier = direction === 'asc' ? 1 : -1;

  return [...list].sort((a, b) => {
    const dateA = parseSafeDate(a.sessionDate) || parseSafeDate(a.createdAt);
    const dateB = parseSafeDate(b.sessionDate) || parseSafeDate(b.createdAt);

    if (!dateA && !dateB) return 0;
    if (!dateA) return 1;
    if (!dateB) return -1;

    const diff = dateA.getTime() - dateB.getTime();
    if (diff !== 0) return diff * multiplier;

    const createdA = parseSafeDate(a.createdAt);
    const createdB = parseSafeDate(b.createdAt);
    if (createdA && createdB) {
      return (createdA.getTime() - createdB.getTime()) * multiplier;
    }
    return 0;
  });
}

/**
 * Returns the total number of sessions.
 *
 * @param {Array<Object>} sessions
 * @returns {number}
 *
 * @example
 * getSessionCount([{ id: '1' }, { id: '2' }]) // 2
 */
export function getSessionCount(sessions) {
  return ensureArray(sessions).length;
}

/**
 * Calculates total practice duration in minutes, ignoring invalid or negative values.
 *
 * @param {Array<Object>} sessions
 * @returns {number}
 *
 * @example
 * calculatePracticeDuration([{ duration: 30 }, { duration: 45 }]) // 75
 */
export function calculatePracticeDuration(sessions) {
  return ensureArray(sessions).reduce((total, session) => {
    const value = Number(session.duration);
    if (!Number.isFinite(value) || value <= 0) return total;
    return total + value;
  }, 0);
}

/**
 * Groups sessions by Monday–Sunday week, ordered most recent week first.
 * Invalid dates are placed in an "Undated" group at the end.
 *
 * @param {Array<Object>} sessions
 * @returns {Array<{ key: string, label: string, weekStart: string, count: number, totalDuration: number, sessions: Array<Object> }>}
 *
 * @example
 * groupSessionsByWeek([{ id: '1', sessionDate: '2026-12-22', duration: 30 }])
 */
export function groupSessionsByWeek(sessions) {
  const sorted = sortSessionsByDate(sessions, 'desc');
  const map = new Map();

  for (const session of sorted) {
    const weekStart = getWeekStartKey(session.sessionDate || session.createdAt);
    const key = weekStart || 'undated';

    if (!map.has(key)) {
      let label = 'Undated Sessions';
      if (weekStart) {
        const startDate = parseSafeDate(weekStart);
        const endDate = new Date(
          startDate.getFullYear(),
          startDate.getMonth(),
          startDate.getDate() + 6
        );
        label = `${startDate.getDate()} ${MONTH_NAMES_SHORT[startDate.getMonth()]} – ${endDate.getDate()} ${MONTH_NAMES_SHORT[endDate.getMonth()]} ${endDate.getFullYear()}`;
      }

      map.set(key, {
        key,
        weekStart,
        label,
        count: 0,
        totalDuration: 0,
        sessions: [],
      });
    }

    const group = map.get(key);
    group.sessions.push(session);
    group.count += 1;
    const dur = Number(session.duration);
    if (Number.isFinite(dur) && dur > 0) {
      group.totalDuration += dur;
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (a.key === 'undated') return 1;
    if (b.key === 'undated') return -1;
    return b.key.localeCompare(a.key);
  });
}

/**
 * Groups sessions by calendar month, ordered most recent month first.
 *
 * @param {Array<Object>} sessions
 * @returns {Array<{ key: string, label: string, count: number, totalDuration: number, sessions: Array<Object> }>}
 */
export function groupSessionsByMonth(sessions) {
  const sorted = sortSessionsByDate(sessions, 'desc');
  const map = new Map();

  for (const session of sorted) {
    const date = parseSafeDate(session.sessionDate) || parseSafeDate(session.createdAt);
    const key = date
      ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      : 'undated';

    if (!map.has(key)) {
      const label = date
        ? `${MONTH_NAMES_LONG[date.getMonth()]} ${date.getFullYear()}`
        : 'Undated Sessions';
      map.set(key, {
        key,
        label,
        count: 0,
        totalDuration: 0,
        sessions: [],
      });
    }

    const group = map.get(key);
    group.sessions.push(session);
    group.count += 1;
    const dur = Number(session.duration);
    if (Number.isFinite(dur) && dur > 0) {
      group.totalDuration += dur;
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (a.key === 'undated') return 1;
    if (b.key === 'undated') return -1;
    return b.key.localeCompare(a.key);
  });
}

/**
 * Normalizes a skill name for case-insensitive grouping and comparison.
 *
 * @param {string} skillName
 * @returns {string}
 */
export function normalizeSkillKey(skillName) {
  if (typeof skillName !== 'string') return 'untitled skill';
  const trimmed = skillName.trim();
  return trimmed ? trimmed.toLowerCase() : 'untitled skill';
}

/**
 * Groups sessions by creative skill name (case-insensitive).
 *
 * @param {Array<Object>} sessions
 * @returns {Object<string, Array<Object>>} Map of display skill name to sorted sessions.
 *
 * @example
 * groupSessionsBySkill([{ skillName: 'Guitar', sessionDate: '2026-12-01' }])
 * // { Guitar: [{ skillName: 'Guitar', sessionDate: '2026-12-01' }] }
 */
export function groupSessionsBySkill(sessions) {
  const sorted = sortSessionsByDate(sessions, 'desc');
  const displayNames = new Map();
  const grouped = {};

  for (const session of sorted) {
    const raw = typeof session.skillName === 'string' ? session.skillName.trim() : '';
    const key = normalizeSkillKey(raw);
    if (!displayNames.has(key)) {
      displayNames.set(key, raw || 'Other');
      grouped[displayNames.get(key)] = [];
    }
    grouped[displayNames.get(key)].push(session);
  }

  return grouped;
}

/**
 * Returns summaries for each creative skill practiced.
 *
 * @param {Array<Object>} sessions
 * @returns {Array<{ skillName: string, key: string, count: number, totalDuration: number, latestDate: string, favoriteCount: number }>}
 */
export function getSkillSummaries(sessions) {
  const grouped = groupSessionsBySkill(sessions);
  return Object.entries(grouped)
    .map(([skillName, items]) => {
      const latest = getLatestSession(items);
      return {
        skillName,
        key: normalizeSkillKey(skillName),
        count: items.length,
        totalDuration: calculatePracticeDuration(items),
        latestDate: latest ? latest.sessionDate : '',
        favoriteCount: filterSessionsByFavorite(items).length,
      };
    })
    .sort((a, b) => b.count - a.count || a.skillName.localeCompare(b.skillName));
}

/**
 * Returns the most recent session by practice date.
 *
 * @param {Array<Object>} sessions
 * @returns {Object|null}
 *
 * @example
 * getLatestSession([{ id: '1', sessionDate: '2026-12-01' }, { id: '2', sessionDate: '2026-12-10' }])
 * // { id: '2', sessionDate: '2026-12-10' }
 */
export function getLatestSession(sessions) {
  const sorted = sortSessionsByDate(sessions, 'desc');
  return sorted.length > 0 ? sorted[0] : null;
}

/**
 * Returns the session immediately preceding either the latest session or a
 * specific reference session.
 *
 * @param {Array<Object>} sessions
 * @param {Object|string|null} [reference] Optional reference session or session id.
 * @returns {Object|null}
 *
 * @example
 * getPreviousSession([{ id: '1', sessionDate: '2026-12-01' }, { id: '2', sessionDate: '2026-12-10' }])
 * // { id: '1', sessionDate: '2026-12-01' }
 */
export function getPreviousSession(sessions, reference = null) {
  const sorted = sortSessionsByDate(sessions, 'desc');
  if (sorted.length < 2) return null;

  if (!reference) {
    return sorted[1];
  }

  const refId = typeof reference === 'string' ? reference : reference.id;
  if (refId) {
    const idx = sorted.findIndex((item) => item.id === refId);
    if (idx !== -1) {
      return idx + 1 < sorted.length ? sorted[idx + 1] : null;
    }
  }

  const refDate = parseSafeDate(typeof reference === 'object' ? reference.sessionDate : reference);
  if (!refDate) return null;

  return (
    sorted.find((item) => {
      const itemDate = parseSafeDate(item.sessionDate) || parseSafeDate(item.createdAt);
      return itemDate && itemDate.getTime() < refDate.getTime();
    }) || null
  );
}

/**
 * Checks if a skill name belongs to the core filter buckets.
 *
 * @param {string} skillName
 * @returns {'guitar'|'drawing'|'photography'|'other'}
 */
export function getSkillBucket(skillName) {
  const key = normalizeSkillKey(skillName);
  if (key === 'guitar') return 'guitar';
  if (key === 'drawing') return 'drawing';
  if (key === 'photography') return 'photography';
  return 'other';
}

/**
 * Filters sessions by skill name or special filter key (`All`, `All Sessions`,
 * `Other Skills`, `Favourites`).
 *
 * @param {Array<Object>} sessions
 * @param {string|null|undefined} skillFilter
 * @returns {Array<Object>}
 *
 * @example
 * filterSessionsBySkill([{ skillName: 'Guitar' }, { skillName: 'Drawing' }], 'Guitar')
 * // [{ skillName: 'Guitar' }]
 */
export function filterSessionsBySkill(sessions, skillFilter) {
  const list = ensureArray(sessions);
  if (!skillFilter || typeof skillFilter !== 'string') return list;

  const trimmed = skillFilter.trim().toLowerCase();
  if (!trimmed || trimmed === 'all' || trimmed === 'all sessions') return list;
  if (trimmed === 'favourites' || trimmed === 'favorites') {
    return filterSessionsByFavorite(list);
  }
  if (trimmed === 'other skills' || trimmed === 'other') {
    return list.filter((s) => getSkillBucket(s.skillName) === 'other');
  }

  return list.filter((s) => normalizeSkillKey(s.skillName) === trimmed);
}

/**
 * Returns only sessions marked as favourite.
 *
 * @param {Array<Object>} sessions
 * @returns {Array<Object>}
 *
 * @example
 * filterSessionsByFavorite([{ id: '1', isFavorite: true }, { id: '2', isFavorite: false }])
 * // [{ id: '1', isFavorite: true }]
 */
export function filterSessionsByFavorite(sessions) {
  return ensureArray(sessions).filter((s) => Boolean(s.isFavorite));
}

/**
 * Filters sessions by media type (`audio`, `video`, `photo`, `none`).
 *
 * @param {Array<Object>} sessions
 * @param {string|null|undefined} mediaType
 * @returns {Array<Object>}
 */
export function filterSessionsByMediaType(sessions, mediaType) {
  const list = ensureArray(sessions);
  if (!mediaType || mediaType === 'all') return list;
  const target = mediaType.toLowerCase();
  if (target === 'none') {
    return list.filter((s) => !s.mediaType || s.mediaType === 'none');
  }
  return list.filter((s) => (s.mediaType || 'none').toLowerCase() === target);
}

/**
 * Counts sessions recorded in the current Monday–Sunday week.
 *
 * @param {Array<Object>} sessions
 * @param {Date} [now=new Date()]
 * @returns {number}
 */
export function countSessionsThisWeek(sessions, now = new Date()) {
  const currentWeekKey = getWeekStartKey(now);
  if (!currentWeekKey) return 0;
  return ensureArray(sessions).filter(
    (s) => getWeekStartKey(s.sessionDate || s.createdAt) === currentWeekKey
  ).length;
}

/**
 * Computes filter chip counts for the Practice screen (Prompt 22).
 *
 * @param {Array<Object>} sessions
 * @param {Date} [now=new Date()]
 * @returns {{ total: number, guitar: number, drawing: number, photography: number, other: number, favorites: number, thisWeek: number }}
 */
export function getSkillFilterCounts(sessions, now = new Date()) {
  const list = ensureArray(sessions);
  let guitar = 0;
  let drawing = 0;
  let photography = 0;
  let other = 0;
  let favorites = 0;

  for (const session of list) {
    const bucket = getSkillBucket(session.skillName);
    if (bucket === 'guitar') guitar += 1;
    else if (bucket === 'drawing') drawing += 1;
    else if (bucket === 'photography') photography += 1;
    else other += 1;

    if (session.isFavorite) favorites += 1;
  }

  return {
    total: list.length,
    guitar,
    drawing,
    photography,
    other,
    favorites,
    thisWeek: countSessionsThisWeek(list, now),
  };
}

/**
 * Builds a fixed-length weekly activity bar series ending with the current week.
 *
 * @param {Array<Object>} sessions
 * @param {number} [numWeeks=6]
 * @param {Date} [now=new Date()]
 * @returns {Array<{ weekStart: string, label: string, count: number, totalDuration: number }>}
 */
export function getWeeklyActivitySeries(sessions, numWeeks = 6, now = new Date()) {
  const list = ensureArray(sessions);
  const currentMondayKey = getWeekStartKey(now);
  const currentMonday = parseSafeDate(currentMondayKey) || new Date();

  const buckets = [];
  const byKey = new Map();

  for (let i = numWeeks - 1; i >= 0; i -= 1) {
    const start = new Date(
      currentMonday.getFullYear(),
      currentMonday.getMonth(),
      currentMonday.getDate() - i * 7
    );
    const key = toDateKey(start);
    const bucket = {
      weekStart: key,
      label: `${start.getDate()} ${MONTH_NAMES_SHORT[start.getMonth()]}`,
      count: 0,
      totalDuration: 0,
    };
    buckets.push(bucket);
    byKey.set(key, bucket);
  }

  for (const session of list) {
    const wk = getWeekStartKey(session.sessionDate || session.createdAt);
    if (byKey.has(wk)) {
      const bucket = byKey.get(wk);
      bucket.count += 1;
      const dur = Number(session.duration);
      if (Number.isFinite(dur) && dur > 0) {
        bucket.totalDuration += dur;
      }
    }
  }

  return buckets;
}

/**
 * Organises Home screen sections using pure helper functions (Prompt 21).
 * Empty sections are automatically hidden.
 *
 * @param {Array<Object>} sessions
 * @returns {Array<{ key: string, title: string, count: number, data: Array<Object> }>}
 */
export function buildHomeSections(sessions) {
  const sorted = sortSessionsByDate(sessions, 'desc');
  if (sorted.length === 0) return [];

  const recent = sorted.slice(0, 3);
  const skills = getSkillSummaries(sorted);
  const favorites = filterSessionsByFavorite(sorted).slice(0, 3);
  const weekly = groupSessionsByWeek(sorted).slice(0, 3);

  const sections = [
    {
      key: 'recent',
      title: 'Recent Practice Sessions',
      count: sorted.length,
      data: recent.map((item) => ({ type: 'session', id: `recent-${item.id}`, session: item })),
    },
    {
      key: 'skills',
      title: 'My Creative Skills',
      count: skills.length,
      data: skills.map((skill) => ({ type: 'skill', id: `skill-${skill.key}`, skill })),
    },
    {
      key: 'favorites',
      title: 'Favourite Sessions',
      count: filterSessionsByFavorite(sorted).length,
      data: favorites.map((item) => ({ type: 'session', id: `fav-${item.id}`, session: item })),
    },
    {
      key: 'weekly',
      title: 'Weekly Practice Activity',
      count: weekly.length,
      data: weekly.map((week) => ({ type: 'week', id: `week-${week.key}`, week })),
    },
  ];

  return sections.filter((section) => section.data.length > 0);
}

/**
 * Returns skills that have at least 2 sessions (for side-by-side comparison).
 * Prevents comparing samples from different skills.
 *
 * @param {Array<Object>} sessions
 * @returns {Array<{ skillName: string, key: string, sessions: Array<Object> }>}
 */
export function getComparableSkills(sessions) {
  const grouped = groupSessionsBySkill(sessions);
  return Object.entries(grouped)
    .filter(([, items]) => items.length >= 2)
    .map(([skillName, items]) => ({
      skillName,
      key: normalizeSkillKey(skillName),
      sessions: sortSessionsByDate(items, 'asc'),
    }))
    .sort((a, b) => a.skillName.localeCompare(b.skillName));
}
