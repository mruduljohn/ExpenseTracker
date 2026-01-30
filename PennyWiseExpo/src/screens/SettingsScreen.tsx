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
  Modal,
  TextInput,
  Platform,
  PermissionsAndroid,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useTheme, Colors } from '../theme';
import { Card } from '../components';
import { useApp } from '../context/AppContext';

// Global bank list with regions
const GLOBAL_BANKS = {
  'North America': [
    { name: 'Bank of America', country: 'USA' },
    { name: 'JPMorgan Chase', country: 'USA' },
    { name: 'Wells Fargo', country: 'USA' },
    { name: 'Citibank', country: 'USA' },
    { name: 'Capital One', country: 'USA' },
    { name: 'US Bank', country: 'USA' },
    { name: 'PNC Bank', country: 'USA' },
    { name: 'TD Bank', country: 'USA/Canada' },
    { name: 'Royal Bank of Canada', country: 'Canada' },
    { name: 'Scotiabank', country: 'Canada' },
    { name: 'BMO', country: 'Canada' },
    { name: 'CIBC', country: 'Canada' },
  ],
  'Europe': [
    { name: 'HSBC', country: 'UK' },
    { name: 'Barclays', country: 'UK' },
    { name: 'Lloyds Bank', country: 'UK' },
    { name: 'NatWest', country: 'UK' },
    { name: 'Deutsche Bank', country: 'Germany' },
    { name: 'Commerzbank', country: 'Germany' },
    { name: 'BNP Paribas', country: 'France' },
    { name: 'Credit Agricole', country: 'France' },
    { name: 'Societe Generale', country: 'France' },
    { name: 'ING Bank', country: 'Netherlands' },
    { name: 'Santander', country: 'Spain' },
    { name: 'UBS', country: 'Switzerland' },
    { name: 'Credit Suisse', country: 'Switzerland' },
    { name: 'UniCredit', country: 'Italy' },
    { name: 'Rabobank', country: 'Netherlands' },
    { name: 'Nordea', country: 'Nordic' },
  ],
  'Asia Pacific': [
    { name: 'State Bank of India', country: 'India' },
    { name: 'HDFC Bank', country: 'India' },
    { name: 'ICICI Bank', country: 'India' },
    { name: 'Axis Bank', country: 'India' },
    { name: 'Kotak Mahindra Bank', country: 'India' },
    { name: 'Punjab National Bank', country: 'India' },
    { name: 'Bank of Baroda', country: 'India' },
    { name: 'Yes Bank', country: 'India' },
    { name: 'IndusInd Bank', country: 'India' },
    { name: 'Canara Bank', country: 'India' },
    { name: 'ICBC', country: 'China' },
    { name: 'China Construction Bank', country: 'China' },
    { name: 'Bank of China', country: 'China' },
    { name: 'Agricultural Bank of China', country: 'China' },
    { name: 'Mitsubishi UFJ', country: 'Japan' },
    { name: 'Sumitomo Mitsui', country: 'Japan' },
    { name: 'Mizuho Bank', country: 'Japan' },
    { name: 'DBS Bank', country: 'Singapore' },
    { name: 'OCBC Bank', country: 'Singapore' },
    { name: 'UOB', country: 'Singapore' },
    { name: 'Commonwealth Bank', country: 'Australia' },
    { name: 'Westpac', country: 'Australia' },
    { name: 'ANZ Bank', country: 'Australia/NZ' },
    { name: 'NAB', country: 'Australia' },
    { name: 'Maybank', country: 'Malaysia' },
    { name: 'Bangkok Bank', country: 'Thailand' },
    { name: 'Kasikornbank', country: 'Thailand' },
  ],
  'Middle East & Africa': [
    { name: 'Emirates NBD', country: 'UAE' },
    { name: 'First Abu Dhabi Bank', country: 'UAE' },
    { name: 'Saudi National Bank', country: 'Saudi Arabia' },
    { name: 'Al Rajhi Bank', country: 'Saudi Arabia' },
    { name: 'Qatar National Bank', country: 'Qatar' },
    { name: 'Standard Bank', country: 'South Africa' },
    { name: 'First National Bank', country: 'South Africa' },
    { name: 'Absa Bank', country: 'South Africa' },
    { name: 'National Bank of Egypt', country: 'Egypt' },
    { name: 'Zenith Bank', country: 'Nigeria' },
    { name: 'Access Bank', country: 'Nigeria' },
  ],
  'Latin America': [
    { name: 'Itau Unibanco', country: 'Brazil' },
    { name: 'Banco do Brasil', country: 'Brazil' },
    { name: 'Bradesco', country: 'Brazil' },
    { name: 'Santander Brasil', country: 'Brazil' },
    { name: 'BBVA Mexico', country: 'Mexico' },
    { name: 'Banorte', country: 'Mexico' },
    { name: 'Banco de Chile', country: 'Chile' },
    { name: 'Banco de la Nacion', country: 'Argentina' },
    { name: 'Banco de Bogota', country: 'Colombia' },
  ],
};

// FAQ content
const FAQ_ITEMS = [
  {
    question: 'How does Laabhikku track my expenses?',
    answer: 'Laabhikku automatically reads your bank transaction SMS messages and extracts the transaction details like amount, merchant name, and date. You can also manually add transactions.',
  },
  {
    question: 'Is my data secure?',
    answer: 'Yes! All your data is stored locally on your device. We do not send your financial data to any external servers. Your privacy is our top priority.',
  },
  {
    question: 'Which banks are supported?',
    answer: 'Laabhikku supports transaction SMS from major banks worldwide. The app uses intelligent pattern matching to detect transactions from virtually any bank that sends SMS notifications.',
  },
  {
    question: 'How do I set a monthly budget?',
    answer: 'Go to Analytics tab and tap the target icon in the top right corner. You can set your total monthly budget and category-specific limits.',
  },
  {
    question: 'Can I export my data?',
    answer: 'Yes! Go to Settings > Security > Export Data to download all your transactions as a JSON file that you can save or share.',
  },
  {
    question: 'How do I categorize transactions?',
    answer: 'Laabhikku automatically categorizes transactions based on merchant names. You can also tap on any transaction to change its category manually.',
  },
  {
    question: 'What is the Safe to Spend feature?',
    answer: 'Safe to Spend shows you how much you can spend each day while staying within your monthly budget. It calculates based on your remaining budget and days left in the month.',
  },
  {
    question: 'How do refund tracking work?',
    answer: 'When you receive a refund, you can link it to the original expense. Tap on the refund transaction and use "Link as Refund" to connect them.',
  },
];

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

// Generic Info Modal Component
const InfoModal: React.FC<{
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}> = ({ visible, onClose, title, children }) => {
  const { theme } = useTheme();

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={[styles.modalContainer, { backgroundColor: theme.colors.background }]}>
        <View style={styles.modalHeader}>
          <Text style={[styles.modalTitle, { color: theme.colors.text }]}>{title}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Feather name="x" size={24} color={theme.colors.text} />
          </TouchableOpacity>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} style={styles.modalContent}>
          {children}
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

export const SettingsScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { theme, isDark, toggleTheme } = useTheme();
  const { user, settings, updateSettings, updateUser, clearAllData, exportData } = useApp();
  const [isExporting, setIsExporting] = useState(false);

  // Modal states
  const [helpModalVisible, setHelpModalVisible] = useState(false);
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [privacyModalVisible, setPrivacyModalVisible] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [bankModalVisible, setBankModalVisible] = useState(false);
  const [developerModalVisible, setDeveloperModalVisible] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Profile edit state
  const [editName, setEditName] = useState(user.name);
  const [editEmail, setEditEmail] = useState(user.email);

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
        title: 'Laabhikku Data Export',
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
    Alert.alert(
      'Rate Laabhikku',
      'Thank you for using Laabhikku! We would love to hear your feedback. Rating will be available once the app is published on the app stores.',
      [{ text: 'OK' }]
    );
  };

  const toggleNotifications = async (value: boolean) => {
    await updateSettings({ notificationsEnabled: value });
  };

  const toggleSmsAutoScan = async (value: boolean) => {
    if (value && Platform.OS === 'android') {
      // Request SMS permission on Android
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_SMS,
          {
            title: 'SMS Permission',
            message: 'Laabhikku needs access to your SMS messages to automatically detect bank transactions.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'Allow',
          }
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          await updateSettings({ smsAutoScan: value });
          Alert.alert('Success', 'SMS scanning enabled. New transactions will be detected automatically.');
        } else {
          Alert.alert('Permission Denied', 'SMS permission is required for auto-scanning transactions.');
        }
      } catch (err) {
        console.error(err);
        await updateSettings({ smsAutoScan: value });
      }
    } else {
      await updateSettings({ smsAutoScan: value });
    }
  };

  const toggleAppLock = async (value: boolean) => {
    await updateSettings({ appLockEnabled: value });
  };

  const handleScanHistory = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_SMS,
          {
            title: 'SMS Permission Required',
            message: 'Laabhikku needs access to your SMS messages to scan for bank transactions.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'Allow',
          }
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert(
            'Scanning SMS...',
            'This feature will scan your SMS inbox for bank transaction messages. This may take a moment.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Start Scan',
                onPress: () => {
                  // In a real implementation, this would trigger SMS scanning
                  Alert.alert('Note', 'Full SMS scanning requires native Android integration. The app is currently using sample data for demonstration.');
                }
              },
            ]
          );
        } else {
          Alert.alert('Permission Denied', 'SMS permission is required to scan transaction messages.');
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      Alert.alert(
        'iOS Limitation',
        'Direct SMS access is not available on iOS due to platform restrictions. Please manually add your transactions or use the app on an Android device for automatic SMS scanning.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }
    const initials = editName.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    await updateUser({
      ...user,
      name: editName.trim(),
      email: editEmail.trim(),
      initials,
    });
    setProfileModalVisible(false);
    Alert.alert('Success', 'Profile updated successfully!');
  };

  const openProfileModal = () => {
    setEditName(user.name);
    setEditEmail(user.email);
    setProfileModalVisible(true);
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
            onPress={openProfileModal}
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
              onPress={handleScanHistory}
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
            <SettingsItem
              icon="credit-card"
              title="Bank Preferences"
              subtitle="View supported banks"
              iconBgColor="#10B98120"
              iconColor="#10B981"
              onPress={() => setBankModalVisible(true)}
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
              onPress={() => setHelpModalVisible(true)}
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
            <SettingsItem
              icon="message-circle"
              title="Contact Us"
              iconBgColor="#22C55E20"
              iconColor="#22C55E"
              onPress={() => setContactModalVisible(true)}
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
              onPress={() => setPrivacyModalVisible(true)}
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
            <SettingsItem
              icon="code"
              title="Developer"
              iconBgColor="#EC489920"
              iconColor="#EC4899"
              onPress={() => setDeveloperModalVisible(true)}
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
          Laabhikku v1.0.0
        </Text>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Help & FAQ Modal */}
      <InfoModal
        visible={helpModalVisible}
        onClose={() => setHelpModalVisible(false)}
        title="Help & FAQ"
      >
        <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
          Find answers to common questions about Laabhikku.
        </Text>

        {FAQ_ITEMS.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.faqItem, { backgroundColor: theme.colors.surface }]}
            onPress={() => setExpandedFaq(expandedFaq === index ? null : index)}
          >
            <View style={styles.faqHeader}>
              <Text style={[styles.faqQuestion, { color: theme.colors.text }]}>
                {item.question}
              </Text>
              <Feather
                name={expandedFaq === index ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={theme.colors.textSecondary}
              />
            </View>
            {expandedFaq === index && (
              <Text style={[styles.faqAnswer, { color: theme.colors.textSecondary }]}>
                {item.answer}
              </Text>
            )}
          </TouchableOpacity>
        ))}

        <View style={[styles.helpFooter, { backgroundColor: theme.colors.surface }]}>
          <Feather name="mail" size={24} color={Colors.primaryGradientStart} />
          <Text style={[styles.helpFooterText, { color: theme.colors.text }]}>
            Still have questions?{'\n'}
            <Text style={{ color: Colors.primaryGradientStart }}>Contact our support team</Text>
          </Text>
        </View>
      </InfoModal>

      {/* Contact Us Modal */}
      <InfoModal
        visible={contactModalVisible}
        onClose={() => setContactModalVisible(false)}
        title="Contact Us"
      >
        <View style={[styles.contactCard, { backgroundColor: theme.colors.surface }]}>
          <View style={[styles.contactIcon, { backgroundColor: '#22C55E20' }]}>
            <Feather name="mail" size={24} color="#22C55E" />
          </View>
          <Text style={[styles.contactTitle, { color: theme.colors.text }]}>Chat Support</Text>
          <Text style={[styles.contactValue, { color: Colors.primaryGradientStart }]}>
            linkedin.com/in/mruduljohnmathews
          </Text>
          <Text style={[styles.contactHint, { color: theme.colors.textSecondary }]}>
            We typically respond within 24 hours
          </Text>
        </View>

        <View style={[styles.contactCard, { backgroundColor: theme.colors.surface }]}>
          <View style={[styles.contactIcon, { backgroundColor: '#06B6D420' }]}>
            <Feather name="message-circle" size={24} color="#06B6D4" />
          </View>
          <Text style={[styles.contactTitle, { color: theme.colors.text }]}>Feedback</Text>
          <Text style={[styles.contactDesc, { color: theme.colors.textSecondary }]}>
            We love hearing from our users! Share your suggestions, report bugs, or tell us what features you'd like to see.
          </Text>
        </View>

        <View style={[styles.contactCard, { backgroundColor: theme.colors.surface }]}>
          <View style={[styles.contactIcon, { backgroundColor: '#F59E0B20' }]}>
            <Feather name="alert-circle" size={24} color="#F59E0B" />
          </View>
          <Text style={[styles.contactTitle, { color: theme.colors.text }]}>Report an Issue</Text>
          <Text style={[styles.contactDesc, { color: theme.colors.textSecondary }]}>
            If you encounter any problems with the app, please let us know with details about what happened and your device information.
          </Text>
        </View>

        <View style={styles.socialLinks}>
          <Text style={[styles.socialTitle, { color: theme.colors.text }]}>Follow Us</Text>
          <View style={styles.socialIcons}>
            <TouchableOpacity style={[styles.socialBtn, { backgroundColor: theme.colors.surface }]}>
              <Feather name="twitter" size={22} color="#1DA1F2" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.socialBtn, { backgroundColor: theme.colors.surface }]}>
              <Feather name="instagram" size={22} color="#E4405F" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.socialBtn, { backgroundColor: theme.colors.surface }]}>
              <Feather name="linkedin" size={22} color="#0A66C2" />
            </TouchableOpacity>
          </View>
        </View>
      </InfoModal>

      {/* Privacy Policy Modal */}
      <InfoModal
        visible={privacyModalVisible}
        onClose={() => setPrivacyModalVisible(false)}
        title="Privacy Policy"
      >
        <Text style={[styles.privacyDate, { color: theme.colors.textSecondary }]}>
          Last updated: January 2025
        </Text>

        <View style={[styles.privacySection, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.privacySectionTitle, { color: theme.colors.text }]}>
            Data Collection
          </Text>
          <Text style={[styles.privacyText, { color: theme.colors.textSecondary }]}>
            Laabhikku collects and processes your financial transaction data from SMS messages solely to provide expense tracking functionality. All data is stored locally on your device.
          </Text>
        </View>

        <View style={[styles.privacySection, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.privacySectionTitle, { color: theme.colors.text }]}>
            Data Storage
          </Text>
          <Text style={[styles.privacyText, { color: theme.colors.textSecondary }]}>
            All your financial data, including transactions, budgets, and personal settings, is stored exclusively on your device using secure local storage. We do not transmit your data to external servers.
          </Text>
        </View>

        <View style={[styles.privacySection, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.privacySectionTitle, { color: theme.colors.text }]}>
            SMS Access
          </Text>
          <Text style={[styles.privacyText, { color: theme.colors.textSecondary }]}>
            On Android devices, we request SMS read permission to automatically detect bank transaction messages. This access is used only to extract transaction information and is never shared with third parties.
          </Text>
        </View>

        <View style={[styles.privacySection, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.privacySectionTitle, { color: theme.colors.text }]}>
            Third-Party Services
          </Text>
          <Text style={[styles.privacyText, { color: theme.colors.textSecondary }]}>
            Laabhikku does not use any third-party analytics or advertising services. Your data remains completely private and is never sold or shared.
          </Text>
        </View>

        <View style={[styles.privacySection, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.privacySectionTitle, { color: theme.colors.text }]}>
            Data Deletion
          </Text>
          <Text style={[styles.privacyText, { color: theme.colors.textSecondary }]}>
            You can delete all your data at any time through Settings {'->'} Security {'->'} Clear Data. Uninstalling the app will also remove all stored data.
          </Text>
        </View>

        <View style={[styles.privacySection, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.privacySectionTitle, { color: theme.colors.text }]}>
            Your Rights
          </Text>
          <Text style={[styles.privacyText, { color: theme.colors.textSecondary }]}>
            You have full control over your data. You can export your data at any time, modify any information, or completely delete all data from the app.
          </Text>
        </View>

        <View style={[styles.privacySection, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.privacySectionTitle, { color: theme.colors.text }]}>
            Contact
          </Text>
          <Text style={[styles.privacyText, { color: theme.colors.textSecondary }]}>
            If you have any questions about this Privacy Policy, please contact me at linkedin.com/in/mruduljohnmathews
          </Text>
        </View>
      </InfoModal>

      {/* Profile Edit Modal */}
      <InfoModal
        visible={profileModalVisible}
        onClose={() => setProfileModalVisible(false)}
        title="Edit Profile"
      >
        <View style={styles.profileEditContainer}>
          <LinearGradient
            colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
            style={styles.profileEditAvatar}
          >
            <Text style={styles.profileEditAvatarText}>
              {editName.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'}
            </Text>
          </LinearGradient>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: theme.colors.textSecondary }]}>Name</Text>
            <TextInput
              style={[styles.textInput, { backgroundColor: theme.colors.surface, color: theme.colors.text }]}
              value={editName}
              onChangeText={setEditName}
              placeholder="Enter your name"
              placeholderTextColor={theme.colors.textTertiary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: theme.colors.textSecondary }]}>Email</Text>
            <TextInput
              style={[styles.textInput, { backgroundColor: theme.colors.surface, color: theme.colors.text }]}
              value={editEmail}
              onChangeText={setEditEmail}
              placeholder="Enter your email"
              placeholderTextColor={theme.colors.textTertiary}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <TouchableOpacity onPress={handleSaveProfile} style={styles.saveProfileBtn}>
            <LinearGradient
              colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
              style={styles.saveProfileGradient}
            >
              <Text style={styles.saveProfileText}>Save Changes</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </InfoModal>

      {/* Bank Preferences Modal */}
      <InfoModal
        visible={bankModalVisible}
        onClose={() => setBankModalVisible(false)}
        title="Supported Banks"
      >
        <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
          Laabhikku automatically detects transactions from banks worldwide. Here are some of the supported banks:
        </Text>

        {Object.entries(GLOBAL_BANKS).map(([region, banks]) => (
          <View key={region} style={styles.bankRegion}>
            <Text style={[styles.regionTitle, { color: theme.colors.text }]}>{region}</Text>
            <View style={[styles.bankList, { backgroundColor: theme.colors.surface }]}>
              {banks.map((bank, index) => (
                <View key={index} style={styles.bankItem}>
                  <View style={[styles.bankIcon, { backgroundColor: `${Colors.primaryGradientStart}15` }]}>
                    <Feather name="credit-card" size={14} color={Colors.primaryGradientStart} />
                  </View>
                  <View style={styles.bankInfo}>
                    <Text style={[styles.bankName, { color: theme.colors.text }]}>{bank.name}</Text>
                    <Text style={[styles.bankCountry, { color: theme.colors.textTertiary }]}>{bank.country}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ))}

        <View style={[styles.bankNote, { backgroundColor: theme.colors.surface }]}>
          <Feather name="info" size={20} color={Colors.primaryGradientStart} />
          <Text style={[styles.bankNoteText, { color: theme.colors.textSecondary }]}>
            Don't see your bank? Laabhikku uses intelligent pattern matching and can detect transactions from most banks that send SMS notifications.
          </Text>
        </View>
      </InfoModal>

      {/* Developer Modal */}
      <InfoModal
        visible={developerModalVisible}
        onClose={() => setDeveloperModalVisible(false)}
        title="Developer"
      >
        <View style={styles.developerContainer}>
          <LinearGradient
            colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
            style={styles.developerAvatar}
          >
            <Text style={styles.developerAvatarText}>MJ</Text>
          </LinearGradient>

          <Text style={[styles.madeWithLove, { color: theme.colors.text }]}>
            Made with <Text style={{ color: '#EF4444' }}>❤️</Text> by MJ
          </Text>

          <Text style={[styles.developerDesc, { color: theme.colors.textSecondary }]}>
            Thank you for using Laabhikku! This app was built to help people manage their finances better.
          </Text>

          <View style={styles.socialLinksContainer}>
            <TouchableOpacity
              style={[styles.developerSocialBtn, { backgroundColor: theme.colors.surface }]}
              onPress={() => Linking.openURL('https://github.com/mruduljohn')}
            >
              <Feather name="github" size={28} color={theme.colors.text} />
              <Text style={[styles.developerSocialLabel, { color: theme.colors.text }]}>GitHub</Text>
              <Text style={[styles.developerSocialHandle, { color: theme.colors.textSecondary }]}>@mruduljohn</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.developerSocialBtn, { backgroundColor: theme.colors.surface }]}
              onPress={() => Linking.openURL('https://linkedin.com/in/mruduljohnmathews')}
            >
              <Feather name="linkedin" size={28} color="#0A66C2" />
              <Text style={[styles.developerSocialLabel, { color: theme.colors.text }]}>LinkedIn</Text>
              <Text style={[styles.developerSocialHandle, { color: theme.colors.textSecondary }]}>mruduljohnmathews</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.developerFooter, { backgroundColor: theme.colors.surface }]}>
            <Feather name="heart" size={20} color={Colors.primaryGradientStart} />
            <Text style={[styles.developerFooterText, { color: theme.colors.textSecondary }]}>
              If you find this app useful, consider giving it a star on GitHub!
            </Text>
          </View>
        </View>
      </InfoModal>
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
  // Modal styles
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: { fontSize: 20, fontWeight: '700' },
  closeBtn: { padding: 4 },
  modalContent: { flex: 1, paddingHorizontal: 24, paddingTop: 16 },
  infoText: { fontSize: 15, lineHeight: 22, marginBottom: 20 },
  // FAQ styles
  faqItem: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: { fontSize: 15, fontWeight: '600', flex: 1, marginRight: 10 },
  faqAnswer: { fontSize: 14, lineHeight: 22, marginTop: 12 },
  helpFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginTop: 10,
    gap: 12,
  },
  helpFooterText: { fontSize: 14, lineHeight: 20 },
  // Contact styles
  contactCard: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
  },
  contactIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  contactTitle: { fontSize: 17, fontWeight: '600', marginBottom: 8 },
  contactValue: { fontSize: 16, fontWeight: '500', marginBottom: 4 },
  contactHint: { fontSize: 13 },
  contactDesc: { fontSize: 14, lineHeight: 22, textAlign: 'center' },
  socialLinks: { marginTop: 20, alignItems: 'center' },
  socialTitle: { fontSize: 16, fontWeight: '600', marginBottom: 16 },
  socialIcons: { flexDirection: 'row', gap: 16 },
  socialBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Privacy styles
  privacyDate: { fontSize: 13, marginBottom: 20 },
  privacySection: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  privacySectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  privacyText: { fontSize: 14, lineHeight: 22 },
  // Profile edit styles
  profileEditContainer: { alignItems: 'center', paddingTop: 20 },
  profileEditAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  profileEditAvatarText: { color: Colors.white, fontSize: 36, fontWeight: '600' },
  inputGroup: { width: '100%', marginBottom: 20 },
  inputLabel: { fontSize: 14, fontWeight: '500', marginBottom: 8 },
  textInput: {
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  saveProfileBtn: { width: '100%', marginTop: 10 },
  saveProfileGradient: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveProfileText: { color: Colors.white, fontSize: 16, fontWeight: '600' },
  // Bank styles
  bankRegion: { marginBottom: 20 },
  regionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 10 },
  bankList: { borderRadius: 12, padding: 12 },
  bankItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  bankIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  bankInfo: { flex: 1 },
  bankName: { fontSize: 14, fontWeight: '500' },
  bankCountry: { fontSize: 12 },
  bankNote: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    gap: 12,
    marginTop: 10,
  },
  bankNoteText: { flex: 1, fontSize: 14, lineHeight: 20 },
  // Developer styles
  developerContainer: { alignItems: 'center', paddingTop: 30 },
  developerAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  developerAvatarText: { color: Colors.white, fontSize: 36, fontWeight: '700' },
  madeWithLove: { fontSize: 24, fontWeight: '700', marginBottom: 12 },
  developerDesc: { fontSize: 15, lineHeight: 22, textAlign: 'center', marginBottom: 30, paddingHorizontal: 20 },
  socialLinksContainer: { width: '100%', gap: 12 },
  developerSocialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 14,
  },
  developerSocialLabel: { fontSize: 16, fontWeight: '600', flex: 1 },
  developerSocialHandle: { fontSize: 13 },
  developerFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginTop: 30,
    gap: 12,
  },
  developerFooterText: { flex: 1, fontSize: 14, lineHeight: 20 },
});
