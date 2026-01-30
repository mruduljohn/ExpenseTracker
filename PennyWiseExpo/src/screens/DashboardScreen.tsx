import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Animated, {
  FadeInDown,
  FadeInRight,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useTheme, Colors } from '../theme';
import { Card } from '../components';
import { useApp } from '../context/AppContext';
import { formatAmount } from '../utils/mockData';

const getCategoryIcon = (icon: string): keyof typeof Feather.glyphMap => {
  const iconMap: Record<string, keyof typeof Feather.glyphMap> = {
    'shopping-bag': 'shopping-bag',
    'utensils': 'coffee',
    'car': 'truck',
    'briefcase': 'briefcase',
    'film': 'film',
    'file-text': 'file-text',
    'heart': 'heart',
    'book': 'book',
    'plane': 'send',
    'shopping-cart': 'shopping-cart',
    'user': 'user',
    'trending-up': 'trending-up',
    'shield': 'shield',
    'credit-card': 'credit-card',
    'repeat': 'repeat',
    'dollar-sign': 'dollar-sign',
    'send': 'send',
    'laptop': 'monitor',
    'building': 'home',
    'percent': 'percent',
    'bar-chart': 'bar-chart-2',
    'gift': 'gift',
    'wallet': 'credit-card',
  };
  return iconMap[icon] || 'folder';
};

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

interface QuickActionProps {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  onPress?: () => void;
  delay: number;
}

const QuickAction: React.FC<QuickActionProps> = ({ icon, label, onPress, delay }) => {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.9, { damping: 15, stiffness: 200 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  return (
    <Animated.View entering={FadeInUp.delay(delay).duration(400)}>
      <TouchableOpacity
        style={styles.quickAction}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <Animated.View style={[styles.quickActionIcon, { backgroundColor: theme.colors.surface }, animatedStyle]}>
          <Feather name={icon} size={20} color={Colors.primaryGradientStart} />
        </Animated.View>
        <Text style={[styles.quickActionLabel, { color: theme.colors.textSecondary }]}>{label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

// Notification Modal Component
const NotificationModal: React.FC<{
  visible: boolean;
  onClose: () => void;
  transactions: any[];
  balance: any;
}> = ({ visible, onClose, transactions, balance }) => {
  const { theme } = useTheme();

  // Generate smart notifications based on actual data
  const getNotifications = () => {
    const notifications = [];
    const today = new Date();
    const thisMonth = today.getMonth();
    const thisYear = today.getFullYear();

    // Get this month's transactions
    const monthTransactions = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
    });

    const monthExpenses = monthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    // Recent large expense notification
    const recentLargeExpense = transactions
      .filter(t => t.type === 'expense' && t.amount > 5000)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

    if (recentLargeExpense) {
      const daysDiff = Math.floor((today.getTime() - new Date(recentLargeExpense.date).getTime()) / (1000 * 60 * 60 * 24));
      if (daysDiff <= 7) {
        notifications.push({
          id: '1',
          type: 'alert',
          title: 'Large Expense Detected',
          message: `Rs ${recentLargeExpense.amount.toLocaleString('en-IN')} spent on ${recentLargeExpense.title}`,
          time: daysDiff === 0 ? 'Today' : daysDiff === 1 ? 'Yesterday' : `${daysDiff} days ago`,
          icon: 'alert-circle',
          color: '#EF4444',
        });
      }
    }

    // Budget alert
    if (monthExpenses > 40000) {
      notifications.push({
        id: '2',
        type: 'warning',
        title: 'Budget Alert',
        message: `You've spent Rs ${monthExpenses.toLocaleString('en-IN')} this month. Consider reducing expenses.`,
        time: 'This month',
        icon: 'trending-up',
        color: '#F59E0B',
      });
    }

    // Savings tip
    if (balance.totalIncome > balance.totalExpense) {
      const savings = balance.totalIncome - balance.totalExpense;
      notifications.push({
        id: '3',
        type: 'success',
        title: 'Great Savings!',
        message: `You've saved Rs ${savings.toLocaleString('en-IN')} so far. Keep it up!`,
        time: 'Summary',
        icon: 'check-circle',
        color: '#22C55E',
      });
    }

    // Transaction count notification
    const todayTransactions = transactions.filter(t => {
      const d = new Date(t.date);
      return d.toDateString() === today.toDateString();
    });

    if (todayTransactions.length > 0) {
      notifications.push({
        id: '4',
        type: 'info',
        title: `${todayTransactions.length} Transaction${todayTransactions.length > 1 ? 's' : ''} Today`,
        message: `You've made ${todayTransactions.length} transaction${todayTransactions.length > 1 ? 's' : ''} today.`,
        time: 'Today',
        icon: 'activity',
        color: '#06B6D4',
      });
    }

    // Welcome notification if no other notifications
    if (notifications.length === 0) {
      notifications.push({
        id: '5',
        type: 'info',
        title: 'Welcome to Laabhikku',
        message: 'Start tracking your expenses by adding transactions or enabling SMS scanning.',
        time: 'Now',
        icon: 'bell',
        color: Colors.primaryGradientStart,
      });
    }

    return notifications;
  };

  const notifications = getNotifications();

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={[styles.notificationModal, { backgroundColor: theme.colors.background }]}>
        <View style={styles.notificationHeader}>
          <Text style={[styles.notificationTitle, { color: theme.colors.text }]}>Notifications</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Feather name="x" size={24} color={theme.colors.text} />
          </TouchableOpacity>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} style={styles.notificationList}>
          {notifications.map((notification) => (
            <View
              key={notification.id}
              style={[styles.notificationItem, { backgroundColor: theme.colors.surface }]}
            >
              <View style={[styles.notificationIcon, { backgroundColor: `${notification.color}20` }]}>
                <Feather name={notification.icon as any} size={20} color={notification.color} />
              </View>
              <View style={styles.notificationContent}>
                <Text style={[styles.notificationItemTitle, { color: theme.colors.text }]}>
                  {notification.title}
                </Text>
                <Text style={[styles.notificationMessage, { color: theme.colors.textSecondary }]}>
                  {notification.message}
                </Text>
                <Text style={[styles.notificationTime, { color: theme.colors.textTertiary }]}>
                  {notification.time}
                </Text>
              </View>
            </View>
          ))}
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

export const DashboardScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const { transactions, balance, user, isLoading } = useApp();
  const [notificationModalVisible, setNotificationModalVisible] = useState(false);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const formatDate = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return `Today, ${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
    if (diffDays === 1) return `Yesterday`;
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.header}>
          <View style={styles.headerLeft}>
            <LinearGradient colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]} style={styles.avatar}>
              <Text style={styles.avatarText}>{user.initials}</Text>
            </LinearGradient>
            <View style={styles.greetingContainer}>
              <Text style={[styles.greetingSmall, { color: theme.colors.textSecondary }]}>{getGreeting()}</Text>
              <Text style={[styles.userName, { color: theme.colors.text }]}>{user.name}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.notificationBtn, { backgroundColor: theme.colors.surface }]}
            onPress={() => setNotificationModalVisible(true)}
          >
            <Feather name="bell" size={20} color={theme.colors.text} />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </Animated.View>

        {/* Balance Card */}
        <Animated.View entering={FadeInDown.delay(200).duration(500)}>
          <LinearGradient
            colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.balanceCard}
          >
            <View style={styles.balanceDecoCircle1} />
            <View style={styles.balanceDecoCircle2} />
            <Text style={styles.balanceLabel}>Total Balance</Text>
            <Text style={styles.balanceAmount}>{formatAmount(balance.totalBalance)}</Text>
            <View style={styles.balanceRow}>
              <View style={styles.balanceItem}>
                <View style={styles.balanceItemIcon}>
                  <Feather name="arrow-down-left" size={14} color={Colors.white} />
                </View>
                <View>
                  <Text style={styles.balanceItemLabel}>Expense</Text>
                  <Text style={styles.balanceItemValue}>{formatAmount(balance.totalExpense)}</Text>
                </View>
              </View>
              <View style={styles.balanceItem}>
                <View style={[styles.balanceItemIcon, styles.incomeIcon]}>
                  <Feather name="arrow-up-right" size={14} color={Colors.white} />
                </View>
                <View>
                  <Text style={styles.balanceItemLabel}>Income</Text>
                  <Text style={styles.balanceItemValue}>{formatAmount(balance.totalIncome)}</Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <QuickAction icon="send" label="Send" delay={300} />
          <QuickAction icon="plus" label="Add" onPress={() => navigation?.navigate('Add')} delay={350} />
          <QuickAction icon="smartphone" label="Scan" onPress={() => navigation?.navigate('Transactions')} delay={400} />
          <QuickAction icon="pie-chart" label="Analytics" onPress={() => navigation?.navigate('Analytics')} delay={450} />
        </View>

        {/* Recent Transactions */}
        <Animated.View entering={FadeInDown.delay(500).duration(400)} style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Recent Transactions</Text>
          <TouchableOpacity onPress={() => navigation?.navigate('Transactions')}>
            <Text style={[styles.seeAll, { color: Colors.primaryGradientStart }]}>See All</Text>
          </TouchableOpacity>
        </Animated.View>

        <Animated.View entering={FadeInRight.delay(550).duration(400)}>
          <Card style={styles.transactionsCard}>
            {transactions.slice(0, 5).map((t, i) => (
              <React.Fragment key={t.id}>
                <TouchableOpacity
                  style={styles.transactionItem}
                  activeOpacity={0.7}
                  onPress={() => navigation?.navigate('Transactions')}
                >
                  <View style={styles.transactionLeft}>
                    <View style={[styles.categoryIconContainer, { backgroundColor: `${t.categoryColor}20` }]}>
                      <Feather name={getCategoryIcon(t.categoryIcon)} size={20} color={t.categoryColor} />
                    </View>
                    <View style={styles.transactionInfo}>
                      <Text style={[styles.transactionTitle, { color: theme.colors.text }]} numberOfLines={1}>{t.title}</Text>
                      <Text style={[styles.transactionDesc, { color: theme.colors.textSecondary }]}>{formatDate(t.date)}</Text>
                    </View>
                  </View>
                  <Text style={[styles.transactionAmount, { color: t.type === 'expense' ? theme.colors.expense : theme.colors.income }]}>
                    {t.type === 'expense' ? '-' : '+'}{formatAmount(t.amount)}
                  </Text>
                </TouchableOpacity>
                {i < 4 && <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />}
              </React.Fragment>
            ))}
          </Card>
        </Animated.View>
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Notification Modal */}
      <NotificationModal
        visible={notificationModalVisible}
        onClose={() => setNotificationModalVisible(false)}
        transactions={transactions}
        balance={balance}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 16 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 52, height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: Colors.white, fontSize: 18, fontWeight: '600' },
  greetingContainer: { gap: 2 },
  greetingSmall: { fontSize: 14 },
  userName: { fontSize: 18, fontWeight: '600' },
  notificationBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  balanceCard: { marginHorizontal: 24, marginTop: 8, borderRadius: 24, padding: 24, overflow: 'hidden' },
  balanceDecoCircle1: { position: 'absolute', top: -40, right: -40, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.1)' },
  balanceDecoCircle2: { position: 'absolute', bottom: -30, left: -30, width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.08)' },
  balanceLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 8 },
  balanceAmount: { color: Colors.white, fontSize: 36, fontWeight: '700', marginBottom: 24 },
  balanceRow: { flexDirection: 'row', gap: 32 },
  balanceItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  balanceItemIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  incomeIcon: { backgroundColor: 'rgba(255,255,255,0.25)' },
  balanceItemLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginBottom: 2 },
  balanceItemValue: { color: Colors.white, fontSize: 15, fontWeight: '600' },
  quickActions: { flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: 24, paddingVertical: 24 },
  quickAction: { alignItems: 'center', gap: 8 },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  quickActionLabel: { fontSize: 12, fontWeight: '500' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '600' },
  seeAll: { fontSize: 14, fontWeight: '500' },
  transactionsCard: { marginHorizontal: 24, marginBottom: 24, padding: 8 },
  transactionItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 8 },
  transactionLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  categoryIconContainer: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  transactionInfo: { gap: 2, flex: 1 },
  transactionTitle: { fontSize: 15, fontWeight: '500' },
  transactionDesc: { fontSize: 13 },
  transactionAmount: { fontSize: 16, fontWeight: '600', marginLeft: 8 },
  divider: { height: 1, marginVertical: 4, marginHorizontal: 8 },
  // Notification Modal styles
  notificationModal: { flex: 1 },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  notificationTitle: { fontSize: 20, fontWeight: '700' },
  closeBtn: { padding: 4 },
  notificationList: { flex: 1, paddingHorizontal: 24, paddingTop: 16 },
  notificationItem: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  notificationIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  notificationContent: { flex: 1 },
  notificationItemTitle: { fontSize: 15, fontWeight: '600', marginBottom: 4 },
  notificationMessage: { fontSize: 13, lineHeight: 20, marginBottom: 6 },
  notificationTime: { fontSize: 12 },
});
