import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Platform, PermissionsAndroid } from 'react-native';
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

// Filter Modal Component
const FilterModal: React.FC<{
  visible: boolean;
  onClose: () => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  dateRange: string;
  onDateRangeChange: (range: string) => void;
  categories: string[];
  selectedCategories: string[];
  onCategoryToggle: (category: string) => void;
}> = ({ visible, onClose, sortBy, onSortChange, dateRange, onDateRangeChange, categories, selectedCategories, onCategoryToggle }) => {
  const { theme } = useTheme();

  const sortOptions = [
    { key: 'date_desc', label: 'Newest First' },
    { key: 'date_asc', label: 'Oldest First' },
    { key: 'amount_desc', label: 'Highest Amount' },
    { key: 'amount_asc', label: 'Lowest Amount' },
  ];

  const dateOptions = [
    { key: 'all', label: 'All Time' },
    { key: 'today', label: 'Today' },
    { key: 'week', label: 'This Week' },
    { key: 'month', label: 'This Month' },
    { key: 'year', label: 'This Year' },
  ];

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={[styles.filterModal, { backgroundColor: theme.colors.background }]}>
        <View style={styles.filterHeader}>
          <Text style={[styles.filterTitle, { color: theme.colors.text }]}>Filter & Sort</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Feather name="x" size={24} color={theme.colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.filterContent}>
          {/* Sort By */}
          <Text style={[styles.filterSectionTitle, { color: theme.colors.text }]}>Sort By</Text>
          <View style={styles.filterOptions}>
            {sortOptions.map(option => (
              <TouchableOpacity
                key={option.key}
                style={[
                  styles.filterOption,
                  { backgroundColor: sortBy === option.key ? `${Colors.primaryGradientStart}20` : theme.colors.surface }
                ]}
                onPress={() => onSortChange(option.key)}
              >
                <Text style={{ color: sortBy === option.key ? Colors.primaryGradientStart : theme.colors.text }}>
                  {option.label}
                </Text>
                {sortBy === option.key && (
                  <Feather name="check" size={18} color={Colors.primaryGradientStart} />
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Date Range */}
          <Text style={[styles.filterSectionTitle, { color: theme.colors.text }]}>Date Range</Text>
          <View style={styles.filterOptions}>
            {dateOptions.map(option => (
              <TouchableOpacity
                key={option.key}
                style={[
                  styles.filterOption,
                  { backgroundColor: dateRange === option.key ? `${Colors.primaryGradientStart}20` : theme.colors.surface }
                ]}
                onPress={() => onDateRangeChange(option.key)}
              >
                <Text style={{ color: dateRange === option.key ? Colors.primaryGradientStart : theme.colors.text }}>
                  {option.label}
                </Text>
                {dateRange === option.key && (
                  <Feather name="check" size={18} color={Colors.primaryGradientStart} />
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Categories */}
          <Text style={[styles.filterSectionTitle, { color: theme.colors.text }]}>Categories</Text>
          <View style={styles.categoryChips}>
            {categories.map(category => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: selectedCategories.includes(category)
                      ? `${Colors.primaryGradientStart}20`
                      : theme.colors.surface,
                    borderColor: selectedCategories.includes(category)
                      ? Colors.primaryGradientStart
                      : theme.colors.divider,
                  }
                ]}
                onPress={() => onCategoryToggle(category)}
              >
                <Text style={{
                  color: selectedCategories.includes(category)
                    ? Colors.primaryGradientStart
                    : theme.colors.text,
                  fontSize: 13,
                }}>
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.applyBtn}
            onPress={onClose}
          >
            <LinearGradient
              colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
              style={styles.applyBtnGradient}
            >
              <Text style={styles.applyBtnText}>Apply Filters</Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

export const TransactionsScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const { transactions, updateTransaction, deleteTransaction, refreshData } = useApp();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [sortBy, setSortBy] = useState('date_desc');
  const [dateRange, setDateRange] = useState('all');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  // Get unique categories
  const allCategories = [...new Set(transactions.map(t => t.category))].sort();

  const filterOptions = [
    { key: 'all', label: 'All' },
    { key: 'expense', label: 'Expense' },
    { key: 'income', label: 'Income' },
  ];

  // Handle category toggle
  const handleCategoryToggle = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  // Filter and sort transactions
  const filteredTransactions = transactions
    .filter(t => {
      // Type filter
      const matchesFilter = selectedFilter === 'all' || t.type === selectedFilter;

      // Search filter
      const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.category.toLowerCase().includes(searchQuery.toLowerCase());

      // Category filter
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(t.category);

      // Date range filter
      let matchesDate = true;
      const now = new Date();
      const transactionDate = new Date(t.date);

      switch (dateRange) {
        case 'today':
          matchesDate = transactionDate.toDateString() === now.toDateString();
          break;
        case 'week':
          const weekAgo = new Date(now);
          weekAgo.setDate(now.getDate() - 7);
          matchesDate = transactionDate >= weekAgo;
          break;
        case 'month':
          matchesDate = transactionDate.getMonth() === now.getMonth() &&
            transactionDate.getFullYear() === now.getFullYear();
          break;
        case 'year':
          matchesDate = transactionDate.getFullYear() === now.getFullYear();
          break;
        default:
          matchesDate = true;
      }

      return matchesFilter && matchesSearch && matchesCategory && matchesDate;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'date_asc':
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case 'amount_desc':
          return b.amount - a.amount;
        case 'amount_asc':
          return a.amount - b.amount;
        case 'date_desc':
        default:
          return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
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

  // Handle SMS scan
  const handleScanSMS = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_SMS,
          {
            title: 'SMS Permission Required',
            message: 'Laabhikku needs access to your SMS messages to detect bank transactions automatically.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'Allow',
          }
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert(
            'Scanning SMS...',
            'This feature scans your SMS inbox for bank transaction messages.\n\nNote: Full SMS scanning requires a production build with native Android integration. The app is currently showing sample transactions for demonstration.',
            [{ text: 'OK' }]
          );
        } else {
          Alert.alert('Permission Denied', 'SMS permission is required to scan transaction messages.');
        }
      } catch (err) {
        console.error(err);
        Alert.alert('Error', 'Failed to request SMS permission.');
      }
    } else {
      Alert.alert(
        'iOS Limitation',
        'Direct SMS access is not available on iOS due to platform restrictions.\n\nPlease manually add your transactions or use the app on an Android device for automatic SMS scanning.',
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Transactions</Text>
        <TouchableOpacity
          style={[styles.filterBtn, { backgroundColor: theme.colors.surface }]}
          onPress={() => setFilterModalVisible(true)}
        >
          <Feather name="sliders" size={20} color={theme.colors.text} />
          {(sortBy !== 'date_desc' || dateRange !== 'all' || selectedCategories.length > 0) && (
            <View style={styles.filterBadge} />
          )}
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
            <TouchableOpacity
              style={[styles.scanBtn, { backgroundColor: `${Colors.primaryGradientStart}15` }]}
              onPress={handleScanSMS}
            >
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

      {/* Filter Modal */}
      <FilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        sortBy={sortBy}
        onSortChange={setSortBy}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        categories={allCategories}
        selectedCategories={selectedCategories}
        onCategoryToggle={handleCategoryToggle}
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
  filterBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primaryGradientStart,
  },
  // Filter Modal styles
  filterModal: { flex: 1 },
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  filterTitle: { fontSize: 20, fontWeight: '700' },
  closeBtn: { padding: 4 },
  filterContent: { flex: 1, paddingHorizontal: 24, paddingTop: 20 },
  filterSectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  filterOptions: { marginBottom: 24 },
  filterOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
  },
  categoryChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  applyBtn: { marginTop: 10 },
  applyBtnGradient: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  applyBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
