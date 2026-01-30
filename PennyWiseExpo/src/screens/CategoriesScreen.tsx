import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useTheme, Colors } from '../theme';
import { Card, TabFilter, ProgressBar } from '../components';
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

export const CategoriesScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const { categories } = useApp();
  const [selectedFilter, setSelectedFilter] = useState('expense');

  const filterOptions = [
    { key: 'expense', label: 'Expense' },
    { key: 'income', label: 'Income' },
  ];

  const filteredCategories = categories.filter(c => c.type === selectedFilter);
  const totalAmount = filteredCategories.reduce((sum, c) => sum + c.totalAmount, 0);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Categories</Text>
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: Colors.primaryGradientStart }]}>
          <Feather name="plus" size={20} color={Colors.white} />
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterTabs}>
        <TabFilter
          options={filterOptions}
          selectedKey={selectedFilter}
          onSelect={setSelectedFilter}
        />
      </View>

      {/* Summary Card */}
      <Card style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <View>
            <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>
              Total {selectedFilter === 'expense' ? 'Expenses' : 'Income'}
            </Text>
            <Text style={[styles.summaryAmount, { color: theme.colors.text }]}>
              {formatAmount(totalAmount)}
            </Text>
          </View>
          <View style={[
            styles.summaryIconContainer,
            { backgroundColor: selectedFilter === 'expense' ? `${theme.colors.expense}20` : `${theme.colors.income}20` }
          ]}>
            <Feather
              name={selectedFilter === 'expense' ? 'trending-down' : 'trending-up'}
              size={24}
              color={selectedFilter === 'expense' ? theme.colors.expense : theme.colors.income}
            />
          </View>
        </View>
        <Text style={[styles.summarySubtext, { color: theme.colors.textSecondary }]}>
          {filteredCategories.length} categories | {filteredCategories.reduce((sum, c) => sum + c.transactionCount, 0)} transactions
        </Text>
      </Card>

      {/* Categories List */}
      <ScrollView showsVerticalScrollIndicator={false} style={styles.list}>
        {filteredCategories.map((category) => {
          const percentage = (category.totalAmount / totalAmount) * 100;
          return (
            <TouchableOpacity key={category.id} activeOpacity={0.7}>
              <Card style={styles.categoryCard}>
                <View style={styles.categoryHeader}>
                  <View style={styles.categoryLeft}>
                    <View style={[styles.categoryIcon, { backgroundColor: `${category.color}20` }]}>
                      <Feather name={getCategoryIcon(category.icon)} size={24} color={category.color} />
                    </View>
                    <View style={styles.categoryInfo}>
                      <Text style={[styles.categoryName, { color: theme.colors.text }]}>
                        {category.name}
                      </Text>
                      <Text style={[styles.categoryTransactions, { color: theme.colors.textSecondary }]}>
                        {category.transactionCount} transactions
                      </Text>
                    </View>
                  </View>
                  <View style={styles.categoryRight}>
                    <Text style={[styles.categoryAmount, { color: theme.colors.text }]}>
                      {formatAmount(category.totalAmount)}
                    </Text>
                    <Text style={[styles.categoryPercent, { color: theme.colors.textSecondary }]}>
                      {percentage.toFixed(1)}%
                    </Text>
                  </View>
                </View>
                <View style={styles.progressContainer}>
                  <ProgressBar
                    progress={percentage / 100}
                    color={category.color}
                    height={6}
                  />
                </View>
              </Card>
            </TouchableOpacity>
          );
        })}

        {/* Add Category Card */}
        <TouchableOpacity activeOpacity={0.7}>
          <Card style={styles.addCategoryCard}>
            <View style={[styles.addCategoryIcon, { backgroundColor: theme.colors.divider }]}>
              <Feather name="plus" size={24} color={theme.colors.textSecondary} />
            </View>
            <Text style={[styles.addCategoryText, { color: theme.colors.textSecondary }]}>
              Add New Category
            </Text>
          </Card>
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </ScrollView>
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
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterTabs: { paddingHorizontal: 24, marginBottom: 16 },
  summaryCard: { marginHorizontal: 24, marginBottom: 24 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  summaryLabel: { fontSize: 14, marginBottom: 4 },
  summaryAmount: { fontSize: 28, fontWeight: '700' },
  summaryIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summarySubtext: { fontSize: 13 },
  list: { flex: 1, paddingHorizontal: 24 },
  categoryCard: { marginBottom: 12 },
  categoryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  categoryLeft: { flexDirection: 'row', alignItems: 'center' },
  categoryIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  categoryInfo: { gap: 2 },
  categoryName: { fontSize: 16, fontWeight: '600' },
  categoryTransactions: { fontSize: 13 },
  categoryRight: { alignItems: 'flex-end', gap: 2 },
  categoryAmount: { fontSize: 16, fontWeight: '600' },
  categoryPercent: { fontSize: 13 },
  progressContainer: { marginTop: 14 },
  addCategoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  addCategoryIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  addCategoryText: { fontSize: 16, fontWeight: '500' },
});
