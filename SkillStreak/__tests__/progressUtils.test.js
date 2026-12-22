import {
  buildHomeSections,
  calculatePracticeDuration,
  countSessionsThisWeek,
  filterSessionsByFavorite,
  filterSessionsByMediaType,
  filterSessionsBySkill,
  formatDuration,
  formatSessionDate,
  getComparableSkills,
  getDaysBetween,
  getLatestSession,
  getPreviousSession,
  getSessionCount,
  getSkillFilterCounts,
  getWeekStartKey,
  getWeeklyActivitySeries,
  groupSessionsByMonth,
  groupSessionsBySkill,
  groupSessionsByWeek,
  parseSafeDate,
  sortSessionsByDate,
  toDateKey,
} from '../src/utils/progressUtils';
import {
  validateLoginForm,
  validateRegisterForm,
  validateSessionForm,
} from '../src/utils/validation';
import { isLargeMediaFile, isSupportedMediaType } from '../src/utils/mediaUtils';

const MOCK_NOW = new Date(2026, 11, 22, 10, 0, 0); // Tuesday, 22 Dec 2026 (local)

const MOCK_SESSIONS = [
  {
    id: 's1',
    userId: 'u1',
    skillName: 'Guitar',
    sessionTitle: 'Open chords warmup',
    sessionDate: '2026-12-03',
    duration: 25,
    mediaType: 'audio',
    isFavorite: false,
    createdAt: '2026-12-03T10:00:00.000Z',
  },
  {
    id: 's2',
    userId: 'u1',
    skillName: 'Drawing',
    sessionTitle: 'Sphere shading',
    sessionDate: '2026-12-08',
    duration: 40,
    mediaType: 'photo',
    isFavorite: true,
    createdAt: '2026-12-08T10:00:00.000Z',
  },
  {
    id: 's3',
    userId: 'u1',
    skillName: 'Photography',
    sessionTitle: 'Golden hour street walk',
    sessionDate: '2026-12-14',
    duration: 50,
    mediaType: 'photo',
    isFavorite: true,
    createdAt: '2026-12-14T10:00:00.000Z',
  },
  {
    id: 's4',
    userId: 'u1',
    skillName: 'guitar', // intentionally lowercase to test case-insensitive handling
    sessionTitle: 'Fingerstyle pattern',
    sessionDate: '2026-12-21',
    duration: 35,
    mediaType: 'video',
    isFavorite: false,
    createdAt: '2026-12-21T10:00:00.000Z',
  },
  {
    id: 's5',
    userId: 'u1',
    skillName: 'Singing',
    sessionTitle: 'Breath support scales',
    sessionDate: '2026-12-22',
    duration: 20,
    mediaType: 'audio',
    isFavorite: true,
    createdAt: '2026-12-22T10:00:00.000Z',
  },
];

describe('progressUtils — date safety & sorting', () => {
  test('parses YYYY-MM-DD in local calendar time without UTC shifting', () => {
    const parsed = parseSafeDate('2026-12-22');
    expect(parsed).not.toBeNull();
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(11);
    expect(parsed.getDate()).toBe(22);
    expect(toDateKey(parsed)).toBe('2026-12-22');
  });

  test('rejects invalid calendar dates gracefully', () => {
    expect(parseSafeDate('2026-02-30')).toBeNull();
    expect(parseSafeDate('not-a-date')).toBeNull();
    expect(parseSafeDate('')).toBeNull();
    expect(formatSessionDate('invalid-date')).toBe('Unknown date');
  });

  test('sorts sessions descending and ascending while placing invalid dates last', () => {
    const mixed = [
      { id: 'bad', sessionDate: 'invalid', createdAt: null },
      ...MOCK_SESSIONS,
    ];

    const desc = sortSessionsByDate(mixed, 'desc');
    expect(desc.map((s) => s.id)).toEqual(['s5', 's4', 's3', 's2', 's1', 'bad']);

    const asc = sortSessionsByDate(mixed, 'asc');
    expect(asc.map((s) => s.id)).toEqual(['s1', 's2', 's3', 's4', 's5', 'bad']);
  });

  test('computes whole days between two local calendar dates', () => {
    expect(getDaysBetween('2026-12-03', '2026-12-21')).toBe(18);
    expect(getDaysBetween('invalid', '2026-12-21')).toBeNull();
  });
});

describe('progressUtils — weekly & monthly grouping', () => {
  test('uses Monday as the start of the week', () => {
    expect(getWeekStartKey('2026-12-22')).toBe('2026-12-21'); // Tuesday -> Monday
    expect(getWeekStartKey('2026-12-20')).toBe('2026-12-14'); // Sunday -> prev Monday
  });

  test('groups sessions by week with counts and total durations', () => {
    const groups = groupSessionsByWeek(MOCK_SESSIONS);
    expect(groups).toHaveLength(4);

    // Most recent week: 2026-12-21 (s4 + s5)
    expect(groups[0].weekStart).toBe('2026-12-21');
    expect(groups[0].count).toBe(2);
    expect(groups[0].totalDuration).toBe(55);
    expect(groups[0].sessions.map((s) => s.id)).toEqual(['s5', 's4']);

    // Week of 2026-12-14 (s3)
    expect(groups[1].weekStart).toBe('2026-12-14');
    expect(groups[1].count).toBe(1);
    expect(groups[1].totalDuration).toBe(50);
  });

  test('groups sessions by month', () => {
    const groups = groupSessionsByMonth([
      ...MOCK_SESSIONS,
      { id: 'prev', skillName: 'Drawing', sessionDate: '2026-11-15', duration: 30 },
    ]);
    expect(groups).toHaveLength(2);
    expect(groups[0].key).toBe('2026-12');
    expect(groups[0].count).toBe(5);
    expect(groups[1].key).toBe('2026-11');
    expect(groups[1].count).toBe(1);
  });

  test('counts sessions in the current mocked week and builds weekly activity series', () => {
    expect(countSessionsThisWeek(MOCK_SESSIONS, MOCK_NOW)).toBe(2);
    const series = getWeeklyActivitySeries(MOCK_SESSIONS, 4, MOCK_NOW);
    expect(series).toHaveLength(4);
    expect(series[series.length - 1].weekStart).toBe('2026-12-21');
    expect(series[series.length - 1].count).toBe(2);
  });
});

describe('progressUtils — empty practice session lists', () => {
  test('handles empty or null session lists safely', () => {
    expect(sortSessionsByDate([])).toEqual([]);
    expect(groupSessionsByWeek([])).toEqual([]);
    expect(groupSessionsByMonth([])).toEqual([]);
    expect(groupSessionsBySkill([])).toEqual({});
    expect(filterSessionsBySkill([], 'Guitar')).toEqual([]);
    expect(filterSessionsByFavorite([])).toEqual([]);
    expect(getPreviousSession([])).toBeNull();
    expect(getLatestSession([])).toBeNull();
    expect(getSessionCount([])).toBe(0);
    expect(calculatePracticeDuration([])).toBe(0);
    expect(buildHomeSections([])).toEqual([]);
    expect(getComparableSkills([])).toEqual([]);
    expect(getLatestSession(null)).toBeNull();
  });
});

describe('progressUtils — filtering, grouping & counts', () => {
  test('filters by skill case-insensitively and supports Other Skills & clearing', () => {
    expect(filterSessionsBySkill(MOCK_SESSIONS, 'Guitar').map((s) => s.id)).toEqual(['s1', 's4']);
    expect(filterSessionsBySkill(MOCK_SESSIONS, 'Other Skills').map((s) => s.id)).toEqual(['s5']);
    expect(filterSessionsBySkill(MOCK_SESSIONS, 'All Sessions')).toHaveLength(5);
    expect(filterSessionsBySkill(MOCK_SESSIONS, '')).toHaveLength(5);
  });

  test('filters favourites and media types accurately', () => {
    expect(filterSessionsByFavorite(MOCK_SESSIONS).map((s) => s.id)).toEqual(['s2', 's3', 's5']);
    expect(filterSessionsByMediaType(MOCK_SESSIONS, 'photo').map((s) => s.id)).toEqual(['s2', 's3']);
    expect(filterSessionsByMediaType(MOCK_SESSIONS, 'audio').map((s) => s.id)).toEqual(['s1', 's5']);
    expect(filterSessionsByMediaType(MOCK_SESSIONS, 'all')).toHaveLength(5);
  });

  test('computes filter chip counts including thisWeek using mocked date', () => {
    const counts = getSkillFilterCounts(MOCK_SESSIONS, MOCK_NOW);
    expect(counts).toEqual({
      total: 5,
      guitar: 2,
      drawing: 1,
      photography: 1,
      other: 1,
      favorites: 3,
      thisWeek: 2,
    });
  });

  test('groups comparable skills only when >= 2 sessions share the same skill', () => {
    const comparable = getComparableSkills(MOCK_SESSIONS);
    expect(comparable).toHaveLength(1);
    expect(comparable[0].key).toBe('guitar');
    expect(comparable[0].sessions.map((s) => s.id)).toEqual(['s1', 's4']);
  });

  test('hides empty Home sections when there are no favourites', () => {
    const noFavs = MOCK_SESSIONS.map((s) => ({ ...s, isFavorite: false }));
    const sections = buildHomeSections(noFavs);
    expect(sections.find((s) => s.key === 'favorites')).toBeUndefined();
    expect(sections.map((s) => s.key)).toEqual(['recent', 'skills', 'weekly']);
  });
});

describe('progressUtils — duration & previous/latest selection', () => {
  test('calculates total practice duration ignoring invalid or negative values', () => {
    const data = [
      { duration: 30 },
      { duration: '15' },
      { duration: -10 },
      { duration: 'abc' },
      { duration: null },
    ];
    expect(calculatePracticeDuration(data)).toBe(45);
    expect(formatDuration(45)).toBe('45 min');
    expect(formatDuration(120)).toBe('2h');
    expect(formatDuration(95)).toBe('1h 35m');
  });

  test('selects latest and previous sessions accurately', () => {
    expect(getLatestSession(MOCK_SESSIONS).id).toBe('s5');
    expect(getPreviousSession(MOCK_SESSIONS).id).toBe('s4');
    expect(getPreviousSession(MOCK_SESSIONS, 's4').id).toBe('s3');
    expect(getPreviousSession(MOCK_SESSIONS, 's1')).toBeNull();
    expect(getPreviousSession([MOCK_SESSIONS[0]])).toBeNull();
  });
});

describe('validation & mediaUtils sanity checks', () => {
  test('validates login and register forms', () => {
    expect(validateLoginForm({ email: 'bad', password: '123' }).isValid).toBe(false);
    expect(validateLoginForm({ email: 'a@b.com', password: 'secret' }).isValid).toBe(true);

    expect(
      validateRegisterForm({
        name: '',
        email: 'a@b.com',
        password: 'password1',
        confirmPassword: 'password2',
      }).isValid
    ).toBe(false);

    expect(
      validateRegisterForm({
        name: 'Maya',
        email: 'maya@example.com',
        password: 'password1',
        confirmPassword: 'password1',
      }).isValid
    ).toBe(true);
  });

  test('validates session form fields and calendar dates', () => {
    expect(validateSessionForm({ skillName: '', sessionTitle: '' }).isValid).toBe(false);
    expect(
      validateSessionForm({
        skillName: 'Guitar',
        sessionTitle: 'Scale practice',
        duration: '25',
        sessionDate: '2026-12-22',
      }).isValid
    ).toBe(true);
    expect(
      validateSessionForm({
        skillName: 'Guitar',
        sessionTitle: 'Scale practice',
        duration: '-5',
        sessionDate: '2026-02-30',
      }).isValid
    ).toBe(false);
  });

  test('validates supported media types and large file warnings', () => {
    expect(isSupportedMediaType('photo', { fileName: 'sketch.PNG' })).toBe(true);
    expect(isSupportedMediaType('audio', { mimeType: 'audio/mpeg' })).toBe(true);
    expect(isSupportedMediaType('audio', { fileName: 'notes.pdf' })).toBe(false);
    expect(isLargeMediaFile(30 * 1024 * 1024)).toBe(true);
    expect(isLargeMediaFile(5 * 1024 * 1024)).toBe(false);
  });
});
