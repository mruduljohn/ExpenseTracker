import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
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

export const DashboardScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const { transactions, balance, user, isLoading } = useApp();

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
          <TouchableOpacity style={[styles.notificationBtn, { backgroundColor: theme.colors.surface }]}>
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
});
