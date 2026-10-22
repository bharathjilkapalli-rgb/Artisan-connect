import { Platform } from 'react-native';

export const COLORS = {
  primary: '#1A6B4F',
  primaryLight: '#2A8B6A',
  primaryDark: '#0E4D38',
  accent: '#E07A5F',
  accentLight: '#E8957E',
  accentDark: '#C4603F',
  background: '#F5F0EB',
  surface: '#FFFFFF',
  surfaceAlt: '#F7F3EE',
  text: '#1A1A1A',
  textSecondary: '#6B7280',
  textLight: '#9CA3AF',
  textWhite: '#FFFFFF',
  border: '#E8E3DC',
  borderLight: '#F0ECE6',
  success: '#2D9B5A',
  successLight: '#E8F5EC',
  warning: '#D4A03C',
  warningLight: '#FFF8E7',
  error: '#C44B4B',
  errorLight: '#FDE8E8',
  gold: '#C89B3C',
  goldLight: '#F5ECD7',
  shadow: 'rgba(0,0,0,0.08)',
  gradientStart: '#1A6B4F',
  gradientEnd: '#2D9B5A',
};

export const FONTS = {
  xs: 11,
  sm: 13,
  md: 15,
  base: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  title: 32,
  hero: 38,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  colored: {
    shadowColor: '#1A6B4F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
};
