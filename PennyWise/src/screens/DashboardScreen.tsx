import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme, Colors } from '../theme';
import { useApp } from '../context';
import { Card } from '../components';
import { formatAmount, mockUser } from '../utils/mockData';

// Icon mapping for categories
const getCategoryEmoji = (icon: string): string => {
  const emojiMap: Record<string, string> = {
    'shopping-bag': '🛍️',
    'utensils': '🍔',
    'car': '🚗',
    'briefcase': '💼',
    'film': '🎬',
    'file-text': '📄',
    'heart': '❤️',
    'book': '📚',
    'plane': '✈️',
    'shopping-cart': '🛒',
    'user': '👤',
    'trending-up': '📈',
    'shield': '🛡️',
    'credit-card': '💳',
    'repeat': '🔄',
    'dollar-sign': '💵',
    'send': '📤',
    'more-horizontal': '⋯',
    'laptop': '💻',
    'building': '🏢',
    'percent': '💯',
    'bar-chart': '📊',
    'rotate-ccw': '↩️',
    'gift': '🎁',
    'plus-circle': '➕',
    'wallet': '👛',
  };
  return emojiMap[icon] || '📁';
};

export const DashboardScreen: React.FC = () => {
  const { theme, isDark } = useTheme();
  const { balance, recentTransactions, refreshData } = useApp();
  const navigation = useNavigation<any>();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  }, [refreshData]);

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const QuickAction = ({
    icon,
    label,
    onPress,
  }: {
    icon: string;
    label: string;
    onPress?: () => void;
  }) => (
    <TouchableOpacity style={styles.quickAction} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.quickActionIcon, { backgroundColor: theme.colors.surface }]}>
        <Text style={[styles.quickActionIconText, { color: Colors.primaryGradientStart }]}>
          {icon}
        </Text>
      </View>
      <Text style={[styles.quickActionLabel, { color: theme.colors.textSecondary }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const TransactionItem = ({
    title,
    description,
    amount,
    type,
    categoryColor,
    categoryIcon,
  }: {
    title: string;
    description: string;
    amount: number;
    type: 'expense' | 'income';
    categoryColor: string;
    categoryIcon: string;
  }) => (
    <View style={styles.transactionItem}>
      <View style={styles.transactionLeft}>
        <View style={[styles.categoryIconContainer, { backgroundColor: `${categoryColor}20` }]}>
          <Text style={[styles.categoryIconText, { color: categoryColor }]}>
            {getCategoryEmoji(categoryIcon)}
          </Text>
        </View>
        <View style={styles.transactionInfo}>
          <Text style={[styles.transactionTitle, { color: theme.colors.text }]} numberOfLines={1}>
            {title}
          </Text>
          <Text style={[styles.transactionDesc, { color: theme.colors.textSecondary }]}>
            {description}
          </Text>
        </View>
      </View>
      <Text
        style={[
          styles.transactionAmount,
          { color: type === 'expense' ? theme.colors.expense : theme.colors.income },
        ]}
      >
        {type === 'expense' ? '-' : '+'}₹{formatAmount(amount)}
      </Text>
    </View>
  );

  // Format date for transaction display
  const formatTransactionDate = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return `Today, ${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffDays === 1) {
      return `Yesterday, ${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.primaryGradientStart]}
            tintColor={Colors.primaryGradientStart}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <LinearGradient
              colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{mockUser.initials}</Text>
            </LinearGradient>
            <View style={styles.greetingContainer}>
              <View style={styles.greetingRow}>
                <Text style={[styles.greetingSmall, { color: theme.colors.textSecondary }]}>
                  {getGreeting()}
                </Text>
                <Text style={styles.waveEmoji}>👋</Text>
              </View>
              <Text style={[styles.userName, { color: theme.colors.text }]}>{mockUser.name}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.notificationBtn, { backgroundColor: theme.colors.surface }]}
          >
            <Text style={styles.notificationIcon}>🔔</Text>
          </TouchableOpacity>
        </View>

        {/* Balance Card */}
        <LinearGradient
          colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.balanceCard}
        >
          <View style={styles.balanceDecoCircle1} />
          <View style={styles.balanceDecoCircle2} />
          <Text style={styles.balanceLabel}>This Month</Text>
          <Text style={styles.balanceAmount}>
            ₹{formatAmount(Math.abs(balance.totalBalance))}
          </Text>
          <View style={styles.balanceRow}>
            <View style={styles.balanceItem}>
              <View style={styles.balanceItemIcon}>
                <Text style={styles.balanceItemIconText}>↓</Text>
              </View>
              <Text style={styles.balanceItemLabel}>Expense</Text>
              <Text style={styles.balanceItemValue}>₹{formatAmount(balance.totalExpense)}</Text>
            </View>
            <View style={styles.balanceItem}>
              <View style={[styles.balanceItemIcon, styles.incomeIcon]}>
                <Text style={styles.balanceItemIconText}>↗</Text>
              </View>
              <Text style={styles.balanceItemLabel}>Income</Text>
              <Text style={styles.balanceItemValue}>₹{formatAmount(balance.totalIncome)}</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <QuickAction icon="↗" label="Send" />
          <QuickAction
            icon="+"
            label="Add"
            onPress={() => navigation.navigate('Add')}
          />
          <QuickAction
            icon="📱"
            label="Scan SMS"
            onPress={() => navigation.navigate('Transactions')}
          />
          <QuickAction
            icon="📊"
            label="Analytics"
            onPress={() => navigation.navigate('Analytics')}
          />
        </View>

        {/* Recent Transactions */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Recent Transactions
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Transactions')}>
            <Text style={[styles.seeAll, { color: Colors.primaryGradientStart }]}>See All</Text>
          </TouchableOpacity>
        </View>

        {recentTransactions.length > 0 ? (
          <Card style={styles.transactionsCard}>
            {recentTransactions.slice(0, 5).map((transaction, index) => (
              <React.Fragment key={transaction.id}>
                <TransactionItem
                  title={transaction.merchantName || transaction.description || transaction.categoryName || 'Transaction'}
                  description={formatTransactionDate(transaction.date)}
                  amount={transaction.amount}
                  type={transaction.type}
                  categoryColor={transaction.categoryColor || '#64748B'}
                  categoryIcon={transaction.categoryIcon || 'more-horizontal'}
                />
                {index < Math.min(recentTransactions.length, 5) - 1 && (
                  <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
                )}
              </React.Fragment>
            ))}
          </Card>
        ) : (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>No transactions yet</Text>
            <Text style={[styles.emptyDesc, { color: theme.colors.textSecondary }]}>
              Your bank SMS transactions will appear here automatically
            </Text>
          </Card>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '600',
  },
  greetingContainer: {
    gap: 2,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  greetingSmall: {
    fontSize: 14,
  },
  waveEmoji: {
    fontSize: 14,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
  },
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
  },
  notificationIcon: {
    fontSize: 20,
  },
  balanceCard: {
    marginHorizontal: 24,
    marginTop: 8,
    borderRadius: 24,
    padding: 24,
    overflow: 'hidden',
  },
  balanceDecoCircle1: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  balanceDecoCircle2: {
    position: 'absolute',
    bottom: -30,
    left: -30,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    marginBottom: 8,
  },
  balanceAmount: {
    color: Colors.white,
    fontSize: 36,
    fontWeight: '700',
    marginBottom: 24,
  },
  balanceRow: {
    flexDirection: 'row',
    gap: 24,
  },
  balanceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  balanceItemIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  incomeIcon: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  balanceItemIconText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  balanceItemLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
  },
  balanceItemValue: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  quickAction: {
    alignItems: 'center',
    gap: 8,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  quickActionIconText: {
    fontSize: 20,
  },
  quickActionLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '500',
  },
  transactionsCard: {
    marginHorizontal: 24,
    marginBottom: 24,
    padding: 16,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  categoryIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryIconText: {
    fontSize: 20,
  },
  transactionInfo: {
    gap: 2,
    flex: 1,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  transactionDesc: {
    fontSize: 13,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
  emptyCard: {
    marginHorizontal: 24,
    marginBottom: 24,
    padding: 32,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyDesc: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
