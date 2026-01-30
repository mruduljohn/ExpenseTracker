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
import { Card, ProgressBar } from '../components';
import { mockCategories, formatAmount } from '../utils/mockData';

const TOTAL_EXPENSE = 24850;
const TOTAL_INCOME = 65000;
const MAX_EXPENSE = Math.max(...mockCategories.filter(c => c.type === 'expense').map(c => c.totalAmount));

export const CategoriesScreen: React.FC = () => {
  const { theme, isDark } = useTheme();
  const [currentMonth, setCurrentMonth] = useState('January 2026');

  const expenseCategories = mockCategories.filter(c => c.type === 'expense');
  const incomeCategories = mockCategories.filter(c => c.type === 'income');

  const CategoryCard = ({
    name,
    icon,
    color,
    amount,
    transactionCount,
    type,
    maxAmount,
  }: {
    name: string;
    icon: string;
    color: string;
    amount: number;
    transactionCount: number;
    type: 'expense' | 'income';
    maxAmount: number;
  }) => {
    const progress = amount / maxAmount;
    const iconEmoji =
      icon === 'shopping-bag'
        ? '🛍️'
        : icon === 'utensils'
        ? '🍔'
        : icon === 'car'
        ? '🚗'
        : '💼';

    return (
      <Card style={styles.categoryCard}>
        <View style={styles.categoryHeader}>
          <View style={styles.categoryLeft}>
            <View style={[styles.categoryIcon, { backgroundColor: `${color}20` }]}>
              <Text style={styles.categoryIconText}>{iconEmoji}</Text>
            </View>
            <View style={styles.categoryInfo}>
              <Text style={[styles.categoryName, { color: theme.colors.text }]}>{name}</Text>
              <Text style={[styles.categoryCount, { color: theme.colors.textSecondary }]}>
                {transactionCount} transactions
              </Text>
            </View>
          </View>
          <Text
            style={[
              styles.categoryAmount,
              { color: type === 'expense' ? theme.colors.expense : theme.colors.income },
            ]}
          >
            {type === 'expense' ? '-' : '+'}₹{formatAmount(amount)}
          </Text>
        </View>
        <ProgressBar progress={progress} color={color} height={8} />
      </Card>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Categories</Text>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: Colors.primaryGradientStart }]}
        >
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Month Navigation */}
      <View style={styles.monthNav}>
        <TouchableOpacity style={styles.monthArrow}>
          <Text style={[styles.monthArrowText, { color: theme.colors.textSecondary }]}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.monthText, { color: theme.colors.text }]}>{currentMonth}</Text>
        <TouchableOpacity style={styles.monthArrow}>
          <Text style={[styles.monthArrowText, { color: theme.colors.textSecondary }]}>›</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <Card style={styles.summaryCard}>
            <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>
              Total Expense
            </Text>
            <Text style={[styles.summaryAmount, { color: theme.colors.expense }]}>
              ₹{formatAmount(TOTAL_EXPENSE)}
            </Text>
          </Card>
          <Card style={styles.summaryCard}>
            <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>
              Total Income
            </Text>
            <Text style={[styles.summaryAmount, { color: theme.colors.income }]}>
              ₹{formatAmount(TOTAL_INCOME)}
            </Text>
          </Card>
        </View>

        {/* Expense Categories */}
        {expenseCategories.map(category => (
          <CategoryCard
            key={category.id}
            name={category.name}
            icon={category.icon}
            color={category.color}
            amount={category.totalAmount}
            transactionCount={category.transactionCount}
            type="expense"
            maxAmount={MAX_EXPENSE}
          />
        ))}

        {/* Income Categories */}
        {incomeCategories.map(category => (
          <CategoryCard
            key={category.id}
            name={category.name}
            icon={category.icon}
            color={category.color}
            amount={category.totalAmount}
            transactionCount={category.transactionCount}
            type="income"
            maxAmount={TOTAL_INCOME}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnText: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: '600',
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 20,
  },
  monthArrow: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthArrowText: {
    fontSize: 28,
    fontWeight: '300',
  },
  monthText: {
    fontSize: 16,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    padding: 16,
  },
  summaryLabel: {
    fontSize: 12,
    marginBottom: 6,
  },
  summaryAmount: {
    fontSize: 20,
    fontWeight: '700',
  },
  categoryCard: {
    marginBottom: 12,
    padding: 16,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryIconText: {
    fontSize: 20,
  },
  categoryInfo: {
    gap: 2,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
  },
  categoryCount: {
    fontSize: 12,
  },
  categoryAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
});
