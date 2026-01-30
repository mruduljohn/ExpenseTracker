import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, Colors } from '../theme';
import { TabFilter, Card } from '../components';
import { mockTransactions, formatAmount } from '../utils/mockData';
import { TransactionType } from '../types';

export const SMSTransactionsScreen: React.FC = () => {
  const { theme, isDark } = useTheme();
  const [selectedFilter, setSelectedFilter] = useState<TransactionType>('all');

  const filterOptions = [
    { key: 'all', label: 'All' },
    { key: 'expense', label: 'Expense' },
    { key: 'income', label: 'Income' },
  ];

  const filteredTransactions = mockTransactions.filter(t => {
    if (selectedFilter === 'all') return true;
    return t.type === selectedFilter;
  });

  const SMSTransactionCard = ({
    bankName,
    date,
    amount,
    type,
    smsPreview,
    category,
    categoryColor,
  }: {
    bankName: string;
    date: string;
    amount: number;
    type: 'expense' | 'income';
    smsPreview: string;
    category: string;
    categoryColor: string;
  }) => (
    <Card style={styles.transactionCard}>
      <View style={styles.cardHeader}>
        <View style={styles.bankInfo}>
          <View
            style={[
              styles.bankIcon,
              {
                backgroundColor:
                  type === 'expense' ? `${theme.colors.expense}15` : `${theme.colors.income}15`,
              },
            ]}
          >
            <Text style={styles.bankIconText}>🏦</Text>
          </View>
          <View>
            <Text style={[styles.bankName, { color: theme.colors.text }]}>{bankName}</Text>
            <Text style={[styles.transactionDate, { color: theme.colors.textSecondary }]}>
              {date}
            </Text>
          </View>
        </View>
        <Text
          style={[
            styles.amount,
            { color: type === 'expense' ? theme.colors.expense : theme.colors.income },
          ]}
        >
          {type === 'expense' ? '-' : '+'}₹{formatAmount(amount)}
        </Text>
      </View>

      <View style={[styles.smsPreviewContainer, { backgroundColor: theme.colors.divider }]}>
        <Text style={[styles.smsLabel, { color: theme.colors.textTertiary }]}>SMS Preview</Text>
        <Text style={[styles.smsText, { color: theme.colors.textSecondary }]} numberOfLines={2}>
          {smsPreview}
        </Text>
      </View>

      <View style={styles.cardFooter}>
        <View style={[styles.categoryBadge, { backgroundColor: `${categoryColor}15` }]}>
          <Text style={[styles.categoryText, { color: categoryColor }]}>{category}</Text>
        </View>
        <TouchableOpacity style={styles.editBtn}>
          <Text style={[styles.editIcon, { color: theme.colors.textSecondary }]}>✏️</Text>
          <Text style={[styles.editText, { color: theme.colors.textSecondary }]}>Edit</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>SMS Transactions</Text>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <TabFilter
          options={filterOptions}
          selectedKey={selectedFilter}
          onSelect={key => setSelectedFilter(key as TransactionType)}
        />
      </View>

      {/* Transactions List */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredTransactions.map(transaction => (
          <SMSTransactionCard
            key={transaction.id}
            bankName={transaction.title}
            date={transaction.description}
            amount={transaction.amount}
            type={transaction.type}
            smsPreview={transaction.smsPreview || ''}
            category={transaction.category}
            categoryColor={transaction.categoryColor}
          />
        ))}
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
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  filterContainer: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  transactionCard: {
    marginBottom: 16,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  bankInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bankIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bankIconText: {
    fontSize: 20,
  },
  bankName: {
    fontSize: 16,
    fontWeight: '600',
  },
  transactionDate: {
    fontSize: 13,
    marginTop: 2,
  },
  amount: {
    fontSize: 18,
    fontWeight: '700',
  },
  smsPreviewContainer: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  smsLabel: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  smsText: {
    fontSize: 13,
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '500',
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editIcon: {
    fontSize: 14,
  },
  editText: {
    fontSize: 13,
    fontWeight: '500',
  },
});
