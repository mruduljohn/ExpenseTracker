import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Share,
  Linking,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useTheme, Colors } from '../theme';
import { Card } from '../components';
import { useApp } from '../context/AppContext';

interface SettingsItemProps {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  iconBgColor?: string;
  iconColor?: string;
}

const SettingsItem: React.FC<SettingsItemProps> = ({
  icon,
  title,
  subtitle,
  onPress,
  rightElement,
  iconBgColor,
  iconColor,
}) => {
  const { theme } = useTheme();

  return (
    <TouchableOpacity
      style={styles.settingsItem}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={styles.settingsItemLeft}>
        <View style={[styles.settingsIcon, { backgroundColor: iconBgColor || theme.colors.divider }]}>
          <Feather name={icon} size={18} color={iconColor || theme.colors.text} />
        </View>
        <View style={styles.settingsInfo}>
          <Text style={[styles.settingsTitle, { color: theme.colors.text }]}>{title}</Text>
          {subtitle && (
            <Text style={[styles.settingsSubtitle, { color: theme.colors.textSecondary }]}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      {rightElement || (
        <Feather name="chevron-right" size={18} color={theme.colors.textTertiary} />
      )}
    </TouchableOpacity>
  );
};

export const SettingsScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { theme, isDark, toggleTheme } = useTheme();
  const { user, settings, updateSettings, clearAllData, exportData } = useApp();
  const [isExporting, setIsExporting] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Logged Out', 'You have been logged out successfully.');
          }
        },
      ]
    );
  };

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      const data = await exportData();
      await Share.share({
        message: data,
        title: 'PennyWise Data Export',
      });
    } catch (error) {
      Alert.alert('Export Failed', 'Failed to export data. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your transactions, budgets, and settings. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllData();
              Alert.alert('Success', 'All data has been cleared.');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear data. Please try again.');
            }
          }
        },
      ]
    );
  };

  const handleRateApp = () => {
    const storeUrl = Platform.select({
      ios: 'https://apps.apple.com/app/pennywise',
      android: 'https://play.google.com/store/apps/details?id=com.pennywise',
      default: 'https://pennywise.app',
    });
    Linking.openURL(storeUrl).catch(() => {
      Alert.alert('Error', 'Could not open store link');
    });
  };

  const handleContactUs = () => {
    Linking.openURL('mailto:support@pennywise.app?subject=PennyWise%20Support').catch(() => {
      Alert.alert('Error', 'Could not open email client');
    });
  };

  const handlePrivacyPolicy = () => {
    Linking.openURL('https://pennywise.app/privacy').catch(() => {
      Alert.alert('Error', 'Could not open privacy policy');
    });
  };

  const handleHelpFAQ = () => {
    Linking.openURL('https://pennywise.app/help').catch(() => {
      Alert.alert('Error', 'Could not open help page');
    });
  };

  const toggleNotifications = async (value: boolean) => {
    await updateSettings({ notificationsEnabled: value });
  };

  const toggleSmsAutoScan = async (value: boolean) => {
    await updateSettings({ smsAutoScan: value });
  };

  const toggleAppLock = async (value: boolean) => {
    await updateSettings({ appLockEnabled: value });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Settings</Text>
        </View>

        {/* Profile Card */}
        <Card style={styles.profileCard}>
          <View style={styles.profileContent}>
            <LinearGradient
              colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
              style={styles.profileAvatar}
            >
              <Text style={styles.profileAvatarText}>{user.initials}</Text>
            </LinearGradient>
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: theme.colors.text }]}>
                {user.name}
              </Text>
              <Text style={[styles.profileEmail, { color: theme.colors.textSecondary }]}>
                {user.email}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.editBtn, { backgroundColor: `${Colors.primaryGradientStart}15` }]}
            onPress={() => Alert.alert('Edit Profile', 'Profile editing will be available in a future update.')}
          >
            <Text style={{ color: Colors.primaryGradientStart, fontWeight: '600' }}>Edit Profile</Text>
          </TouchableOpacity>
        </Card>

        {/* General Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
            GENERAL
          </Text>
          <Card style={styles.settingsCard}>
            <SettingsItem
              icon="moon"
              title="Dark Mode"
              subtitle={isDark ? 'On' : 'Off'}
              iconBgColor="#4F46E520"
              iconColor="#4F46E5"
              rightElement={
                <Switch
                  value={isDark}
                  onValueChange={toggleTheme}
                  trackColor={{ false: theme.colors.divider, true: Colors.primaryGradientStart }}
                  thumbColor={Colors.white}
                />
              }
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
            <SettingsItem
              icon="bell"
              title="Notifications"
              subtitle={settings.notificationsEnabled ? 'Enabled' : 'Disabled'}
              iconBgColor="#F59E0B20"
              iconColor="#F59E0B"
              rightElement={
                <Switch
                  value={settings.notificationsEnabled}
                  onValueChange={toggleNotifications}
                  trackColor={{ false: theme.colors.divider, true: Colors.primaryGradientStart }}
                  thumbColor={Colors.white}
                />
              }
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
            <SettingsItem
              icon="dollar-sign"
              title="Currency"
              subtitle={settings.currency === 'INR' ? 'INR (Rs)' : settings.currency}
              iconBgColor="#22C55E20"
              iconColor="#22C55E"
              onPress={() => Alert.alert('Currency', 'Currency selection will be available in a future update.')}
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
            <SettingsItem
              icon="globe"
              title="Language"
              subtitle={settings.language === 'en' ? 'English' : settings.language}
              iconBgColor="#06B6D420"
              iconColor="#06B6D4"
              onPress={() => Alert.alert('Language', 'Language selection will be available in a future update.')}
            />
          </Card>
        </View>

        {/* SMS Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
            SMS TRACKING
          </Text>
          <Card style={styles.settingsCard}>
            <SettingsItem
              icon="smartphone"
              title="Auto-scan SMS"
              subtitle={settings.smsAutoScan ? 'Enabled' : 'Disabled'}
              iconBgColor="#8B5CF620"
              iconColor="#8B5CF6"
              rightElement={
                <Switch
                  value={settings.smsAutoScan}
                  onValueChange={toggleSmsAutoScan}
                  trackColor={{ false: theme.colors.divider, true: Colors.primaryGradientStart }}
                  thumbColor={Colors.white}
                />
              }
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
            <SettingsItem
              icon="refresh-cw"
              title="Scan History"
              subtitle="Re-scan past SMS messages"
              iconBgColor="#EC489920"
              iconColor="#EC4899"
              onPress={() => Alert.alert(
                'Scan SMS',
                'This feature requires SMS permissions on Android. It will scan your SMS inbox for bank transaction messages.',
                [{ text: 'OK' }]
              )}
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
            <SettingsItem
              icon="credit-card"
              title="Bank Preferences"
              subtitle="Manage supported banks"
              iconBgColor="#10B98120"
              iconColor="#10B981"
              onPress={() => Alert.alert(
                'Supported Banks',
                'PennyWise automatically detects transactions from major Indian banks including SBI, HDFC, ICICI, Axis, and more.'
              )}
            />
          </Card>
        </View>

        {/* Security */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
            SECURITY
          </Text>
          <Card style={styles.settingsCard}>
            <SettingsItem
              icon="lock"
              title="App Lock"
              subtitle={settings.appLockEnabled ? 'Enabled' : 'Disabled'}
              iconBgColor="#EF444420"
              iconColor="#EF4444"
              rightElement={
                <Switch
                  value={settings.appLockEnabled}
                  onValueChange={toggleAppLock}
                  trackColor={{ false: theme.colors.divider, true: Colors.primaryGradientStart }}
                  thumbColor={Colors.white}
                />
              }
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
            <SettingsItem
              icon="download"
              title="Export Data"
              subtitle={isExporting ? 'Exporting...' : 'Download your data as JSON'}
              iconBgColor="#64748B20"
              iconColor="#64748B"
              onPress={handleExportData}
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
            <SettingsItem
              icon="trash-2"
              title="Clear Data"
              subtitle="Delete all transactions"
              iconBgColor="#EF444420"
              iconColor="#EF4444"
              onPress={handleClearData}
            />
          </Card>
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
            SUPPORT
          </Text>
          <Card style={styles.settingsCard}>
            <SettingsItem
              icon="help-circle"
              title="Help & FAQ"
              iconBgColor="#06B6D420"
              iconColor="#06B6D4"
              onPress={handleHelpFAQ}
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
            <SettingsItem
              icon="message-circle"
              title="Contact Us"
              iconBgColor="#22C55E20"
              iconColor="#22C55E"
              onPress={handleContactUs}
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
            <SettingsItem
              icon="star"
              title="Rate App"
              iconBgColor="#F59E0B20"
              iconColor="#F59E0B"
              onPress={handleRateApp}
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
            <SettingsItem
              icon="shield"
              title="Privacy Policy"
              iconBgColor="#8B5CF620"
              iconColor="#8B5CF6"
              onPress={handlePrivacyPolicy}
            />
          </Card>
        </View>

        {/* Logout */}
        <TouchableOpacity
          style={[styles.logoutBtn, { backgroundColor: `${theme.colors.expense}15` }]}
          onPress={handleLogout}
        >
          <Text style={[styles.logoutText, { color: theme.colors.expense }]}>
            Logout
          </Text>
        </TouchableOpacity>

        {/* App Version */}
        <Text style={[styles.version, { color: theme.colors.textTertiary }]}>
          PennyWise v1.0.0
        </Text>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  title: { fontSize: 28, fontWeight: '700' },
  profileCard: { marginHorizontal: 24, marginBottom: 24, padding: 20 },
  profileContent: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  profileAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  profileAvatarText: { color: Colors.white, fontSize: 22, fontWeight: '600' },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 20, fontWeight: '600', marginBottom: 4 },
  profileEmail: { fontSize: 14 },
  editBtn: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    paddingHorizontal: 24,
    marginBottom: 12,
  },
  settingsCard: { marginHorizontal: 24, padding: 4 },
  settingsItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  settingsItemLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  settingsIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  settingsInfo: { flex: 1 },
  settingsTitle: { fontSize: 15, fontWeight: '500', marginBottom: 2 },
  settingsSubtitle: { fontSize: 13 },
  divider: { height: 1, marginHorizontal: 12 },
  logoutBtn: {
    marginHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  logoutText: { fontSize: 16, fontWeight: '600' },
  version: {
    textAlign: 'center',
    fontSize: 12,
    marginBottom: 16,
  },
});
