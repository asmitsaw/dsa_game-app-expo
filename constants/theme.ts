/**
 * Theme System - Gamified DSA Learning App
 * Based on design mockups with dark mode and vibrant gradients
 */

export const Colors = {
  // Primary
  background: '#0A0E27',
  backgroundSecondary: '#141938',
  backgroundCard: 'rgba(20, 25, 56, 0.6)',
  
  // Gradients
  gradientPurple: ['#6366F1', '#8B5CF6'],
  gradientBlue: ['#3B82F6', '#06B6D4'],
  gradientPink: ['#EC4899', '#8B5CF6'],
  gradientSuccess: ['#10B981', '#34D399'],
  gradientWarning: ['#F59E0B', '#FBBF24'],
  
  // Text
  text: '#FFFFFF',
  textSecondary: '#9CA3AF',
  textMuted: '#6B7280',
  
  // UI Elements
  primary: '#6366F1',
  secondary: '#8B5CF6',
  accent: '#3B82F6',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  
  // Borders & Overlays
  border: 'rgba(255, 255, 255, 0.1)',
  borderLight: 'rgba(255, 255, 255, 0.05)',
  overlay: 'rgba(0, 0, 0, 0.5)',
  
  // Difficulty levels
  easy: '#10B981',
  medium: '#F59E0B',
  hard: '#EF4444',
};

export const Typography = {
  // Font families
  fontRegular: 'System',
  fontMedium: 'System',
  fontBold: 'System',
  fontMono: 'monospace',
  
  // Sizes
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 32,
    '5xl': 40,
  },
  
  // Line heights
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
};

export const BorderRadius = {
  sm: 8,
  base: 12,
  md: 16,
  lg: 20,
  xl: 24,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  glow: {
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
};

export const Layout = {
  screenPadding: Spacing.base,
  cardPadding: Spacing.base,
  sectionSpacing: Spacing.xl,
};

// Animation timings
export const Animation = {
  fast: 150,
  normal: 300,
  slow: 500,
};

// Glass morphism effect
export const GlassMorphism = {
  backgroundColor: 'rgba(20, 25, 56, 0.4)',
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.1)',
  backdropFilter: 'blur(10px)',
};
