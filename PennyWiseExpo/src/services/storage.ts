import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction } from '../types';

const KEYS = {
  TRANSACTIONS: '@laabhikku_transactions',
  BUDGET: '@laabhikku_budget',
  SETTINGS: '@laabhikku_settings',
  USER: '@laabhikku_user',
};

export interface Budget {
  totalBudget: number;
  categoryBudgets: CategoryBudget[];
}

export interface CategoryBudget {
  id: string;
  category: string;
  categoryIcon: string;
  categoryColor: string;
  limit: number;
}

export interface AppSettings {
  isDarkMode: boolean;
  notificationsEnabled: boolean;
  smsAutoScan: boolean;
  appLockEnabled: boolean;
  currency: string;
  language: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  initials: string;
}

const DEFAULT_SETTINGS: AppSettings = {
  isDarkMode: false,
  notificationsEnabled: true,
  smsAutoScan: true,
  appLockEnabled: false,
  currency: 'INR',
  language: 'en',
};

const DEFAULT_BUDGET: Budget = {
  totalBudget: 50000,
  categoryBudgets: [],
};

const DEFAULT_USER: UserProfile = {
  id: '1',
  name: 'User',
  email: 'user@example.com',
  initials: 'U',
};

// Transaction Storage
export const saveTransactions = async (transactions: Transaction[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(transactions.map(t => ({
      ...t,
      date: t.date.toISOString(),
    })));
    await AsyncStorage.setItem(KEYS.TRANSACTIONS, jsonValue);
  } catch (error) {
    console.error('Error saving transactions:', error);
    throw error;
  }
};

export const loadTransactions = async (): Promise<Transaction[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
    if (jsonValue === null) {
      return [];
    }
    const parsed = JSON.parse(jsonValue);
    return parsed.map((t: any) => ({
      ...t,
      date: new Date(t.date),
    }));
  } catch (error) {
    console.error('Error loading transactions:', error);
    return [];
  }
};

export const addTransaction = async (transaction: Transaction): Promise<void> => {
  const transactions = await loadTransactions();
  transactions.unshift(transaction);
  await saveTransactions(transactions);
};

export const updateTransaction = async (transaction: Transaction): Promise<void> => {
  const transactions = await loadTransactions();
  const index = transactions.findIndex(t => t.id === transaction.id);
  if (index !== -1) {
    transactions[index] = transaction;
    await saveTransactions(transactions);
  }
};

export const deleteTransaction = async (id: string): Promise<void> => {
  const transactions = await loadTransactions();
  const filtered = transactions.filter(t => t.id !== id);
  await saveTransactions(filtered);
};

// Budget Storage
export const saveBudget = async (budget: Budget): Promise<void> => {
  try {
    await AsyncStorage.setItem(KEYS.BUDGET, JSON.stringify(budget));
  } catch (error) {
    console.error('Error saving budget:', error);
    throw error;
  }
};

export const loadBudget = async (): Promise<Budget> => {
  try {
    const jsonValue = await AsyncStorage.getItem(KEYS.BUDGET);
    if (jsonValue === null) {
      return DEFAULT_BUDGET;
    }
    return JSON.parse(jsonValue);
  } catch (error) {
    console.error('Error loading budget:', error);
    return DEFAULT_BUDGET;
  }
};

// Settings Storage
export const saveSettings = async (settings: AppSettings): Promise<void> => {
  try {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving settings:', error);
    throw error;
  }
};

export const loadSettings = async (): Promise<AppSettings> => {
  try {
    const jsonValue = await AsyncStorage.getItem(KEYS.SETTINGS);
    if (jsonValue === null) {
      return DEFAULT_SETTINGS;
    }
    return { ...DEFAULT_SETTINGS, ...JSON.parse(jsonValue) };
  } catch (error) {
    console.error('Error loading settings:', error);
    return DEFAULT_SETTINGS;
  }
};

// User Storage
export const saveUser = async (user: UserProfile): Promise<void> => {
  try {
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
  } catch (error) {
    console.error('Error saving user:', error);
    throw error;
  }
};

export const loadUser = async (): Promise<UserProfile> => {
  try {
    const jsonValue = await AsyncStorage.getItem(KEYS.USER);
    if (jsonValue === null) {
      return DEFAULT_USER;
    }
    return JSON.parse(jsonValue);
  } catch (error) {
    console.error('Error loading user:', error);
    return DEFAULT_USER;
  }
};

// Clear all data
export const clearAllData = async (): Promise<void> => {
  try {
    await AsyncStorage.multiRemove([
      KEYS.TRANSACTIONS,
      KEYS.BUDGET,
      KEYS.SETTINGS,
    ]);
  } catch (error) {
    console.error('Error clearing data:', error);
    throw error;
  }
};

// Export data as JSON string
export const exportData = async (): Promise<string> => {
  const transactions = await loadTransactions();
  const budget = await loadBudget();
  const settings = await loadSettings();
  const user = await loadUser();

  return JSON.stringify({
    transactions: transactions.map(t => ({
      ...t,
      date: t.date.toISOString(),
    })),
    budget,
    settings,
    user,
    exportedAt: new Date().toISOString(),
  }, null, 2);
};

// Generate unique ID
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};
