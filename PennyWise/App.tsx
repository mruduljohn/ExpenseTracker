/**
 * PennyWise - Smart Expense Tracker
 * A beautiful React Native app for tracking expenses and income
 * Automatically reads bank SMS and tracks transactions
 */

import React from 'react';
import { StatusBar, View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, useTheme, Colors } from './src/theme';
import { AppProvider, useApp } from './src/context';
import { TabNavigator } from './src/navigation';
import { OnboardingScreen } from './src/screens';

const AppContent: React.FC = () => {
  const { isDark, theme } = useTheme();
  const { isLoading, isOnboardingComplete, completeOnboarding } = useApp();

  // Show loading screen while initializing
  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <StatusBar
          barStyle={isDark ? 'light-content' : 'dark-content'}
          backgroundColor="transparent"
          translucent
        />
        <ActivityIndicator size="large" color={Colors.primaryGradientStart} />
      </View>
    );
  }

  // Show onboarding if not completed
  if (!isOnboardingComplete) {
    return (
      <>
        <StatusBar
          barStyle={isDark ? 'light-content' : 'dark-content'}
          backgroundColor="transparent"
          translucent
        />
        <OnboardingScreen onComplete={completeOnboarding} />
      </>
    );
  }

  // Show main app
  return (
    <>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor="transparent"
        translucent
      />
      <NavigationContainer>
        <TabNavigator />
      </NavigationContainer>
    </>
  );
};

const App: React.FC = () => {
  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppProvider>
            <AppContent />
          </AppProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default App;
