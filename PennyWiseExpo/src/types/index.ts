export interface Transaction {
  id: string;
  title: string;
  description: string;
  amount: number;
  type: 'expense' | 'income';
  category: string;
  categoryIcon: string;
  categoryColor: string;
  date: Date;
  source?: 'sms' | 'manual';
  smsPreview?: string;
  account?: string;
  // Refund linking
  linkedTransactionId?: string;
  linkType?: 'refund' | 'partial_refund';
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  totalAmount: number;
  transactionCount: number;
  type: 'expense' | 'income';
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  initials: string;
}

export interface BalanceSummary {
  totalBalance: number;
  totalExpense: number;
  totalIncome: number;
}

export type TransactionType = 'all' | 'expense' | 'income';
export type TimePeriod = 'week' | 'month' | 'year';
