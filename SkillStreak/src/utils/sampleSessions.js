/**
 * Pure demonstration dataset (Prompt 10).
 *
 * IMPORTANT: These six records are CLEARLY MARKED DEMONSTRATION DATA ONLY.
 * They are NEVER inserted into an actual user's practice journal or persisted
 * as real user records. They can only be viewed in the read-only Demo Preview.
 */

export const DEMO_USER_ID = 'demo-sample-user';

export const DEMO_NOTICE =
  'Demonstration data only. These six sample sessions are provided to illustrate SkillStreak and are not saved to your personal practice journal.';

export const sampleSessions = [
  {
    id: 'demo-session-1',
    userId: DEMO_USER_ID,
    skillName: 'Guitar',
    sessionTitle: '[DEMO] Open Chord Transitions (G–C–D)',
    sessionDate: '2026-12-03',
    duration: 25,
    mediaType: 'audio',
    mediaUri: null,
    mediaFileName: 'demo-open-chords-week1.m4a',
    notes: 'Practised switching between G, C, and D at 70 BPM. C chord ring is clearer than last time.',
    selfReview: {
      improved: 'Cleaner transition from G to D without pausing.',
      difficult: 'Fingers muted the high E string when landing on C.',
      happyWith: 'Kept a steady strumming pulse for four straight bars.',
      nextTime: 'Slow down the G-to-C shift to 60 BPM and arch fingers more.',
    },
    createdAt: '2026-12-03T18:10:00.000Z',
    updatedAt: '2026-12-03T18:40:00.000Z',
    isFavorite: false,
    isDemo: true,
  },
  {
    id: 'demo-session-2',
    userId: DEMO_USER_ID,
    skillName: 'Drawing',
    sessionTitle: '[DEMO] Sphere Shading Value Study',
    sessionDate: '2026-12-07',
    duration: 40,
    mediaType: 'photo',
    mediaUri: null,
    mediaFileName: 'demo-sphere-study.jpg',
    notes: 'Sketched three spheres using 2B and 4B pencils to practise core shadow and reflected light.',
    selfReview: {
      improved: 'Cast shadow edges look softer as they move away from the base.',
      difficult: 'Mid-tone transition felt patchy near the terminator line.',
      happyWith: 'Highlight stayed crisp and paper texture looks even.',
      nextTime: 'Try hatching lightly in two directions before blending.',
    },
    createdAt: '2026-12-07T16:00:00.000Z',
    updatedAt: '2026-12-07T16:45:00.000Z',
    isFavorite: true,
    isDemo: true,
  },
  {
    id: 'demo-session-3',
    userId: DEMO_USER_ID,
    skillName: 'Photography',
    sessionTitle: '[DEMO] Golden Hour Leading Lines',
    sessionDate: '2026-12-10',
    duration: 50,
    mediaType: 'photo',
    mediaUri: null,
    mediaFileName: 'demo-golden-hour-walk.jpg',
    notes: 'Shot park footpath frames at f/5.6 focusing on warm backlight and strong diagonal lines.',
    selfReview: {
      improved: 'Composition guided the eye naturally to the subject.',
      difficult: 'Highlights on the sky clipped slightly on two frames.',
      happyWith: 'Natural warm tone needed almost no editing.',
      nextTime: 'Use slight underexposure compensation (-0.7 EV) when shooting into sunlight.',
    },
    createdAt: '2026-12-10T17:15:00.000Z',
    updatedAt: '2026-12-10T18:10:00.000Z',
    isFavorite: true,
    isDemo: true,
  },
  {
    id: 'demo-session-4',
    userId: DEMO_USER_ID,
    skillName: 'Guitar',
    sessionTitle: '[DEMO] Fingerstyle Travis Picking Pattern',
    sessionDate: '2026-12-14',
    duration: 35,
    mediaType: 'video',
    mediaUri: null,
    mediaFileName: 'demo-travis-picking.mp4',
    notes: 'Recorded a short close-up video to inspect right-hand thumb independence on alternating bass notes.',
    selfReview: {
      improved: 'Thumb kept a much steadier alternating bass line.',
      difficult: 'Syncopated melody note on the B string drifted ahead of the beat.',
      happyWith: 'Posture and wrist angle looked relaxed on video.',
      nextTime: 'Loop bars 1–2 with a metronome click on beats 2 and 4.',
    },
    createdAt: '2026-12-14T19:00:00.000Z',
    updatedAt: '2026-12-14T19:40:00.000Z',
    isFavorite: false,
    isDemo: true,
  },
  {
    id: 'demo-session-5',
    userId: DEMO_USER_ID,
    skillName: 'Drawing',
    sessionTitle: '[DEMO] 2-Point Perspective Street Corner',
    sessionDate: '2026-12-17',
    duration: 45,
    mediaType: 'photo',
    mediaUri: null,
    mediaFileName: 'demo-street-perspective.png',
    notes: 'Blocked out storefront windows and awning angles toward two vanishing points on the horizon.',
    selfReview: {
      improved: 'Vertical lines stayed much straighter than previous architectural sketches.',
      difficult: 'Spacing receding windows evenly took several erasures.',
      happyWith: 'Strong sense of depth across the foreground corner.',
      nextTime: 'Use diagonal midpoint construction to place repeating windows.',
    },
    createdAt: '2026-12-17T15:30:00.000Z',
    updatedAt: '2026-12-17T16:20:00.000Z',
    isFavorite: false,
    isDemo: true,
  },
  {
    id: 'demo-session-6',
    userId: DEMO_USER_ID,
    skillName: 'Photography',
    sessionTitle: '[DEMO] Low-Light Window Portrait',
    sessionDate: '2026-12-20',
    duration: 30,
    mediaType: 'photo',
    mediaUri: null,
    mediaFileName: 'demo-window-portrait.jpg',
    notes: 'Experimented with side lighting from a cloudy north-facing window at ISO 800, 1/125s.',
    selfReview: {
      improved: 'Catchlight in the eyes was crisp and shadows felt balanced.',
      difficult: 'Focus missed slightly when aperture was wide open at f/1.8.',
      happyWith: 'Moody natural contrast without needing artificial fill light.',
      nextTime: 'Stop down slightly to f/2.4 for a touch more depth of field.',
    },
    createdAt: '2026-12-20T11:00:00.000Z',
    updatedAt: '2026-12-20T11:35:00.000Z',
    isFavorite: true,
    isDemo: true,
  },
];

export default sampleSessions;
