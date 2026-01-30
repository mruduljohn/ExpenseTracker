import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, Colors } from '../theme';
import { Button } from '../components';

type TransactionFormType = 'expense' | 'income';

export const AddTransactionScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { theme, isDark } = useTheme();
  const [transactionType, setTransactionType] = useState<TransactionFormType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Select Category');
  const [date, setDate] = useState('Today, Jan 30');
  const [note, setNote] = useState('');
  const [account, setAccount] = useState('Cash');

  const FormField = ({
    icon,
    iconColor,
    label,
    value,
    onPress,
    placeholder,
    isInput = false,
  }: {
    icon: string;
    iconColor: string;
    label: string;
    value: string;
    onPress?: () => void;
    placeholder?: string;
    isInput?: boolean;
  }) => (
    <TouchableOpacity
      style={[styles.formField, { borderBottomColor: theme.colors.divider }]}
      onPress={onPress}
      disabled={isInput}
      activeOpacity={0.7}
    >
      <View style={[styles.fieldIcon, { backgroundColor: `${iconColor}15` }]}>
        <Text style={[styles.fieldIconText, { color: iconColor }]}>{icon}</Text>
      </View>
      <View style={styles.fieldContent}>
        <Text style={[styles.fieldLabel, { color: theme.colors.textTertiary }]}>{label}</Text>
        {isInput ? (
          <TextInput
            style={[styles.fieldInput, { color: theme.colors.text }]}
            value={value}
            onChangeText={setNote}
            placeholder={placeholder}
            placeholderTextColor={theme.colors.textTertiary}
          />
        ) : (
          <Text style={[styles.fieldValue, { color: theme.colors.text }]}>{value}</Text>
        )}
      </View>
      {!isInput && (
        <Text style={[styles.chevron, { color: theme.colors.textTertiary }]}>›</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backBtn}>
          <Text style={[styles.backIcon, { color: theme.colors.text }]}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.colors.text }]}>Add Transaction</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Transaction Type Toggle */}
        <View style={[styles.typeToggle, { backgroundColor: theme.colors.divider }]}>
          <TouchableOpacity
            style={[
              styles.typeBtn,
              transactionType === 'expense' && styles.typeBtnActive,
            ]}
            onPress={() => setTransactionType('expense')}
          >
            {transactionType === 'expense' ? (
              <LinearGradient
                colors={[theme.colors.expense, '#FF6B6B']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.typeBtnGradient}
              >
                <Text style={styles.typeBtnIcon}>↑</Text>
                <Text style={styles.typeBtnTextActive}>Expense</Text>
              </LinearGradient>
            ) : (
              <>
                <Text style={[styles.typeBtnIconInactive, { color: theme.colors.textSecondary }]}>↑</Text>
                <Text style={[styles.typeBtnText, { color: theme.colors.textSecondary }]}>Expense</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.typeBtn,
              transactionType === 'income' && styles.typeBtnActive,
            ]}
            onPress={() => setTransactionType('income')}
          >
            {transactionType === 'income' ? (
              <LinearGradient
                colors={[theme.colors.income, '#34D399']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.typeBtnGradient}
              >
                <Text style={styles.typeBtnIcon}>↓</Text>
                <Text style={styles.typeBtnTextActive}>Income</Text>
              </LinearGradient>
            ) : (
              <>
                <Text style={[styles.typeBtnIconInactive, { color: theme.colors.textSecondary }]}>↓</Text>
                <Text style={[styles.typeBtnText, { color: theme.colors.textSecondary }]}>Income</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Amount Input */}
        <View style={styles.amountSection}>
          <Text style={[styles.amountLabel, { color: theme.colors.textSecondary }]}>
            Enter Amount
          </Text>
          <View style={styles.amountInputContainer}>
            <Text style={[styles.currencySymbol, { color: theme.colors.text }]}>₹</Text>
            <TextInput
              style={[styles.amountInput, { color: theme.colors.text }]}
              value={amount}
              onChangeText={setAmount}
              placeholder="0"
              placeholderTextColor={theme.colors.textTertiary}
              keyboardType="numeric"
            />
            <View style={[styles.cursor, { backgroundColor: Colors.primaryGradientStart }]} />
          </View>
        </View>

        {/* Form Fields */}
        <View style={[styles.formContainer, { backgroundColor: theme.colors.surface }]}>
          <FormField
            icon="📁"
            iconColor={Colors.primaryGradientStart}
            label="Category"
            value={category}
            onPress={() => {}}
          />
          <FormField
            icon="📅"
            iconColor="#F59E0B"
            label="Date"
            value={date}
            onPress={() => {}}
          />
          <FormField
            icon="📝"
            iconColor="#8B5CF6"
            label="Note"
            value={note}
            placeholder="Add a note (optional)"
            isInput
          />
          <FormField
            icon="💳"
            iconColor="#EC4899"
            label="Account"
            value={account}
            onPress={() => {}}
          />
        </View>
      </ScrollView>

      {/* Save Button */}
      <View style={styles.footer}>
        <Button
          title="Save Transaction"
          onPress={() => {}}
          fullWidth
          size="lg"
          icon={<Text style={styles.saveBtnIcon}>✓</Text>}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 32,
    fontWeight: '300',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  typeToggle: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 4,
    marginBottom: 32,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  typeBtnActive: {},
  typeBtnGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  typeBtnIcon: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  typeBtnIconInactive: {
    fontSize: 14,
  },
  typeBtnTextActive: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  typeBtnText: {
    fontSize: 14,
    fontWeight: '500',
  },
  amountSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  amountLabel: {
    fontSize: 14,
    marginBottom: 12,
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencySymbol: {
    fontSize: 40,
    fontWeight: '700',
  },
  amountInput: {
    fontSize: 40,
    fontWeight: '700',
    minWidth: 40,
    textAlign: 'center',
  },
  cursor: {
    width: 2,
    height: 40,
    marginLeft: 2,
  },
  formContainer: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  formField: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    gap: 14,
  },
  fieldIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fieldIconText: {
    fontSize: 18,
  },
  fieldContent: {
    flex: 1,
    gap: 2,
  },
  fieldLabel: {
    fontSize: 12,
  },
  fieldValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  fieldInput: {
    fontSize: 16,
    fontWeight: '500',
    padding: 0,
  },
  chevron: {
    fontSize: 24,
    fontWeight: '300',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingTop: 16,
  },
  saveBtnIcon: {
    color: Colors.white,
    fontSize: 16,
    marginRight: 4,
  },
});
