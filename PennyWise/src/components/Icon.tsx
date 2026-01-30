import React from 'react';
import { StyleSheet, View, Text } from 'react-native';

// Icon component using Lucide icon names
// Maps to common icon font characters

interface IconProps {
  name: string;
  size?: number;
  color?: string;
}

const iconMap: Record<string, string> = {
  // Navigation icons
  home: '\ue88a',
  'bar-chart-2': '\ue6df',
  'pie-chart': '\ue6c3',
  settings: '\ue8b8',
  'message-square': '\ue0b7',
  plus: '\ue145',
  'chevron-left': '\ue5cb',
  'chevron-right': '\ue5cc',

  // Status bar icons
  signal: '\ue1d8',
  wifi: '\ue63e',
  'battery-full': '\ue1a4',
  bell: '\ue7f4',

  // Actions
  send: '\ue163',
  'scan-line': '\uef6e',

  // Categories
  'shopping-bag': '\uf1cc',
  utensils: '\ue56c',
  car: '\ue531',
  wallet: '\ue850',
  briefcase: '\ue8f9',

  // Settings
  user: '\ue7fd',
  'log-out': '\ue9ba',
  shield: '\ue8e8',
  'help-circle': '\ue887',
  palette: '\ue40a',

  // Misc
  'trending-up': '\ue8e5',
  'trending-down': '\ue8e3',
  calendar: '\ue935',
  'file-text': '\ue873',
  'credit-card': '\ue870',
  check: '\ue876',
  x: '\ue5cd',
  edit: '\ue3c9',
  filter: '\uef4f',
};

export const Icon: React.FC<IconProps> = ({ name, size = 24, color = '#000' }) => {
  const iconChar = iconMap[name] || '\ue88a';

  return (
    <Text
      style={[
        styles.icon,
        {
          fontSize: size,
          color,
          lineHeight: size * 1.2,
        },
      ]}
    >
      {iconChar}
    </Text>
  );
};

// Simple SVG-like icons using View components
export const SimpleIcon: React.FC<IconProps & { type: 'send' | 'add' | 'scan' | 'chart' }> = ({
  type,
  size = 24,
  color = '#06B6D4',
}) => {
  switch (type) {
    case 'send':
      return (
        <View style={[styles.iconContainer, { width: size, height: size }]}>
          <View
            style={[
              styles.arrow,
              {
                borderRightColor: color,
                borderBottomColor: color,
                width: size * 0.5,
                height: size * 0.5,
              },
            ]}
          />
        </View>
      );
    case 'add':
      return (
        <View style={[styles.iconContainer, { width: size, height: size }]}>
          <View style={[styles.plusH, { backgroundColor: color, width: size * 0.6 }]} />
          <View style={[styles.plusV, { backgroundColor: color, height: size * 0.6 }]} />
        </View>
      );
    default:
      return <View style={{ width: size, height: size, backgroundColor: color, borderRadius: 4 }} />;
  }
};

const styles = StyleSheet.create({
  icon: {
    fontFamily: 'Material Icons',
    textAlign: 'center',
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrow: {
    borderRightWidth: 2,
    borderBottomWidth: 2,
    transform: [{ rotate: '-45deg' }],
  },
  plusH: {
    position: 'absolute',
    height: 2,
    borderRadius: 1,
  },
  plusV: {
    position: 'absolute',
    width: 2,
    borderRadius: 1,
  },
});
