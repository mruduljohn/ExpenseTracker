import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withTiming,
  useSharedValue,
  runOnJS,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme, Colors } from '../theme';

interface Budget {
  id: string;
  category: string;
  categoryIcon: string;
  categoryColor: string;
  limit: number;
  spent: number;
}

interface BudgetModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (budget: { totalBudget: number; categoryBudgets: Budget[] }) => void;
  currentBudget?: { totalBudget: number; categoryBudgets: Budget[] };
}

const categories = [
  { name: 'Shopping', icon: 'shopping-bag', color: '#06B6D4' },
  { name: 'Food & Dining', icon: 'coffee', color: '#F59E0B' },
  { name: 'Transport', icon: 'truck', color: '#64748B' },
  { name: 'Entertainment', icon: 'film', color: '#8B5CF6' },
  { name: 'Bills', icon: 'file-text', color: '#EC4899' },
  { name: 'Groceries', icon: 'shopping-cart', color: '#22C55E' },
];

export const BudgetModal: React.FC<BudgetModalProps> = ({
  visible,
  onClose,
  onSave,
  currentBudget,
}) => {
  const { theme } = useTheme();
  const [totalBudget, setTotalBudget] = useState('50000');
  const [categoryBudgets, setCategoryBudgets] = useState<Record<string, string>>({});

  const translateY = useSharedValue(1000);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      if (currentBudget) {
        setTotalBudget(currentBudget.totalBudget.toString());
        const budgets: Record<string, string> = {};
        currentBudget.categoryBudgets.forEach(b => {
          budgets[b.category] = b.limit.toString();
        });
        setCategoryBudgets(budgets);
      }
      translateY.value = withSpring(0, { damping: 20, stiffness: 150 });
      opacity.value = withTiming(1, { duration: 200 });
    } else {
      translateY.value = withTiming(1000, { duration: 250 });
      opacity.value = withTiming(0, { duration: 200 });
    }
  }, [visible]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const handleClose = () => {
    translateY.value = withTiming(1000, { duration: 250 }, () => {
      runOnJS(onClose)();
    });
    opacity.value = withTiming(0, { duration: 200 });
  };

  const handleSave = () => {
    const budgets: Budget[] = categories.map((cat, idx) => ({
      id: `budget-${idx}`,
      category: cat.name,
      categoryIcon: cat.icon,
      categoryColor: cat.color,
      limit: parseInt(categoryBudgets[cat.name] || '0') || 0,
      spent: 0,
    }));

    onSave({
      totalBudget: parseInt(totalBudget) || 0,
      categoryBudgets: budgets,
    });
    handleClose();
  };

  const updateCategoryBudget = (category: string, value: string) => {
    setCategoryBudgets(prev => ({
      ...prev,
      [category]: value.replace(/[^0-9]/g, ''),
    }));
  };

  const totalCategoryBudget = Object.values(categoryBudgets).reduce(
    (sum, val) => sum + (parseInt(val) || 0),
    0
  );

  const remainingBudget = (parseInt(totalBudget) || 0) - totalCategoryBudget;

  return (
    <Modal visible={visible} transparent animationType="none">
      <View style={styles.container}>
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <TouchableOpacity style={styles.backdropTouch} onPress={handleClose} />
        </Animated.View>

        <Animated.View style={[styles.modal, { backgroundColor: theme.colors.background }, modalStyle]}>
          <View style={styles.handleContainer}>
            <View style={[styles.handle, { backgroundColor: theme.colors.divider }]} />
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={[styles.title, { color: theme.colors.text }]}>Set Budget</Text>
            <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
              Set your monthly spending limits
            </Text>

            {/* Total Budget */}
            <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
              <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
                Total Monthly Budget
              </Text>
              <View style={styles.inputRow}>
                <Text style={[styles.currencySymbol, { color: theme.colors.text }]}>Rs</Text>
                <TextInput
                  style={[styles.amountInput, { color: theme.colors.text }]}
                  value={totalBudget}
                  onChangeText={(val) => setTotalBudget(val.replace(/[^0-9]/g, ''))}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={theme.colors.textTertiary}
                />
              </View>
            </View>

            {/* Category Budgets */}
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Category Limits
            </Text>

            {categories.map((cat) => (
              <View
                key={cat.name}
                style={[styles.categoryRow, { backgroundColor: theme.colors.surface }]}
              >
                <View style={styles.categoryLeft}>
                  <View style={[styles.categoryIcon, { backgroundColor: `${cat.color}20` }]}>
                    <Feather name={cat.icon as any} size={18} color={cat.color} />
                  </View>
                  <Text style={[styles.categoryName, { color: theme.colors.text }]}>
                    {cat.name}
                  </Text>
                </View>
                <View style={[styles.categoryInput, { backgroundColor: theme.colors.divider }]}>
                  <Text style={[styles.currencySmall, { color: theme.colors.textSecondary }]}>
                    Rs
                  </Text>
                  <TextInput
                    style={[styles.categoryAmount, { color: theme.colors.text }]}
                    value={categoryBudgets[cat.name] || ''}
                    onChangeText={(val) => updateCategoryBudget(cat.name, val)}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor={theme.colors.textTertiary}
                  />
                </View>
              </View>
            ))}

            {/* Summary */}
            <View style={[styles.summary, { backgroundColor: theme.colors.surface }]}>
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>
                  Allocated
                </Text>
                <Text style={[styles.summaryValue, { color: theme.colors.text }]}>
                  Rs {totalCategoryBudget.toLocaleString('en-IN')}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>
                  Remaining
                </Text>
                <Text
                  style={[
                    styles.summaryValue,
                    { color: remainingBudget >= 0 ? theme.colors.income : theme.colors.expense },
                  ]}
                >
                  Rs {remainingBudget.toLocaleString('en-IN')}
                </Text>
              </View>
            </View>

            {/* Save Button */}
            <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
              <LinearGradient
                colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
                style={styles.saveButtonGradient}
              >
                <Text style={styles.saveButtonText}>Save Budget</Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={{ height: 40 }} />
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  backdropTouch: {
    flex: 1,
  },
  modal: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingHorizontal: 24,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 24,
  },
  section: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencySymbol: {
    fontSize: 28,
    fontWeight: '600',
    marginRight: 8,
  },
  amountInput: {
    fontSize: 36,
    fontWeight: '700',
    flex: 1,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryName: {
    fontSize: 15,
    fontWeight: '500',
  },
  categoryInput: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 100,
  },
  currencySmall: {
    fontSize: 14,
    marginRight: 4,
  },
  categoryAmount: {
    fontSize: 16,
    fontWeight: '600',
    minWidth: 60,
  },
  summary: {
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    marginTop: 8,
  },
  saveButtonGradient: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
