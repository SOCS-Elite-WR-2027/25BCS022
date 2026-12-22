/**
 * SkillStreak Design Theme (Prompt 1)
 * Modern, creative, motivating palette with consistent spacing, radii,
 * typography, and cross-platform shadows.
 */

export const colors = {
  // Surfaces & Canvas
  background: '#F8F6F2',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  cardAlt: '#F1EDE6',
  inputBg: '#F6F4EF',

  // Brand & Creative Accents
  primary: '#5B4CF5',
  primaryLight: '#ECEAFF',
  primaryDark: '#4335C7',
  secondary: '#0EA5A4',
  secondaryLight: '#E6F7F7',
  accent: '#FF7A59',
  accentLight: '#FFF0EC',

  // Text Hierarchy
  text: '#1D1B2A',
  textSecondary: '#4A4660',
  mutedText: '#76718C',
  placeholder: '#9E99B0',

  // Borders & Dividers
  border: '#E5E0D8',
  divider: '#EDE9E2',

  // Semantic Status
  success: '#16A34A',
  successLight: '#E9F8EE',
  warning: '#EA580C',
  warningLight: '#FFF3E8',
  danger: '#DC2626',
  dangerLight: '#FDECEC',
  favorite: '#F59E0B',
  favoriteLight: '#FEF6E4',

  // Utility
  white: '#FFFFFF',
  black: '#111019',
  overlay: 'rgba(29, 27, 42, 0.5)',
};

export const skillColors = {
  guitar: { bg: '#FFF0EC', text: '#C84B2A', icon: 'musical-notes' },
  drawing: { bg: '#ECEAFF', text: '#4335C7', icon: 'color-palette' },
  photography: { bg: '#E6F7F7', text: '#0B7675', icon: 'camera' },
  singing: { bg: '#FDF2F8', text: '#BE185D', icon: 'mic' },
  dancing: { bg: '#FEF6E4', text: '#B45309', icon: 'body' },
  default: { bg: '#F1EDE6', text: '#4A4660', icon: 'sparkles' },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  full: 999,
};

export const fontSize = {
  xs: 12,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 26,
  hero: 34,
};

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
};

export const shadows = {
  card: {
    shadowColor: '#1D1B2A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  elevated: {
    shadowColor: '#1D1B2A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  fab: {
    shadowColor: '#5B4CF5',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32,
    shadowRadius: 12,
    elevation: 8,
  },
};

export const theme = {
  colors,
  skillColors,
  spacing,
  radius,
  fontSize,
  fontWeight,
  shadows,
};

export function getSkillColor(skillName) {
  if (!skillName || typeof skillName !== 'string') {
    return skillColors.default;
  }
  const key = skillName.trim().toLowerCase();
  if (key.includes('guitar')) return skillColors.guitar;
  if (key.includes('draw') || key.includes('sketch') || key.includes('paint')) return skillColors.drawing;
  if (key.includes('photo')) return skillColors.photography;
  if (key.includes('sing') || key.includes('vocal')) return skillColors.singing;
  if (key.includes('danc')) return skillColors.dancing;
  return skillColors.default;
}

export default theme;
