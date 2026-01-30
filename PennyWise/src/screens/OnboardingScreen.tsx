import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Animated,
  Easing,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, Colors } from '../theme';
import { Button } from '../components';
import { SMSService, TransactionService } from '../services';

interface OnboardingScreenProps {
  onComplete: () => void;
}

type OnboardingStep = 'welcome' | 'permission' | 'scanning' | 'complete';

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const { theme, isDark } = useTheme();
  const [step, setStep] = useState<OnboardingStep>('welcome');
  const [scanProgress, setScanProgress] = useState({ processed: 0, total: 0, parsed: 0 });
  const [importProgress, setImportProgress] = useState({ current: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);

  // Animation values
  const spinValue = new Animated.Value(0);
  const pulseValue = new Animated.Value(1);

  // Spinning animation for scanning
  useEffect(() => {
    if (step === 'scanning') {
      Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 2000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseValue, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseValue, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [step]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleRequestPermission = async () => {
    try {
      const granted = await SMSService.requestPermissions();
      if (granted) {
        setStep('scanning');
        startSMSScan();
      } else {
        setError('SMS permission is required to track your transactions automatically.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to request permissions');
    }
  };

  const startSMSScan = async () => {
    try {
      setError(null);

      // Scan all SMS
      const result = await SMSService.scanAllSMS((progress) => {
        setScanProgress(progress);
      });

      // Import transactions to database
      if (result.transactions.length > 0) {
        const importResult = await TransactionService.importFromParsedSMS(
          result.transactions,
          (current, total) => {
            setImportProgress({ current, total });
          }
        );

        console.log(`Imported ${importResult.imported} transactions, skipped ${importResult.skipped}`);
      }

      setStep('complete');
    } catch (err: any) {
      setError(err.message || 'Failed to scan SMS');
      setStep('complete'); // Continue anyway
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const renderWelcome = () => (
    <View style={styles.content}>
      <LinearGradient
        colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
        style={styles.logoContainer}
      >
        <Text style={styles.logoText}>₹</Text>
      </LinearGradient>

      <Text style={[styles.title, { color: theme.colors.text }]}>
        Welcome to PennyWise
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Your smart expense tracker that automatically reads your bank SMS and keeps track of every transaction.
      </Text>

      <View style={styles.features}>
        <FeatureItem icon="📱" title="Auto SMS Parsing" description="Reads bank messages automatically" theme={theme} />
        <FeatureItem icon="📊" title="Smart Analytics" description="Insights on your spending habits" theme={theme} />
        <FeatureItem icon="💰" title="Budget Tracking" description="Set and monitor your budgets" theme={theme} />
      </View>

      <View style={styles.actions}>
        <Button title="Get Started" onPress={() => setStep('permission')} fullWidth size="lg" />
      </View>
    </View>
  );

  const renderPermission = () => (
    <View style={styles.content}>
      <View style={[styles.iconContainer, { backgroundColor: `${Colors.primaryGradientStart}15` }]}>
        <Text style={styles.permissionIcon}>📱</Text>
      </View>

      <Text style={[styles.title, { color: theme.colors.text }]}>
        SMS Permission Required
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        PennyWise needs access to read your SMS to automatically detect and categorize your bank transactions.
      </Text>

      <View style={[styles.privacyCard, { backgroundColor: theme.colors.surface }]}>
        <Text style={styles.privacyIcon}>🔒</Text>
        <Text style={[styles.privacyTitle, { color: theme.colors.text }]}>Your Privacy Matters</Text>
        <Text style={[styles.privacyText, { color: theme.colors.textSecondary }]}>
          • All data stays on your device{'\n'}
          • We only read bank SMS{'\n'}
          • No data is uploaded to servers{'\n'}
          • You can delete data anytime
        </Text>
      </View>

      {error && (
        <Text style={[styles.errorText, { color: theme.colors.expense }]}>{error}</Text>
      )}

      <View style={styles.actions}>
        <Button title="Allow SMS Access" onPress={handleRequestPermission} fullWidth size="lg" />
        <Button title="Skip for Now" onPress={handleSkip} variant="ghost" fullWidth style={{ marginTop: 12 }} />
      </View>
    </View>
  );

  const renderScanning = () => (
    <View style={styles.content}>
      <Animated.View style={[styles.scanningIcon, { transform: [{ rotate: spin }, { scale: pulseValue }] }]}>
        <LinearGradient
          colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
          style={styles.scanningGradient}
        >
          <Text style={styles.scanningEmoji}>📲</Text>
        </LinearGradient>
      </Animated.View>

      <Text style={[styles.title, { color: theme.colors.text }]}>
        Scanning Your Messages
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Please wait while we analyze your bank SMS...
      </Text>

      <View style={[styles.progressCard, { backgroundColor: theme.colors.surface }]}>
        <View style={styles.progressRow}>
          <Text style={[styles.progressLabel, { color: theme.colors.textSecondary }]}>Messages Scanned</Text>
          <Text style={[styles.progressValue, { color: theme.colors.text }]}>
            {scanProgress.processed} / {scanProgress.total || '...'}
          </Text>
        </View>
        <View style={[styles.progressBar, { backgroundColor: theme.colors.divider }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${scanProgress.total > 0 ? (scanProgress.processed / scanProgress.total) * 100 : 0}%`,
                backgroundColor: Colors.primaryGradientStart,
              },
            ]}
          />
        </View>

        <View style={[styles.progressRow, { marginTop: 16 }]}>
          <Text style={[styles.progressLabel, { color: theme.colors.textSecondary }]}>Transactions Found</Text>
          <Text style={[styles.progressValue, { color: theme.colors.income }]}>
            {scanProgress.parsed}
          </Text>
        </View>

        {importProgress.total > 0 && (
          <View style={[styles.progressRow, { marginTop: 16 }]}>
            <Text style={[styles.progressLabel, { color: theme.colors.textSecondary }]}>Importing</Text>
            <Text style={[styles.progressValue, { color: theme.colors.text }]}>
              {importProgress.current} / {importProgress.total}
            </Text>
          </View>
        )}
      </View>
    </View>
  );

  const renderComplete = () => (
    <View style={styles.content}>
      <View style={[styles.successIcon, { backgroundColor: `${theme.colors.income}20` }]}>
        <Text style={styles.successEmoji}>✓</Text>
      </View>

      <Text style={[styles.title, { color: theme.colors.text }]}>
        All Set!
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        {scanProgress.parsed > 0
          ? `We found ${scanProgress.parsed} transactions from your SMS. Your expense history is ready!`
          : 'Your account is set up. Start adding transactions manually or wait for new SMS.'}
      </Text>

      {error && (
        <View style={[styles.warningCard, { backgroundColor: `${theme.colors.expense}10` }]}>
          <Text style={[styles.warningText, { color: theme.colors.expense }]}>
            ⚠️ {error}
          </Text>
        </View>
      )}

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.statValue, { color: Colors.primaryGradientStart }]}>
            {scanProgress.processed || 0}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>SMS Scanned</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.statValue, { color: theme.colors.income }]}>
            {scanProgress.parsed || 0}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Transactions</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Button title="Start Using PennyWise" onPress={onComplete} fullWidth size="lg" />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {step === 'welcome' && renderWelcome()}
      {step === 'permission' && renderPermission()}
      {step === 'scanning' && renderScanning()}
      {step === 'complete' && renderComplete()}
    </SafeAreaView>
  );
};

const FeatureItem: React.FC<{
  icon: string;
  title: string;
  description: string;
  theme: any;
}> = ({ icon, title, description, theme }) => (
  <View style={styles.featureItem}>
    <Text style={styles.featureIcon}>{icon}</Text>
    <View style={styles.featureText}>
      <Text style={[styles.featureTitle, { color: theme.colors.text }]}>{title}</Text>
      <Text style={[styles.featureDesc, { color: theme.colors.textSecondary }]}>{description}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  logoText: {
    color: Colors.white,
    fontSize: 48,
    fontWeight: '700',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
    paddingHorizontal: 16,
  },
  features: {
    width: '100%',
    gap: 16,
    marginBottom: 32,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  featureIcon: {
    fontSize: 32,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: 14,
  },
  actions: {
    width: '100%',
    paddingTop: 16,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  permissionIcon: {
    fontSize: 48,
  },
  privacyCard: {
    width: '100%',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  privacyIcon: {
    fontSize: 32,
    marginBottom: 12,
  },
  privacyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  privacyText: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  scanningIcon: {
    marginBottom: 32,
  },
  scanningGradient: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanningEmoji: {
    fontSize: 56,
  },
  progressCard: {
    width: '100%',
    padding: 20,
    borderRadius: 16,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 14,
  },
  progressValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginTop: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  successIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  successEmoji: {
    fontSize: 48,
    color: '#22C55E',
  },
  warningCard: {
    width: '100%',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  warningText: {
    fontSize: 14,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
  },
});
