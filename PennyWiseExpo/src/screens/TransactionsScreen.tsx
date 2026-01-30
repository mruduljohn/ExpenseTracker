import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Animated, {
  FadeInDown,
  FadeInRight,
  Layout,
} from 'react-native-reanimated';
import { useTheme, Colors } from '../theme';
import { Card, TabFilter, TransactionDetailModal } from '../components';
import { useApp } from '../context/AppContext';
import { formatAmount } from '../utils/mockData';
import { Transaction } from '../types';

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

export const TransactionsScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const { transactions, updateTransaction, refreshData } = useApp();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const filterOptions = [
    { key: 'all', label: 'All' },
    { key: 'expense', label: 'Expense' },
    { key: 'income', label: 'Income' },
  ];

  const filteredTransactions = transactions.filter(t => {
    const matchesFilter = selectedFilter === 'all' || t.type === selectedFilter;
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const formatDate = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return `Today, ${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
    if (diffDays === 1) return 'Yesterday';
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  const handleTransactionPress = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setModalVisible(true);
  };

  const handleSaveTransaction = async (updatedTransaction: Transaction) => {
    try {
      await updateTransaction(updatedTransaction);
    } catch (error) {
      console.error('Failed to save transaction:', error);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Transactions</Text>
        <TouchableOpacity style={[styles.filterBtn, { backgroundColor: theme.colors.surface }]}>
          <Feather name="sliders" size={20} color={theme.colors.text} />
        </TouchableOpacity>
      </Animated.View>

      {/* Search Bar */}
      <Animated.View entering={FadeInDown.delay(150).duration(400)} style={styles.searchContainer}>
        <View style={[styles.searchBar, { backgroundColor: theme.colors.surface }]}>
          <Feather name="search" size={18} color={theme.colors.textTertiary} style={{ marginRight: 8 }} />
          <TextInput
            style={[styles.searchInput, { color: theme.colors.text }]}
            placeholder="Search transactions..."
            placeholderTextColor={theme.colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Feather name="x" size={18} color={theme.colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>

      {/* Filter Tabs */}
      <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.filterTabs}>
        <TabFilter
          options={filterOptions}
          selectedKey={selectedFilter}
          onSelect={setSelectedFilter}
        />
      </Animated.View>

      {/* SMS Scan Banner */}
      <Animated.View entering={FadeInDown.delay(250).duration(400)}>
        <Card style={styles.smsBanner}>
          <View style={styles.smsBannerContent}>
            <View style={[styles.smsBannerIcon, { backgroundColor: `${Colors.primaryGradientStart}20` }]}>
              <Feather name="smartphone" size={24} color={Colors.primaryGradientStart} />
            </View>
            <View style={styles.smsBannerText}>
              <Text style={[styles.smsBannerTitle, { color: theme.colors.text }]}>
                SMS Sync Active
              </Text>
              <Text style={[styles.smsBannerSubtitle, { color: theme.colors.textSecondary }]}>
                Tracking {transactions.filter(t => t.source === 'sms').length} transactions from SMS
              </Text>
            </View>
            <TouchableOpacity style={[styles.scanBtn, { backgroundColor: `${Colors.primaryGradientStart}15` }]}>
              <Feather name="refresh-cw" size={16} color={Colors.primaryGradientStart} />
            </TouchableOpacity>
          </View>
        </Card>
      </Animated.View>

      {/* Transactions List */}
      <ScrollView showsVerticalScrollIndicator={false} style={styles.list}>
        {filteredTransactions.map((t, index) => (
          <AnimatedTouchable
            key={t.id}
            entering={FadeInRight.delay(300 + index * 50).duration(400)}
            layout={Layout.springify()}
            onPress={() => handleTransactionPress(t)}
            activeOpacity={0.7}
          >
            <Card style={styles.transactionCard}>
              <View style={styles.transactionRow}>
                <View style={styles.transactionLeft}>
                  <View style={[styles.categoryIcon, { backgroundColor: `${t.categoryColor}20` }]}>
                    <Feather name={getCategoryIcon(t.categoryIcon)} size={20} color={t.categoryColor} />
                  </View>
                  <View style={styles.transactionInfo}>
                    <Text style={[styles.transactionTitle, { color: theme.colors.text }]} numberOfLines={1}>
                      {t.title}
                    </Text>
                    <View style={styles.transactionMeta}>
                      <Text style={[styles.transactionCategory, { color: theme.colors.textSecondary }]}>
                        {t.category}
                      </Text>
                      <View style={[styles.dot, { backgroundColor: theme.colors.textTertiary }]} />
                      <Text style={[styles.transactionDate, { color: theme.colors.textTertiary }]}>
                        {formatDate(t.date)}
                      </Text>
                    </View>
                  </View>
                </View>
                <View style={styles.transactionRight}>
                  <Text style={[
                    styles.transactionAmount,
                    { color: t.type === 'expense' ? theme.colors.expense : theme.colors.income }
                  ]}>
                    {t.type === 'expense' ? '-' : '+'}{formatAmount(t.amount)}
                  </Text>
                  {t.source === 'sms' && (
                    <View style={[styles.smsTag, { backgroundColor: `${Colors.primaryGradientStart}15` }]}>
                      <Text style={{ fontSize: 9, color: Colors.primaryGradientStart, fontWeight: '500' }}>SMS</Text>
                    </View>
                  )}
                </View>
              </View>
              <View style={styles.tapHint}>
                <Feather name="chevron-right" size={16} color={theme.colors.textTertiary} />
              </View>
            </Card>
          </AnimatedTouchable>
        ))}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Transaction Detail Modal */}
      <TransactionDetailModal
        visible={modalVisible}
        transaction={selectedTransaction}
        onClose={() => setModalVisible(false)}
        onSave={handleSaveTransaction}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  title: { fontSize: 28, fontWeight: '700' },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: { paddingHorizontal: 24, marginBottom: 16 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  searchInput: { flex: 1, fontSize: 16 },
  filterTabs: { paddingHorizontal: 24, marginBottom: 16 },
  smsBanner: { marginHorizontal: 24, marginBottom: 16 },
  smsBannerContent: { flexDirection: 'row', alignItems: 'center' },
  smsBannerIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  smsBannerText: { flex: 1 },
  smsBannerTitle: { fontSize: 16, fontWeight: '600', marginBottom: 2 },
  smsBannerSubtitle: { fontSize: 13 },
  scanBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: { flex: 1, paddingHorizontal: 24 },
  transactionCard: { marginBottom: 10, position: 'relative' },
  transactionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  transactionLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: { flex: 1 },
  transactionTitle: { fontSize: 15, fontWeight: '600', marginBottom: 4 },
  transactionMeta: { flexDirection: 'row', alignItems: 'center' },
  transactionCategory: { fontSize: 12 },
  dot: { width: 3, height: 3, borderRadius: 1.5, marginHorizontal: 6 },
  transactionDate: { fontSize: 12 },
  transactionRight: { alignItems: 'flex-end', gap: 4 },
  transactionAmount: { fontSize: 16, fontWeight: '700' },
  smsTag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  tapHint: {
    position: 'absolute',
    right: 0,
    top: '50%',
    marginTop: -8,
  },
});
