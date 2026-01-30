import { Transaction, Category, User, BalanceSummary } from '../types';

export const mockUser: User = {
  id: '1',
  name: 'John Doe',
  email: 'john.doe@example.com',
  initials: 'JD',
};

export const mockBalance: BalanceSummary = {
  totalBalance: 124580,
  totalExpense: 85400,
  totalIncome: 42320,
};

export const mockTransactions: Transaction[] = [
  {
    id: '1',
    title: 'Amazon Shopping',
    description: 'Today, 2:30 PM',
    amount: 2499,
    type: 'expense',
    category: 'Shopping',
    categoryIcon: 'shopping-bag',
    categoryColor: '#06B6D4',
    date: new Date(),
    source: 'sms',
    smsPreview: 'Your A/c XX4523 debited for Rs.2,499 at Amazon. Avl Bal: Rs.45,230',
  },
  {
    id: '2',
    title: 'Salary Credit',
    description: 'Jan 28, 10:00 AM',
    amount: 65000,
    type: 'income',
    category: 'Salary',
    categoryIcon: 'briefcase',
    categoryColor: '#22C55E',
    date: new Date(2026, 0, 28, 10, 0),
    source: 'sms',
    smsPreview: 'Rs.65,000 credited to your A/c XX5821 via NEFT from ACME Corp. Avl Bal: Rs.80,230',
  },
  {
    id: '3',
    title: 'HDFC Bank',
    description: 'Today, 2:45 PM',
    amount: 2450,
    type: 'expense',
    category: 'Shopping',
    categoryIcon: 'shopping-bag',
    categoryColor: '#06B6D4',
    date: new Date(),
    source: 'sms',
    smsPreview: 'Your A/c XX4523 debited for Rs.2,450 at Amazon. Avl Bal: Rs.45,230',
  },
  {
    id: '4',
    title: 'ICICI Bank',
    description: 'Today, 10:30 AM',
    amount: 35000,
    type: 'income',
    category: 'Salary',
    categoryIcon: 'briefcase',
    categoryColor: '#22C55E',
    date: new Date(),
    source: 'sms',
    smsPreview: 'Rs.35,000 credited to your A/c XX5821 via NEFT from ACME Corp. Avl Bal: Rs.80,230',
  },
  {
    id: '5',
    title: 'SBI Card',
    description: 'Yesterday, 8:15 PM',
    amount: 850,
    type: 'expense',
    category: 'Food & Dining',
    categoryIcon: 'utensils',
    categoryColor: '#F59E0B',
    date: new Date(Date.now() - 86400000),
    source: 'sms',
    smsPreview: 'Your SBI Card XX6734 used for Rs.850 at Zomato. Avl Limit: Rs.24,150',
  },
];

export const mockCategories: Category[] = [
  {
    id: '1',
    name: 'Shopping',
    icon: 'shopping-bag',
    color: '#06B6D4',
    totalAmount: 8450,
    transactionCount: 12,
    type: 'expense',
  },
  {
    id: '2',
    name: 'Food & Dining',
    icon: 'utensils',
    color: '#F59E0B',
    totalAmount: 6200,
    transactionCount: 18,
    type: 'expense',
  },
  {
    id: '3',
    name: 'Transport',
    icon: 'car',
    color: '#64748B',
    totalAmount: 4500,
    transactionCount: 8,
    type: 'expense',
  },
  {
    id: '4',
    name: 'Salary',
    icon: 'briefcase',
    color: '#22C55E',
    totalAmount: 65000,
    transactionCount: 1,
    type: 'income',
  },
];

export const weeklySpendingData = [
  { day: 'Mon', expense: 1200, income: 0 },
  { day: 'Tue', expense: 800, income: 0 },
  { day: 'Wed', expense: 1500, income: 35000 },
  { day: 'Thu', expense: 600, income: 0 },
  { day: 'Fri', expense: 2000, income: 0 },
  { day: 'Sat', expense: 1800, income: 0 },
  { day: 'Sun', expense: 900, income: 30000 },
];

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount).replace('₹', '₹');
};

export const formatAmount = (amount: number): string => {
  return new Intl.NumberFormat('en-IN').format(amount);
};
