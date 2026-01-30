import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeEventEmitter, NativeModules } from 'react-native';
import { databaseService } from '../database/DatabaseService';
import { TransactionService, Transaction } from '../services/TransactionService';
import { AnalyticsService, CategoryBreakdown, SpendingTrend } from '../services/AnalyticsService';
import { BudgetService, Budget, BudgetSummary } from '../services/BudgetService';
import { smsParser } from '../parsers/SMSParser';

const ONBOARDING_COMPLETE_KEY = '@pennywise_onboarding_complete';

interface BalanceSummary {
  totalBalance: number;
  totalExpense: number;
  totalIncome: number;
}

interface AppContextValue {
  // State
  isLoading: boolean;
  isOnboardingComplete: boolean;
  transactions: Transaction[];
  recentTransactions: Transaction[];
  balance: BalanceSummary;
  categories: CategoryBreakdown[];
  budgets: Budget[];
  budgetSummary: BudgetSummary | null;
  monthlyTrends: SpendingTrend[];

  // Actions
  completeOnboarding: () => Promise<void>;
  refreshData: () => Promise<void>;
  refreshTransactions: () => Promise<void>;
  refreshAnalytics: () => Promise<void>;
  refreshBudgets: () => Promise<void>;
  addTransaction: (data: Parameters<typeof TransactionService.create>[0]) => Promise<Transaction | null>;
  updateTransaction: (id: string, data: Partial<Transaction>) => Promise<Transaction | null>;
  deleteTransaction: (id: string) => Promise<boolean>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [balance, setBalance] = useState<BalanceSummary>({ totalBalance: 0, totalExpense: 0, totalIncome: 0 });
  const [categories, setCategories] = useState<CategoryBreakdown[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [budgetSummary, setBudgetSummary] = useState<BudgetSummary | null>(null);
  const [monthlyTrends, setMonthlyTrends] = useState<SpendingTrend[]>([]);

  // Initialize database and check onboarding status
  useEffect(() => {
    const initialize = async () => {
      try {
        // Initialize database
        await databaseService.getDatabase();

        // Check onboarding status
        const onboardingComplete = await AsyncStorage.getItem(ONBOARDING_COMPLETE_KEY);
        setIsOnboardingComplete(onboardingComplete === 'true');

        if (onboardingComplete === 'true') {
          await refreshData();
        }
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initialize();
  }, []);

  // Listen for new SMS
  useEffect(() => {
    if (!isOnboardingComplete) return;

    try {
      const SmsAndroid = NativeModules.SmsAndroid;
      if (SmsAndroid) {
        const eventEmitter = new NativeEventEmitter(SmsAndroid);

        const subscription = eventEmitter.addListener('onSMSReceived', async (sms: any) => {
          const message = {
            id: `sms_${Date.now()}`,
            address: sms.sender || sms.address || '',
            body: sms.body || sms.message || '',
            date: Date.now(),
          };

          if (smsParser.isBankSMS(message.address, message.body)) {
            const parsed = smsParser.parseTransaction(message);
            if (parsed && parsed.confidence >= 0.5) {
              await TransactionService.createFromParsedSMS(parsed, message.id);
              await refreshData();
            }
          }
        });

        return () => {
          subscription.remove();
        };
      }
    } catch (error) {
      console.log('SMS listener not available:', error);
    }
  }, [isOnboardingComplete]);

  const completeOnboarding = async () => {
    await AsyncStorage.setItem(ONBOARDING_COMPLETE_KEY, 'true');
    setIsOnboardingComplete(true);
    await refreshData();
  };

  const refreshData = useCallback(async () => {
    await Promise.all([
      refreshTransactions(),
      refreshAnalytics(),
      refreshBudgets(),
    ]);
  }, []);

  const refreshTransactions = useCallback(async () => {
    try {
      // Get all transactions for current month
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

      const allTxns = await TransactionService.getAll({
        startDate: monthStart,
        endDate: now,
      });
      setTransactions(allTxns);

      // Get recent transactions
      const recent = await TransactionService.getRecent(10);
      setRecentTransactions(recent);

      // Calculate balance
      const stats = await TransactionService.getStats(monthStart, now);
      setBalance({
        totalBalance: stats.totalIncome - stats.totalExpense,
        totalExpense: stats.totalExpense,
        totalIncome: stats.totalIncome,
      });
    } catch (error) {
      console.error('Error refreshing transactions:', error);
    }
  }, []);

  const refreshAnalytics = useCallback(async () => {
    try {
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

      // Get category breakdown
      const categoryData = await AnalyticsService.getCategoryBreakdown(monthStart, now, 'expense');
      setCategories(categoryData);

      // Get monthly trends
      const trends = await AnalyticsService.getMonthlySpending(6);
      setMonthlyTrends(trends);
    } catch (error) {
      console.error('Error refreshing analytics:', error);
    }
  }, []);

  const refreshBudgets = useCallback(async () => {
    try {
      const activeBudgets = await BudgetService.getActiveBudgets();
      setBudgets(activeBudgets);

      const summary = await BudgetService.getSummary();
      setBudgetSummary(summary);
    } catch (error) {
      console.error('Error refreshing budgets:', error);
    }
  }, []);

  const addTransaction = async (data: Parameters<typeof TransactionService.create>[0]) => {
    const result = await TransactionService.create(data);
    if (result) {
      await refreshData();
    }
    return result;
  };

  const updateTransaction = async (id: string, data: Partial<Transaction>) => {
    const result = await TransactionService.update(id, data);
    if (result) {
      await refreshData();
    }
    return result;
  };

  const deleteTransaction = async (id: string) => {
    const result = await TransactionService.delete(id);
    if (result) {
      await refreshData();
    }
    return result;
  };

  return React.createElement(
    AppContext.Provider,
    {
      value: {
        isLoading,
        isOnboardingComplete,
        transactions,
        recentTransactions,
        balance,
        categories,
        budgets,
        budgetSummary,
        monthlyTrends,
        completeOnboarding,
        refreshData,
        refreshTransactions,
        refreshAnalytics,
        refreshBudgets,
        addTransaction,
        updateTransaction,
        deleteTransaction,
      },
    },
    children
  );
};

export const useApp = (): AppContextValue => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
