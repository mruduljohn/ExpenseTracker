import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useTheme, Colors } from '../theme';
import { Card, Button, TabFilter } from '../components';
import { useApp } from '../context/AppContext';

const categories = [
  { id: '1', name: 'Shopping', icon: 'shopping-bag' as const, color: '#06B6D4' },
  { id: '2', name: 'Food & Dining', icon: 'coffee' as const, color: '#F59E0B' },
  { id: '3', name: 'Transport', icon: 'truck' as const, color: '#64748B' },
  { id: '4', name: 'Entertainment', icon: 'film' as const, color: '#8B5CF6' },
  { id: '5', name: 'Bills', icon: 'file-text' as const, color: '#EC4899' },
  { id: '6', name: 'Health', icon: 'heart' as const, color: '#EF4444' },
  { id: '7', name: 'Groceries', icon: 'shopping-cart' as const, color: '#22C55E' },
  { id: '8', name: 'Investment', icon: 'trending-up' as const, color: '#10B981' },
  { id: '9', name: 'Salary', icon: 'briefcase' as const, color: '#22C55E' },
  { id: '10', name: 'Freelance', icon: 'monitor' as const, color: '#06B6D4' },
  { id: '11', name: 'Gift', icon: 'gift' as const, color: '#EC4899' },
  { id: '12', name: 'Other', icon: 'folder' as const, color: '#78716C' },
];

export const AddTransactionScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const { addTransaction } = useApp();
  const [transactionType, setTransactionType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const typeOptions = [
    { key: 'expense', label: 'Expense' },
    { key: 'income', label: 'Income' },
  ];

  const handleSave = async () => {
    if (!amount || !title || !selectedCategory) {
      Alert.alert('Missing Fields', 'Please fill in all required fields');
      return;
    }

    const category = categories.find(c => c.id === selectedCategory);
    if (!category) {
      Alert.alert('Error', 'Please select a valid category');
      return;
    }

    setIsSaving(true);
    try {
      await addTransaction({
        title,
        description: note || '',
        amount: parseInt(amount, 10),
        type: transactionType as 'expense' | 'income',
        category: category.name,
        categoryIcon: category.icon,
        categoryColor: category.color,
        date: new Date(),
        source: 'manual',
      });

      Alert.alert('Success', 'Transaction added successfully!', [
        { text: 'OK', onPress: () => navigation?.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save transaction. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const formatAmountInput = (value: string) => {
    const numericValue = value.replace(/[^0-9]/g, '');
    setAmount(numericValue);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={[styles.backBtn, { backgroundColor: theme.colors.surface }]}
            onPress={() => navigation?.goBack()}
          >
            <Feather name="arrow-left" size={20} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.colors.text }]}>Add Transaction</Text>
          <View style={{ width: 44 }} />
        </View>

        {/* Transaction Type */}
        <View style={styles.section}>
          <TabFilter
            options={typeOptions}
            selectedKey={transactionType}
            onSelect={setTransactionType}
          />
        </View>

        {/* Amount Input */}
        <Card style={styles.amountCard}>
          <Text style={[styles.amountLabel, { color: theme.colors.textSecondary }]}>
            Amount
          </Text>
          <View style={styles.amountInputContainer}>
            <Text style={[styles.currencySymbol, { color: theme.colors.text }]}>Rs</Text>
            <TextInput
              style={[styles.amountInput, { color: theme.colors.text }]}
              placeholder="0"
              placeholderTextColor={theme.colors.textTertiary}
              keyboardType="numeric"
              value={amount}
              onChangeText={formatAmountInput}
            />
          </View>
        </Card>

        {/* Title Input */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>Title</Text>
          <View style={[styles.inputContainer, { backgroundColor: theme.colors.surface }]}>
            <TextInput
              style={[styles.textInput, { color: theme.colors.text }]}
              placeholder="e.g., Coffee at Starbucks"
              placeholderTextColor={theme.colors.textTertiary}
              value={title}
              onChangeText={setTitle}
            />
          </View>
        </View>

        {/* Category Selection */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>Category</Text>
          <View style={styles.categoryGrid}>
            {categories
              .filter(c => transactionType === 'income'
                ? ['Salary', 'Freelance', 'Gift', 'Other'].includes(c.name)
                : !['Salary', 'Freelance'].includes(c.name))
              .map(category => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryItem,
                    { backgroundColor: theme.colors.surface },
                    selectedCategory === category.id && {
                      borderWidth: 2,
                      borderColor: category.color,
                    },
                  ]}
                  onPress={() => setSelectedCategory(category.id)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.categoryIcon, { backgroundColor: `${category.color}20` }]}>
                    <Feather name={category.icon} size={24} color={category.color} />
                  </View>
                  <Text
                    style={[styles.categoryName, { color: theme.colors.text }]}
                    numberOfLines={1}
                  >
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
          </View>
        </View>

        {/* Note Input */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
            Note (Optional)
          </Text>
          <View style={[styles.inputContainer, { backgroundColor: theme.colors.surface, minHeight: 100 }]}>
            <TextInput
              style={[styles.textInput, { color: theme.colors.text, textAlignVertical: 'top' }]}
              placeholder="Add a note..."
              placeholderTextColor={theme.colors.textTertiary}
              value={note}
              onChangeText={setNote}
              multiline
              numberOfLines={4}
            />
          </View>
        </View>

        {/* Save Button */}
        <View style={styles.buttonContainer}>
          <Button
            title={isSaving ? 'Saving...' : 'Save Transaction'}
            onPress={handleSave}
            fullWidth
            size="lg"
            loading={isSaving}
            disabled={isSaving}
          />
        </View>

        <View style={{ height: 40 }} />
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
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: { fontSize: 20, fontWeight: '600' },
  section: { paddingHorizontal: 24, marginBottom: 24 },
  sectionLabel: { fontSize: 14, fontWeight: '500', marginBottom: 12 },
  amountCard: {
    marginHorizontal: 24,
    marginBottom: 24,
    alignItems: 'center',
    paddingVertical: 32,
  },
  amountLabel: { fontSize: 14, marginBottom: 8 },
  amountInputContainer: { flexDirection: 'row', alignItems: 'center' },
  currencySymbol: { fontSize: 36, fontWeight: '600', marginRight: 4 },
  amountInput: { fontSize: 48, fontWeight: '700', minWidth: 100, textAlign: 'center' },
  inputContainer: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  textInput: { fontSize: 16 },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryItem: {
    width: '30%',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryName: { fontSize: 12, fontWeight: '500', textAlign: 'center' },
  buttonContainer: { paddingHorizontal: 24, marginTop: 8 },
});
