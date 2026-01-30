import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import { useTheme, Colors } from '../theme';
import { Card, TabFilter, ProgressBar, BudgetModal } from '../components';
import { useApp } from '../context/AppContext';
import { formatAmount } from '../utils/mockData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const getCategoryIcon = (icon: string): keyof typeof Feather.glyphMap => {
  const iconMap: Record<string, keyof typeof Feather.glyphMap> = {
    'shopping-bag': 'shopping-bag',
    'utensils': 'coffee',
    'car': 'truck',
    'briefcase': 'briefcase',
    'film': 'film',
    'file-text': 'file-text',
    'heart': 'heart',
    'shopping-cart': 'shopping-cart',
    'trending-up': 'trending-up',
    'gift': 'gift',
    'laptop': 'monitor',
  };
  return iconMap[icon] || 'folder';
};

// Pie Chart Component
const PieChart: React.FC<{
  data: { value: number; color: string; label: string }[];
  size: number;
}> = ({ data, size }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = size / 2 - 10;
  const centerX = size / 2;
  const centerY = size / 2;

  let currentAngle = -90;

  const slices = data.map((item, index) => {
    const percentage = (item.value / total) * 100;
    const angle = (percentage / 100) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;

    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;

    const x1 = centerX + radius * Math.cos(startRad);
    const y1 = centerY + radius * Math.sin(startRad);
    const x2 = centerX + radius * Math.cos(endRad);
    const y2 = centerY + radius * Math.sin(endRad);

    const largeArcFlag = angle > 180 ? 1 : 0;

    const pathData = `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

    currentAngle = endAngle;

    return (
      <Path key={index} d={pathData} fill={item.color} />
    );
  });

  return (
    <View style={{ alignItems: 'center' }}>
      <Svg width={size} height={size}>
        <G>{slices}</G>
        <Circle cx={centerX} cy={centerY} r={radius * 0.6} fill="white" />
      </Svg>
    </View>
  );
};

// Bar Chart Component
const BarChart: React.FC<{
  data: { month: string; expense: number; income: number }[];
}> = ({ data }) => {
  const { theme } = useTheme();
  const maxValue = Math.max(...data.flatMap(d => [d.expense, d.income]));
  const chartHeight = 150;

  return (
    <View style={styles.barChart}>
      {data.map((item, index) => (
        <View key={index} style={styles.barGroup}>
          <View style={styles.barsContainer}>
            <View style={[styles.barWrapper, { height: chartHeight }]}>
              <View
                style={[
                  styles.barExpense,
                  {
                    height: `${(item.expense / maxValue) * 100}%`,
                    backgroundColor: theme.colors.expense,
                  },
                ]}
              />
            </View>
            <View style={[styles.barWrapper, { height: chartHeight }]}>
              <View
                style={[
                  styles.barIncome,
                  {
                    height: `${(item.income / maxValue) * 100}%`,
                    backgroundColor: theme.colors.income,
                  },
                ]}
              />
            </View>
          </View>
          <Text style={[styles.barLabel, { color: theme.colors.textSecondary }]}>
            {item.month}
          </Text>
        </View>
      ))}
    </View>
  );
};

export const AnalyticsScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const { categories, balance, budget, updateBudget, transactions } = useApp();
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [budgetModalVisible, setBudgetModalVisible] = useState(false);

  const periodOptions = [
    { key: 'week', label: 'Week' },
    { key: 'month', label: 'Month' },
    { key: 'year', label: 'Year' },
  ];

  // Filter transactions based on selected period
  const getFilteredTransactions = () => {
    const now = new Date();
    let startDate: Date;

    switch (selectedPeriod) {
      case 'week':
        // Get start of current week (Sunday)
        const dayOfWeek = now.getDay();
        startDate = new Date(now);
        startDate.setDate(now.getDate() - dayOfWeek);
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'year':
        // Start of current year
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      case 'month':
      default:
        // Start of current month
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
    }

    return transactions.filter(t => new Date(t.date) >= startDate);
  };

  const filteredTransactions = getFilteredTransactions();

  // Calculate categories from filtered transactions
  const calculateFilteredCategories = () => {
    const categoryMap = new Map();

    filteredTransactions.forEach((t) => {
      const key = `${t.category}-${t.type}`;
      const existing = categoryMap.get(key);

      if (existing) {
        categoryMap.set(key, {
          ...existing,
          totalAmount: existing.totalAmount + t.amount,
          transactionCount: existing.transactionCount + 1,
        });
      } else {
        categoryMap.set(key, {
          id: key,
          name: t.category,
          icon: t.categoryIcon,
          color: t.categoryColor,
          totalAmount: t.amount,
          transactionCount: 1,
          type: t.type,
        });
      }
    });

    return Array.from(categoryMap.values()).sort((a, b) => b.totalAmount - a.totalAmount);
  };

  const filteredCategories = calculateFilteredCategories();
  const expenseCategories = filteredCategories.filter(c => c.type === 'expense');
  const totalExpense = expenseCategories.reduce((sum, c) => sum + c.totalAmount, 0);

  // Calculate income and expense from filtered transactions
  const filteredBalance = {
    totalIncome: filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0),
    totalExpense: filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0),
  };

  // Get period label for display
  const getPeriodLabel = () => {
    const now = new Date();
    switch (selectedPeriod) {
      case 'week':
        return 'This Week';
      case 'year':
        return now.getFullYear().toString();
      case 'month':
      default:
        return now.toLocaleString('default', { month: 'long' });
    }
  };

  // Calculate chart data based on period
  const getChartData = () => {
    const data: { month: string; expense: number; income: number }[] = [];
    const now = new Date();

    if (selectedPeriod === 'week') {
      // Show last 7 days
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(now.getDate() - i);
        const dayName = days[date.getDay()];

        const dayTransactions = transactions.filter(t => {
          const tDate = new Date(t.date);
          return tDate.toDateString() === date.toDateString();
        });

        const expense = dayTransactions
          .filter(t => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);

        const income = dayTransactions
          .filter(t => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0);

        data.push({ month: dayName, expense, income });
      }
    } else if (selectedPeriod === 'year') {
      // Show all 12 months of the year
      for (let i = 11; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthName = date.toLocaleString('default', { month: 'short' });
        const year = date.getFullYear();
        const month = date.getMonth();

        const monthTransactions = transactions.filter(t => {
          const tDate = new Date(t.date);
          return tDate.getFullYear() === year && tDate.getMonth() === month;
        });

        const expense = monthTransactions
          .filter(t => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);

        const income = monthTransactions
          .filter(t => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0);

        data.push({ month: monthName, expense, income });
      }
    } else {
      // Month view: show last 6 months
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthName = date.toLocaleString('default', { month: 'short' });
        const year = date.getFullYear();
        const month = date.getMonth();

        const monthTransactions = transactions.filter(t => {
          const tDate = new Date(t.date);
          return tDate.getFullYear() === year && tDate.getMonth() === month;
        });

        const expense = monthTransactions
          .filter(t => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);

        const income = monthTransactions
          .filter(t => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0);

        data.push({ month: monthName, expense, income });
      }
    }

    return data;
  };

  const chartData = getChartData();

  // Pie chart data
  const pieData = expenseCategories.slice(0, 6).map(cat => ({
    value: cat.totalAmount,
    color: cat.color,
    label: cat.name,
  }));

  // Safe to spend calculation
  const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  const today = new Date().getDate();
  const daysRemaining = Math.max(1, daysInMonth - today + 1);
  const budgetRemaining = budget.totalBudget - balance.totalExpense;
  const safeToSpendDaily = Math.max(0, budgetRemaining / daysRemaining);
  const budgetUsedPercent = budget.totalBudget > 0 ? (balance.totalExpense / budget.totalBudget) * 100 : 0;

  // Savings rate (based on filtered period)
  const savingsRate = filteredBalance.totalIncome > 0
    ? ((filteredBalance.totalIncome - filteredBalance.totalExpense) / filteredBalance.totalIncome) * 100
    : 0;
  const healthScore = Math.min(100, Math.max(0, Math.round(savingsRate * 2 + 30)));

  // Get top spending category for insights
  const topCategory = expenseCategories[0];
  const topCategoryPercent = topCategory && totalExpense > 0
    ? ((topCategory.totalAmount / totalExpense) * 100).toFixed(0)
    : 0;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Analytics</Text>
          <TouchableOpacity
            style={[styles.budgetBtn, { backgroundColor: Colors.primaryGradientStart }]}
            onPress={() => setBudgetModalVisible(true)}
          >
            <Feather name="target" size={18} color={Colors.white} />
          </TouchableOpacity>
        </Animated.View>

        {/* Period Filter */}
        <Animated.View entering={FadeInDown.delay(150).duration(400)} style={styles.filterTabs}>
          <TabFilter
            options={periodOptions}
            selectedKey={selectedPeriod}
            onSelect={setSelectedPeriod}
          />
        </Animated.View>

        {/* Safe to Spend Card */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <LinearGradient
            colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.safeToSpendCard}
          >
            <View style={styles.safeToSpendHeader}>
              <Text style={styles.safeToSpendLabel}>Safe to Spend Today</Text>
              <View style={styles.daysRemaining}>
                <Feather name="calendar" size={14} color="rgba(255,255,255,0.8)" />
                <Text style={styles.daysRemainingText}>{daysRemaining} days left</Text>
              </View>
            </View>
            <Text style={styles.safeToSpendAmount}>
              Rs {safeToSpendDaily.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </Text>
            <View style={styles.budgetProgress}>
              <View style={styles.budgetProgressBar}>
                <View
                  style={[
                    styles.budgetProgressFill,
                    { width: `${Math.min(100, budgetUsedPercent)}%` },
                  ]}
                />
              </View>
              <Text style={styles.budgetProgressText}>
                {budgetUsedPercent.toFixed(0)}% of Rs {budget.totalBudget.toLocaleString('en-IN')} budget used
              </Text>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Overview Cards */}
        <Animated.View entering={FadeInDown.delay(250).duration(400)} style={styles.overviewRow}>
          <Card style={styles.overviewCard}>
            <View style={[styles.overviewIcon, { backgroundColor: `${theme.colors.income}20` }]}>
              <Feather name="arrow-up-right" size={20} color={theme.colors.income} />
            </View>
            <Text style={[styles.overviewLabel, { color: theme.colors.textSecondary }]}>
              Income ({getPeriodLabel()})
            </Text>
            <Text style={[styles.overviewAmount, { color: theme.colors.income }]}>
              {formatAmount(filteredBalance.totalIncome)}
            </Text>
          </Card>
          <Card style={styles.overviewCard}>
            <View style={[styles.overviewIcon, { backgroundColor: `${theme.colors.expense}20` }]}>
              <Feather name="arrow-down-left" size={20} color={theme.colors.expense} />
            </View>
            <Text style={[styles.overviewLabel, { color: theme.colors.textSecondary }]}>
              Expense ({getPeriodLabel()})
            </Text>
            <Text style={[styles.overviewAmount, { color: theme.colors.expense }]}>
              {formatAmount(filteredBalance.totalExpense)}
            </Text>
          </Card>
        </Animated.View>

        {/* Monthly Trend Chart */}
        <Animated.View entering={FadeInRight.delay(300).duration(400)}>
          <Card style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <Text style={[styles.chartTitle, { color: theme.colors.text }]}>
                Income vs Expense Trend
              </Text>
            </View>
            <BarChart data={chartData} />
            <View style={styles.chartLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.colors.expense }]} />
                <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>Expense</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.colors.income }]} />
                <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>Income</Text>
              </View>
            </View>
          </Card>
        </Animated.View>

        {/* Pie Chart - Category Breakdown */}
        <Animated.View entering={FadeInRight.delay(350).duration(400)}>
          <Card style={styles.pieChartCard}>
            <Text style={[styles.chartTitle, { color: theme.colors.text }]}>
              Category Breakdown
            </Text>
            <View style={styles.pieChartContainer}>
              <PieChart data={pieData} size={180} />
              <View style={styles.pieChartCenter}>
                <Text style={[styles.pieChartTotal, { color: theme.colors.text }]}>
                  {formatAmount(totalExpense)}
                </Text>
                <Text style={[styles.pieChartLabel, { color: theme.colors.textSecondary }]}>
                  Total Spent
                </Text>
              </View>
            </View>
            <View style={styles.pieLegend}>
              {pieData.map((item, index) => (
                <View key={index} style={styles.pieLegendItem}>
                  <View style={[styles.pieLegendDot, { backgroundColor: item.color }]} />
                  <Text style={[styles.pieLegendText, { color: theme.colors.text }]}>
                    {item.label}
                  </Text>
                  <Text style={[styles.pieLegendValue, { color: theme.colors.textSecondary }]}>
                    {((item.value / totalExpense) * 100).toFixed(0)}%
                  </Text>
                </View>
              ))}
            </View>
          </Card>
        </Animated.View>

        {/* Category Breakdown List */}
        <Animated.View entering={FadeInRight.delay(400).duration(400)} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Top Spending Categories
            </Text>
          </View>

          {expenseCategories.slice(0, 4).map((category, index) => {
            const percentage = (category.totalAmount / totalExpense) * 100;
            return (
              <Animated.View
                key={category.id}
                entering={FadeInRight.delay(450 + index * 50).duration(400)}
              >
                <Card style={styles.categoryCard}>
                  <View style={styles.categoryHeader}>
                    <View style={styles.categoryLeft}>
                      <View style={[styles.categoryIcon, { backgroundColor: `${category.color}20` }]}>
                        <Feather name={getCategoryIcon(category.icon)} size={18} color={category.color} />
                      </View>
                      <View>
                        <Text style={[styles.categoryName, { color: theme.colors.text }]}>
                          {category.name}
                        </Text>
                        <Text style={[styles.categoryPercent, { color: theme.colors.textSecondary }]}>
                          {percentage.toFixed(1)}% of total
                        </Text>
                      </View>
                    </View>
                    <Text style={[styles.categoryAmount, { color: theme.colors.text }]}>
                      {formatAmount(category.totalAmount)}
                    </Text>
                  </View>
                  <View style={styles.progressContainer}>
                    <ProgressBar progress={percentage / 100} color={category.color} height={6} />
                  </View>
                </Card>
              </Animated.View>
            );
          })}
        </Animated.View>

        {/* Financial Health Score */}
        <Animated.View entering={FadeInDown.delay(500).duration(400)}>
          <Card style={styles.healthCard}>
            <View style={styles.healthHeader}>
              <Text style={[styles.healthTitle, { color: theme.colors.text }]}>
                Financial Health
              </Text>
              <View style={[
                styles.healthBadge,
                { backgroundColor: healthScore >= 70 ? `${theme.colors.income}20` : `${theme.colors.expense}20` }
              ]}>
                <Text style={{
                  color: healthScore >= 70 ? theme.colors.income : theme.colors.expense,
                  fontWeight: '600',
                  fontSize: 12,
                }}>
                  {healthScore >= 70 ? 'Good' : 'Needs Work'}
                </Text>
              </View>
            </View>

            <View style={styles.scoreContainer}>
              <View style={styles.scoreCircle}>
                <LinearGradient
                  colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
                  style={styles.scoreGradient}
                >
                  <Text style={styles.scoreText}>{healthScore}</Text>
                </LinearGradient>
              </View>
            </View>

            <View style={styles.healthMetrics}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.colors.textSecondary }]}>
                  Savings Rate
                </Text>
                <Text style={[styles.metricValue, { color: savingsRate >= 0 ? theme.colors.income : theme.colors.expense }]}>
                  {savingsRate.toFixed(1)}%
                </Text>
              </View>
              <View style={[styles.metricDivider, { backgroundColor: theme.colors.divider }]} />
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.colors.textSecondary }]}>
                  Budget Used
                </Text>
                <Text style={[
                  styles.metricValue,
                  { color: budgetUsedPercent > 90 ? theme.colors.expense : theme.colors.text }
                ]}>
                  {budgetUsedPercent.toFixed(0)}%
                </Text>
              </View>
              <View style={[styles.metricDivider, { backgroundColor: theme.colors.divider }]} />
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.colors.textSecondary }]}>
                  Net Savings
                </Text>
                <Text style={[styles.metricValue, { color: filteredBalance.totalIncome >= filteredBalance.totalExpense ? theme.colors.income : theme.colors.expense }]}>
                  {formatAmount(filteredBalance.totalIncome - filteredBalance.totalExpense)}
                </Text>
              </View>
            </View>
          </Card>
        </Animated.View>

        {/* Insights */}
        <Animated.View entering={FadeInDown.delay(550).duration(400)} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Insights ({getPeriodLabel()})</Text>
          {topCategory && (
            <Card style={styles.insightCard}>
              <View style={[styles.insightIcon, { backgroundColor: '#FEF3C7' }]}>
                <Feather name="alert-circle" size={22} color="#F59E0B" />
              </View>
              <View style={styles.insightContent}>
                <Text style={[styles.insightTitle, { color: theme.colors.text }]}>
                  Top Spending Category
                </Text>
                <Text style={[styles.insightText, { color: theme.colors.textSecondary }]}>
                  {topCategory.name} accounts for {topCategoryPercent}% of your expenses ({formatAmount(topCategory.totalAmount)}).
                </Text>
              </View>
            </Card>
          )}
          <Card style={styles.insightCard}>
            <View style={[styles.insightIcon, { backgroundColor: filteredBalance.totalIncome > filteredBalance.totalExpense ? '#DCFCE7' : '#FEE2E2' }]}>
              <Feather
                name={filteredBalance.totalIncome > filteredBalance.totalExpense ? 'trending-up' : 'trending-down'}
                size={22}
                color={filteredBalance.totalIncome > filteredBalance.totalExpense ? '#22C55E' : '#EF4444'}
              />
            </View>
            <View style={styles.insightContent}>
              <Text style={[styles.insightTitle, { color: theme.colors.text }]}>
                {filteredBalance.totalIncome > filteredBalance.totalExpense ? 'Great Savings!' : 'Spending Alert'}
              </Text>
              <Text style={[styles.insightText, { color: theme.colors.textSecondary }]}>
                {filteredBalance.totalIncome > filteredBalance.totalExpense
                  ? `You saved ${formatAmount(filteredBalance.totalIncome - filteredBalance.totalExpense)} ${getPeriodLabel().toLowerCase()}!`
                  : `Your expenses exceed income by ${formatAmount(filteredBalance.totalExpense - filteredBalance.totalIncome)} ${getPeriodLabel().toLowerCase()}.`}
              </Text>
            </View>
          </Card>
          <Card style={styles.insightCard}>
            <View style={[styles.insightIcon, { backgroundColor: '#E0E7FF' }]}>
              <Feather name="activity" size={22} color="#6366F1" />
            </View>
            <View style={styles.insightContent}>
              <Text style={[styles.insightTitle, { color: theme.colors.text }]}>
                Transaction Summary
              </Text>
              <Text style={[styles.insightText, { color: theme.colors.textSecondary }]}>
                {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''} recorded {getPeriodLabel().toLowerCase()}.
              </Text>
            </View>
          </Card>
        </Animated.View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Budget Modal */}
      <BudgetModal
        visible={budgetModalVisible}
        onClose={() => setBudgetModalVisible(false)}
        onSave={(newBudget) => updateBudget(newBudget as any)}
        currentBudget={budget as any}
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
  budgetBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterTabs: { paddingHorizontal: 24, marginBottom: 20 },
  safeToSpendCard: {
    marginHorizontal: 24,
    marginBottom: 20,
    borderRadius: 20,
    padding: 20,
  },
  safeToSpendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  safeToSpendLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
  },
  daysRemaining: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  daysRemainingText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
  },
  safeToSpendAmount: {
    color: Colors.white,
    fontSize: 36,
    fontWeight: '700',
    marginBottom: 16,
  },
  budgetProgress: {
    gap: 8,
  },
  budgetProgressBar: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  budgetProgressFill: {
    height: '100%',
    backgroundColor: Colors.white,
    borderRadius: 3,
  },
  budgetProgressText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
  },
  overviewRow: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 12,
    marginBottom: 20,
  },
  overviewCard: { flex: 1, alignItems: 'center', padding: 16 },
  overviewIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  overviewLabel: { fontSize: 13, marginBottom: 4 },
  overviewAmount: { fontSize: 18, fontWeight: '700' },
  chartCard: { marginHorizontal: 24, marginBottom: 20, padding: 20 },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  chartTitle: { fontSize: 17, fontWeight: '600' },
  barChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  barGroup: {
    alignItems: 'center',
    flex: 1,
  },
  barsContainer: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'flex-end',
  },
  barWrapper: {
    width: 16,
    justifyContent: 'flex-end',
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#F1F5F9',
  },
  barExpense: {
    width: '100%',
    borderRadius: 4,
  },
  barIncome: {
    width: '100%',
    borderRadius: 4,
  },
  barLabel: { fontSize: 11, marginTop: 8 },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 8,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 12 },
  pieChartCard: { marginHorizontal: 24, marginBottom: 20, padding: 20 },
  pieChartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
    position: 'relative',
  },
  pieChartCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  pieChartTotal: { fontSize: 20, fontWeight: '700' },
  pieChartLabel: { fontSize: 12 },
  pieLegend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  pieLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    gap: 6,
  },
  pieLegendDot: { width: 10, height: 10, borderRadius: 5 },
  pieLegendText: { fontSize: 12, flex: 1 },
  pieLegendValue: { fontSize: 12, fontWeight: '600' },
  section: { paddingHorizontal: 24, marginBottom: 16 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 17, fontWeight: '600' },
  categoryCard: { marginBottom: 10, padding: 14 },
  categoryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  categoryLeft: { flexDirection: 'row', alignItems: 'center' },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryName: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  categoryPercent: { fontSize: 12 },
  categoryAmount: { fontSize: 15, fontWeight: '600' },
  progressContainer: { marginTop: 10 },
  healthCard: { marginHorizontal: 24, marginBottom: 20, padding: 20 },
  healthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  healthTitle: { fontSize: 17, fontWeight: '600' },
  healthBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  scoreContainer: { alignItems: 'center', marginBottom: 20 },
  scoreCircle: { width: 100, height: 100, borderRadius: 50, overflow: 'hidden' },
  scoreGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreText: { fontSize: 36, fontWeight: '700', color: Colors.white },
  healthMetrics: { flexDirection: 'row', justifyContent: 'space-between' },
  metricItem: { flex: 1, alignItems: 'center' },
  metricLabel: { fontSize: 11, marginBottom: 4 },
  metricValue: { fontSize: 15, fontWeight: '600' },
  metricDivider: { width: 1, height: 36 },
  insightCard: { flexDirection: 'row', marginBottom: 10, padding: 14 },
  insightIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  insightContent: { flex: 1 },
  insightTitle: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  insightText: { fontSize: 12, lineHeight: 18 },
});
