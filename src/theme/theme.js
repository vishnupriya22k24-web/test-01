/**
 * LittleCoders Centralized Theme System
 * Playful, colourful pastel theme for children aged 8-14.
 */

export const colors = {
  // Background colours
  background: '#F7F5FF',
  backgroundSecondary: '#EEF9FF',
  backgroundWarm: '#FFF8EE',
  surface: '#FFFFFF',

  // Primary and secondary colours
  primary: '#7C5CFF',       // Playful purple
  primaryLight: '#B4A2FF',
  primaryDark: '#5A3FD6',
  secondary: '#2EC4B6',     // Bright turquoise
  secondaryLight: '#8CE5DC',
  secondaryDark: '#1D9A8E',

  // Accent palette (purple, blue, yellow, turquoise, orange)
  blue: '#4EA8DE',
  blueLight: '#A8D8F5',
  yellow: '#FFD166',
  yellowLight: '#FFF0C2',
  orange: '#FF9F43',
  orangeLight: '#FFD2A6',

  // Card colours
  card: '#FFFFFF',
  cardPurple: '#F2EEFF',
  cardBlue: '#EAF6FF',
  cardYellow: '#FFF9E6',
  cardTurquoise: '#E8FAF8',
  cardOrange: '#FFF2E5',

  // Text colours
  text: '#23203A',
  textSecondary: '#4F4A6E',
  textMuted: '#8680A6',
  textOnPrimary: '#FFFFFF',
  textOnYellow: '#3A2E00',

  // Status colours
  success: '#2ECC71',       // Success green
  successLight: '#D8F8E5',
  warning: '#FF9F43',       // Warning orange
  warningLight: '#FFE9D2',
  error: '#FF5C77',         // Error red
  errorLight: '#FFE0E6',

  // Programming block colours
  blockMotion: '#4EA8DE',   // Blue - movement blocks
  blockLooks: '#7C5CFF',    // Purple - appearance/animation blocks
  blockControl: '#FF9F43',  // Orange - loops & conditionals
  blockEvents: '#FFD166',   // Yellow - triggers & events
  blockLogic: '#2EC4B6',    // Turquoise - operators & logic
  blockSound: '#FF6B9D',    // Pink - sound & music blocks

  // Borders & dividers
  border: '#E4DFF5',
  borderFocus: '#7C5CFF',
  overlay: 'rgba(35, 32, 58, 0.35)',
};

export const gradients = {
  primary: ['#7C5CFF', '#4EA8DE'],
  playful: ['#7C5CFF', '#2EC4B6'],
  warm: ['#FF9F43', '#FFD166'],
  sky: ['#EAF6FF', '#F7F5FF', '#FFF9E6'],
  turquoise: ['#2EC4B6', '#4EA8DE'],
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
};

export const fontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  hero: 38,
};

export const fontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
};

export const shadows = {
  sm: {
    shadowColor: '#5A3FD6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  md: {
    shadowColor: '#5A3FD6',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  lg: {
    shadowColor: '#5A3FD6',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 8,
  },
};

export const theme = {
  colors,
  gradients,
  spacing,
  borderRadius,
  fontSizes,
  fontWeights,
  shadows,
};

export default theme;
