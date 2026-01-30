import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme';

interface ProgressBarProps {
  progress: number;
  color?: string;
  gradientColors?: [string, string, ...string[]];
  height?: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  color,
  gradientColors,
  height = 6,
}) => {
  const { theme } = useTheme();
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <View style={[styles.container, { height, backgroundColor: theme.colors.divider }]}>
      {gradientColors ? (
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.progress, { width: `${clampedProgress * 100}%`, height }]}
        />
      ) : (
        <View
          style={[
            styles.progress,
            {
              width: `${clampedProgress * 100}%`,
              height,
              backgroundColor: color || theme.colors.tabActive,
            },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progress: {
    borderRadius: 4,
  },
});
