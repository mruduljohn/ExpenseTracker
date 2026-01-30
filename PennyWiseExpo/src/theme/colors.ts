export const Colors = {
  // Primary brand gradient
  primaryGradientStart: '#06B6D4', // Cyan
  primaryGradientEnd: '#0EA5E9', // Sky blue

  // Light theme
  light: {
    background: '#F8FAFC',
    surface: '#FFFFFF',
    text: '#0F172A',
    textSecondary: '#64748B',
    textTertiary: '#94A3B8',
    border: '#E2E8F0',
    divider: '#F1F5F9',

    // Status colors
    expense: '#EF4444',
    income: '#22C55E',

    // Category colors
    shopping: '#06B6D4',
    foodDining: '#F59E0B',
    transport: '#64748B',
    salary: '#22C55E',
    entertainment: '#8B5CF6',
    bills: '#EC4899',

    // Tab bar
    tabActive: '#0EA5E9',
    tabInactive: '#94A3B8',

    // Card shadows
    shadowColor: '#000000',
    shadowOpacity: 0.06,
  },

  // Dark theme
  dark: {
    background: '#0F172A',
    surface: '#1E293B',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    textTertiary: '#64748B',
    border: '#334155',
    divider: '#1E293B',

    // Status colors
    expense: '#F87171',
    income: '#4ADE80',

    // Category colors
    shopping: '#22D3EE',
    foodDining: '#FBBF24',
    transport: '#94A3B8',
    salary: '#4ADE80',
    entertainment: '#A78BFA',
    bills: '#F472B6',

    // Tab bar
    tabActive: '#22D3EE',
    tabInactive: '#64748B',

    // Card shadows
    shadowColor: '#000000',
    shadowOpacity: 0.3,
  },

  // Common colors
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

export type ThemeColors = typeof Colors.light;
