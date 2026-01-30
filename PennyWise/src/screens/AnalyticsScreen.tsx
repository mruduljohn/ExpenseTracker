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
import { Card, TabFilter } from '../components';
import { weeklySpendingData, mockCategories, formatAmount } from '../utils/mockData';
import { TimePeriod } from '../types';

export const AnalyticsScreen: React.FC = () => {
  const { theme, isDark } = useTheme();
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('week');

  const periodOptions = [
    { key: 'week', label: 'Week' },
    { key: 'month', label: 'Month' },
    { key: 'year', label: 'Year' },
  ];

  const maxValue = Math.max(...weeklySpendingData.map(d => Math.max(d.expense, d.income)));
  const expenseCategories = mockCategories.filter(c => c.type === 'expense').slice(0, 3);

  const ChartBar = ({
    day,
    expense,
    income,
    maxHeight,
  }: {
    day: string;
    expense: number;
    income: number;
    maxHeight: number;
  }) => {
    const expenseHeight = maxHeight * (expense / maxValue);
    const incomeHeight = maxHeight * (income / maxValue);

    return (
      <View style={styles.chartBarContainer}>
        <View style={styles.barsWrapper}>
          {income > 0 && (
            <View
              style={[
                styles.bar,
                styles.incomeBar,
                { height: incomeHeight, backgroundColor: theme.colors.income },
              ]}
            />
          )}
          <View
            style={[
              styles.bar,
              styles.expenseBar,
              { height: expenseHeight, backgroundColor: theme.colors.expense },
            ]}
          />
        </View>
        <Text style={[styles.chartLabel, { color: theme.colors.textSecondary }]}>{day}</Text>
      </View>
    );
  };

  const TopCategory = ({
    rank,
    name,
    amount,
    color,
    icon,
  }: {
    rank: number;
    name: string;
    amount: number;
    color: string;
    icon: string;
  }) => {
    const iconEmoji =
      icon === 'shopping-bag' ? '🛍️' : icon === 'utensils' ? '🍔' : icon === 'car' ? '🚗' : '💼';

    return (
      <View style={styles.topCategoryItem}>
        <View
          style={[
            styles.rankBadge,
            {
              backgroundColor:
                rank === 1
                  ? Colors.primaryGradientStart
                  : rank === 2
                  ? '#F59E0B'
                  : '#94A3B8',
            },
          ]}
        >
          <Text style={styles.rankText}>{rank}</Text>
        </View>
        <View style={styles.topCategoryInfo}>
          <Text style={[styles.topCategoryName, { color: theme.colors.text }]}>
            {iconEmoji} {name}
          </Text>
        </View>
        <Text style={[styles.topCategoryAmount, { color: theme.colors.text }]}>
          ₹{formatAmount(amount)}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Analytics</Text>
        <TouchableOpacity style={styles.filterBtn}>
          <Text style={[styles.filterIcon, { color: theme.colors.textSecondary }]}>☰</Text>
        </TouchableOpacity>
      </View>

      {/* Period Filter */}
      <View style={styles.periodFilter}>
        <TabFilter
          options={periodOptions}
          selectedKey={selectedPeriod}
          onSelect={key => setSelectedPeriod(key as TimePeriod)}
        />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Spending Trend Chart */}
        <Card style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={[styles.chartTitle, { color: theme.colors.text }]}>Spending Trend</Text>
            <View style={styles.legendContainer}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.colors.expense }]} />
                <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>
                  Expense
                </Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.colors.income }]} />
                <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>
                  Income
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.chartContainer}>
            {weeklySpendingData.map((data, index) => (
              <ChartBar
                key={index}
                day={data.day}
                expense={data.expense}
                income={data.income}
                maxHeight={120}
              />
            ))}
          </View>
        </Card>

        {/* Top Spending Categories */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Top Spending Categories
          </Text>
        </View>

        <Card style={styles.topCategoriesCard}>
          {expenseCategories.map((category, index) => (
            <React.Fragment key={category.id}>
              <TopCategory
                rank={index + 1}
                name={category.name}
                amount={category.totalAmount}
                color={category.color}
                icon={category.icon}
              />
              {index < expenseCategories.length - 1 && (
                <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
              )}
            </React.Fragment>
          ))}
        </Card>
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
  filterBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterIcon: {
    fontSize: 18,
  },
  periodFilter: {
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
  chartCard: {
    padding: 20,
    marginBottom: 24,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  legendContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 160,
    paddingTop: 20,
  },
  chartBarContainer: {
    alignItems: 'center',
    gap: 8,
  },
  barsWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  bar: {
    width: 16,
    borderRadius: 8,
    minHeight: 4,
  },
  expenseBar: {},
  incomeBar: {},
  chartLabel: {
    fontSize: 12,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  topCategoriesCard: {
    padding: 16,
  },
  topCategoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 14,
  },
  rankBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  topCategoryInfo: {
    flex: 1,
  },
  topCategoryName: {
    fontSize: 16,
    fontWeight: '500',
  },
  topCategoryAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    height: 1,
  },
});
