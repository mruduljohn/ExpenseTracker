import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Transaction, Category } from '../types';
import * as Storage from '../services/storage';
import { mockTransactions as initialMockTransactions } from '../utils/mockData';

interface AppState {
  transactions: Transaction[];
  budget: Storage.Budget;
  settings: Storage.AppSettings;
  user: Storage.UserProfile;
  isLoading: boolean;
  categories: Category[];
  balance: {
    totalBalance: number;
    totalExpense: number;
    totalIncome: number;
  };
}

interface AppContextType extends AppState {
  // Transaction actions
  addTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
  updateTransaction: (transaction: Transaction) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  getTransactionById: (id: string) => Transaction | undefined;

  // Budget actions
  updateBudget: (budget: Storage.Budget) => Promise<void>;

  // Settings actions
  updateSettings: (settings: Partial<Storage.AppSettings>) => Promise<void>;

  // User actions
  updateUser: (user: Storage.UserProfile) => Promise<void>;

  // Data actions
  clearAllData: () => Promise<void>;
  exportData: () => Promise<string>;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Calculate categories from transactions
const calculateCategories = (transactions: Transaction[]): Category[] => {
  const categoryMap = new Map<string, Category>();

  transactions.forEach((t) => {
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

// Calculate balance from transactions
const calculateBalance = (transactions: Transaction[]) => {
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    totalBalance: totalIncome - totalExpense,
    totalExpense,
    totalIncome,
  };
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budget, setBudget] = useState<Storage.Budget>({ totalBudget: 50000, categoryBudgets: [] });
  const [settings, setSettings] = useState<Storage.AppSettings>({
    isDarkMode: false,
    notificationsEnabled: true,
    smsAutoScan: true,
    appLockEnabled: false,
    currency: 'INR',
    language: 'en',
  });
  const [user, setUser] = useState<Storage.UserProfile>({
    id: '1',
    name: 'User',
    email: 'user@example.com',
    initials: 'U',
  });
  const [isLoading, setIsLoading] = useState(true);

  // Derived state
  const categories = calculateCategories(transactions);
  const balance = calculateBalance(transactions);

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [loadedTransactions, loadedBudget, loadedSettings, loadedUser] = await Promise.all([
          Storage.loadTransactions(),
          Storage.loadBudget(),
          Storage.loadSettings(),
          Storage.loadUser(),
        ]);

        // If no transactions exist, seed with mock data
        if (loadedTransactions.length === 0) {
          await Storage.saveTransactions(initialMockTransactions);
          setTransactions(initialMockTransactions);
        } else {
          setTransactions(loadedTransactions);
        }

        setBudget(loadedBudget);
        setSettings(loadedSettings);
        setUser(loadedUser);
      } catch (error) {
        console.error('Error loading data:', error);
        // Fall back to mock data on error
        setTransactions(initialMockTransactions);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Transaction actions
  const addTransaction = useCallback(async (transactionData: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...transactionData,
      id: Storage.generateId(),
    };

    const updatedTransactions = [newTransaction, ...transactions];
    setTransactions(updatedTransactions);
    await Storage.saveTransactions(updatedTransactions);
  }, [transactions]);

  const updateTransaction = useCallback(async (transaction: Transaction) => {
    const updatedTransactions = transactions.map((t) =>
      t.id === transaction.id ? transaction : t
    );
    setTransactions(updatedTransactions);
    await Storage.saveTransactions(updatedTransactions);
  }, [transactions]);

  const deleteTransaction = useCallback(async (id: string) => {
    const updatedTransactions = transactions.filter((t) => t.id !== id);
    setTransactions(updatedTransactions);
    await Storage.saveTransactions(updatedTransactions);
  }, [transactions]);

  const getTransactionById = useCallback((id: string) => {
    return transactions.find((t) => t.id === id);
  }, [transactions]);

  // Budget actions
  const updateBudget = useCallback(async (newBudget: Storage.Budget) => {
    setBudget(newBudget);
    await Storage.saveBudget(newBudget);
  }, []);

  // Settings actions
  const updateSettings = useCallback(async (newSettings: Partial<Storage.AppSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    await Storage.saveSettings(updated);
  }, [settings]);

  // User actions
  const updateUser = useCallback(async (newUser: Storage.UserProfile) => {
    setUser(newUser);
    await Storage.saveUser(newUser);
  }, []);

  // Data actions
  const clearAllData = useCallback(async () => {
    await Storage.clearAllData();
    setTransactions([]);
    setBudget({ totalBudget: 50000, categoryBudgets: [] });
  }, []);

  const exportData = useCallback(async () => {
    return Storage.exportData();
  }, []);

  const refreshData = useCallback(async () => {
    setIsLoading(true);
    try {
      const loadedTransactions = await Storage.loadTransactions();
      setTransactions(loadedTransactions);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value: AppContextType = {
    transactions,
    budget,
    settings,
    user,
    isLoading,
    categories,
    balance,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getTransactionById,
    updateBudget,
    updateSettings,
    updateUser,
    clearAllData,
    exportData,
    refreshData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
