import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, Colors } from '../theme';
import { Card } from '../components';
import { mockUser } from '../utils/mockData';

interface SettingsItemProps {
  icon: string;
  iconColor: string;
  title: string;
  onPress?: () => void;
}

export const SettingsScreen: React.FC = () => {
  const { theme, isDark } = useTheme();

  const SettingsItem: React.FC<SettingsItemProps> = ({ icon, iconColor, title, onPress }) => (
    <TouchableOpacity
      style={[styles.settingsItem, { borderBottomColor: theme.colors.divider }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.settingsIcon, { backgroundColor: `${iconColor}15` }]}>
        <Text style={[styles.settingsIconText, { color: iconColor }]}>{icon}</Text>
      </View>
      <Text style={[styles.settingsTitle, { color: theme.colors.text }]}>{title}</Text>
      <Text style={[styles.chevron, { color: theme.colors.textTertiary }]}>›</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Settings</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Section */}
        <View style={styles.profileSection}>
          <LinearGradient
            colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
            style={styles.profileAvatar}
          >
            <Text style={styles.profileInitials}>{mockUser.initials}</Text>
          </LinearGradient>
          <Text style={[styles.profileName, { color: theme.colors.text }]}>{mockUser.name}</Text>
          <Text style={[styles.profileEmail, { color: theme.colors.textSecondary }]}>
            {mockUser.email}
          </Text>
        </View>

        {/* Settings List */}
        <Card style={styles.settingsCard}>
          <SettingsItem
            icon="👤"
            iconColor={Colors.primaryGradientStart}
            title="Account"
          />
          <SettingsItem
            icon="🔔"
            iconColor="#F59E0B"
            title="Notifications"
          />
          <SettingsItem
            icon="🎨"
            iconColor="#8B5CF6"
            title="Appearance"
          />
          <SettingsItem
            icon="🔒"
            iconColor="#22C55E"
            title="Privacy & Security"
          />
          <SettingsItem
            icon="❓"
            iconColor="#64748B"
            title="Help & Support"
          />
        </Card>

        {/* Logout Button */}
        <TouchableOpacity
          style={[styles.logoutBtn, { backgroundColor: `${theme.colors.expense}10` }]}
          activeOpacity={0.7}
        >
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={[styles.logoutText, { color: theme.colors.expense }]}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 12,
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  profileAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  profileInitials: {
    color: Colors.white,
    fontSize: 36,
    fontWeight: '700',
  },
  profileName: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
  },
  settingsCard: {
    padding: 0,
    overflow: 'hidden',
    marginBottom: 24,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    gap: 14,
  },
  settingsIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsIconText: {
    fontSize: 18,
  },
  settingsTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  chevron: {
    fontSize: 24,
    fontWeight: '300',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
  },
  logoutIcon: {
    fontSize: 18,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
