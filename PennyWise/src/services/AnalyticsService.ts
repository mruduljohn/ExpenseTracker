/**
 * Analytics Service - Spending trends, forecasts, category breakdowns, merchant insights
 */

import { databaseService } from '../database/DatabaseService';

export interface DailySpending {
  date: string;
  expense: number;
  income: number;
  transactionCount: number;
}

export interface CategoryBreakdown {
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  totalAmount: number;
  transactionCount: number;
  percentage: number;
  trend: number; // Percentage change from previous period
}

export interface MerchantInsight {
  merchantId: string;
  merchantName: string;
  categoryId: string;
  categoryName: string;
  totalSpent: number;
  transactionCount: number;
  averageTransaction: number;
  lastTransaction: Date;
  frequency: string; // 'daily', 'weekly', 'monthly', 'occasional'
}

export interface SpendingTrend {
  period: string;
  expense: number;
  income: number;
  savings: number;
  savingsRate: number;
}

export interface SpendingForecast {
  predictedExpense: number;
  predictedIncome: number;
  confidence: number;
  basedOnDays: number;
}

export interface FinancialHealth {
  score: number; // 0-100
  savingsRate: number;
  expenseGrowth: number;
  incomeGrowth: number;
  topExpenseCategories: string[];
  recommendations: string[];
}

class AnalyticsServiceClass {
  /**
   * Get daily spending for a date range
   */
  async getDailySpending(startDate: Date, endDate: Date): Promise<DailySpending[]> {
    const rows = await databaseService.query<any>(
      `SELECT
        date(date/1000, 'unixepoch', 'localtime') as day,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
        COUNT(*) as transaction_count
       FROM transactions
       WHERE date >= ? AND date <= ? AND is_excluded = 0
       GROUP BY day
       ORDER BY day ASC`,
      [startDate.getTime(), endDate.getTime()]
    );

    return rows.map(row => ({
      date: row.day,
      expense: row.expense || 0,
      income: row.income || 0,
      transactionCount: row.transaction_count || 0,
    }));
  }

  /**
   * Get weekly spending trends
   */
  async getWeeklySpending(weeks: number = 4): Promise<SpendingTrend[]> {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (weeks * 7));

    const rows = await databaseService.query<any>(
      `SELECT
        strftime('%Y-W%W', date/1000, 'unixepoch', 'localtime') as week,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income
       FROM transactions
       WHERE date >= ? AND date <= ? AND is_excluded = 0
       GROUP BY week
       ORDER BY week ASC`,
      [startDate.getTime(), endDate.getTime()]
    );

    return rows.map(row => {
      const savings = (row.income || 0) - (row.expense || 0);
      const savingsRate = row.income > 0 ? (savings / row.income) * 100 : 0;
      return {
        period: row.week,
        expense: row.expense || 0,
        income: row.income || 0,
        savings,
        savingsRate,
      };
    });
  }

  /**
   * Get monthly spending trends
   */
  async getMonthlySpending(months: number = 6): Promise<SpendingTrend[]> {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const rows = await databaseService.query<any>(
      `SELECT
        strftime('%Y-%m', date/1000, 'unixepoch', 'localtime') as month,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income
       FROM transactions
       WHERE date >= ? AND date <= ? AND is_excluded = 0
       GROUP BY month
       ORDER BY month ASC`,
      [startDate.getTime(), endDate.getTime()]
    );

    return rows.map(row => {
      const savings = (row.income || 0) - (row.expense || 0);
      const savingsRate = row.income > 0 ? (savings / row.income) * 100 : 0;
      return {
        period: row.month,
        expense: row.expense || 0,
        income: row.income || 0,
        savings,
        savingsRate,
      };
    });
  }

  /**
   * Get category breakdown for a period
   */
  async getCategoryBreakdown(
    startDate: Date,
    endDate: Date,
    type: 'expense' | 'income' = 'expense'
  ): Promise<CategoryBreakdown[]> {
    // Current period
    const currentRows = await databaseService.query<any>(
      `SELECT
        c.id as category_id,
        c.name as category_name,
        c.icon as category_icon,
        c.color as category_color,
        SUM(t.amount) as total_amount,
        COUNT(t.id) as transaction_count
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.date >= ? AND t.date <= ? AND t.type = ? AND t.is_excluded = 0
       GROUP BY c.id
       ORDER BY total_amount DESC`,
      [startDate.getTime(), endDate.getTime(), type]
    );

    // Calculate previous period for trend
    const periodLength = endDate.getTime() - startDate.getTime();
    const prevStartDate = new Date(startDate.getTime() - periodLength);
    const prevEndDate = new Date(startDate.getTime() - 1);

    const prevRows = await databaseService.query<any>(
      `SELECT
        c.id as category_id,
        SUM(t.amount) as total_amount
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.date >= ? AND t.date <= ? AND t.type = ? AND t.is_excluded = 0
       GROUP BY c.id`,
      [prevStartDate.getTime(), prevEndDate.getTime(), type]
    );

    const prevMap = new Map(prevRows.map(r => [r.category_id, r.total_amount || 0]));
    const totalAmount = currentRows.reduce((sum, row) => sum + (row.total_amount || 0), 0);

    return currentRows.map(row => {
      const prevAmount = prevMap.get(row.category_id) || 0;
      const trend = prevAmount > 0 ? ((row.total_amount - prevAmount) / prevAmount) * 100 : 0;

      return {
        categoryId: row.category_id,
        categoryName: row.category_name,
        categoryIcon: row.category_icon,
        categoryColor: row.category_color,
        totalAmount: row.total_amount || 0,
        transactionCount: row.transaction_count || 0,
        percentage: totalAmount > 0 ? (row.total_amount / totalAmount) * 100 : 0,
        trend,
      };
    });
  }

  /**
   * Get top spending categories
   */
  async getTopCategories(
    startDate: Date,
    endDate: Date,
    limit: number = 5
  ): Promise<CategoryBreakdown[]> {
    const breakdown = await this.getCategoryBreakdown(startDate, endDate, 'expense');
    return breakdown.slice(0, limit);
  }

  /**
   * Get merchant insights
   */
  async getMerchantInsights(
    startDate: Date,
    endDate: Date,
    limit: number = 10
  ): Promise<MerchantInsight[]> {
    const rows = await databaseService.query<any>(
      `SELECT
        m.id as merchant_id,
        m.name as merchant_name,
        c.id as category_id,
        c.name as category_name,
        SUM(t.amount) as total_spent,
        COUNT(t.id) as transaction_count,
        AVG(t.amount) as avg_transaction,
        MAX(t.date) as last_transaction
       FROM transactions t
       JOIN merchants m ON t.merchant_id = m.id
       JOIN categories c ON t.category_id = c.id
       WHERE t.date >= ? AND t.date <= ? AND t.type = 'expense' AND t.is_excluded = 0
       GROUP BY m.id
       ORDER BY total_spent DESC
       LIMIT ?`,
      [startDate.getTime(), endDate.getTime(), limit]
    );

    return rows.map(row => {
      // Calculate frequency based on transaction count and period
      const periodDays = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
      const avgDaysBetween = periodDays / (row.transaction_count || 1);
      let frequency: string;
      if (avgDaysBetween <= 2) frequency = 'daily';
      else if (avgDaysBetween <= 10) frequency = 'weekly';
      else if (avgDaysBetween <= 35) frequency = 'monthly';
      else frequency = 'occasional';

      return {
        merchantId: row.merchant_id,
        merchantName: row.merchant_name,
        categoryId: row.category_id,
        categoryName: row.category_name,
        totalSpent: row.total_spent || 0,
        transactionCount: row.transaction_count || 0,
        averageTransaction: row.avg_transaction || 0,
        lastTransaction: new Date(row.last_transaction),
        frequency,
      };
    });
  }

  /**
   * Forecast spending for rest of month
   */
  async forecastMonthlySpending(): Promise<SpendingForecast> {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const dayOfMonth = now.getDate();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const remainingDays = daysInMonth - dayOfMonth;

    // Get spending so far this month
    const currentStats = await databaseService.query<any>(
      `SELECT
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income
       FROM transactions
       WHERE date >= ? AND date <= ? AND is_excluded = 0`,
      [monthStart.getTime(), now.getTime()]
    );

    const currentExpense = currentStats[0]?.expense || 0;
    const currentIncome = currentStats[0]?.income || 0;

    // Get historical average for remaining days
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthSameDay = new Date(now.getFullYear(), now.getMonth() - 1, dayOfMonth);
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    const historicalStats = await databaseService.query<any>(
      `SELECT
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income
       FROM transactions
       WHERE date >= ? AND date <= ? AND is_excluded = 0`,
      [prevMonthSameDay.getTime(), prevMonthEnd.getTime()]
    );

    const historicalExpense = historicalStats[0]?.expense || 0;
    const historicalIncome = historicalStats[0]?.income || 0;

    // Calculate daily averages
    const currentDailyExpense = dayOfMonth > 0 ? currentExpense / dayOfMonth : 0;
    const historicalDailyExpense = (daysInMonth - dayOfMonth) > 0 ? historicalExpense / (daysInMonth - dayOfMonth) : 0;

    // Blend current rate with historical (70% current, 30% historical)
    const blendedDailyExpense = currentDailyExpense * 0.7 + historicalDailyExpense * 0.3;

    const predictedExpense = currentExpense + (blendedDailyExpense * remainingDays);
    const predictedIncome = currentIncome + (historicalIncome * 0.5); // Assume half of historical remaining income

    return {
      predictedExpense: Math.round(predictedExpense),
      predictedIncome: Math.round(predictedIncome),
      confidence: dayOfMonth > 15 ? 0.8 : dayOfMonth > 7 ? 0.6 : 0.4,
      basedOnDays: dayOfMonth,
    };
  }

  /**
   * Calculate financial health score
   */
  async getFinancialHealth(): Promise<FinancialHealth> {
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    // This month stats
    const thisMonth = await databaseService.query<any>(
      `SELECT
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income
       FROM transactions
       WHERE date >= ? AND is_excluded = 0`,
      [thisMonthStart.getTime()]
    );

    // Last month stats
    const lastMonth = await databaseService.query<any>(
      `SELECT
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income
       FROM transactions
       WHERE date >= ? AND date <= ? AND is_excluded = 0`,
      [lastMonthStart.getTime(), lastMonthEnd.getTime()]
    );

    const currentExpense = thisMonth[0]?.expense || 0;
    const currentIncome = thisMonth[0]?.income || 0;
    const prevExpense = lastMonth[0]?.expense || 0;
    const prevIncome = lastMonth[0]?.income || 0;

    // Calculate metrics
    const savingsRate = currentIncome > 0 ? ((currentIncome - currentExpense) / currentIncome) * 100 : 0;
    const expenseGrowth = prevExpense > 0 ? ((currentExpense - prevExpense) / prevExpense) * 100 : 0;
    const incomeGrowth = prevIncome > 0 ? ((currentIncome - prevIncome) / prevIncome) * 100 : 0;

    // Get top expense categories
    const topCategories = await this.getTopCategories(thisMonthStart, now, 3);
    const topExpenseCategories = topCategories.map(c => c.categoryName);

    // Calculate health score (0-100)
    let score = 50; // Base score

    // Savings rate impact (+/- 20)
    if (savingsRate >= 30) score += 20;
    else if (savingsRate >= 20) score += 15;
    else if (savingsRate >= 10) score += 10;
    else if (savingsRate >= 0) score += 5;
    else score -= 10;

    // Expense growth impact (+/- 15)
    if (expenseGrowth <= -10) score += 15;
    else if (expenseGrowth <= 0) score += 10;
    else if (expenseGrowth <= 10) score += 0;
    else if (expenseGrowth <= 20) score -= 5;
    else score -= 15;

    // Income growth impact (+/- 15)
    if (incomeGrowth >= 20) score += 15;
    else if (incomeGrowth >= 10) score += 10;
    else if (incomeGrowth >= 0) score += 5;
    else score -= 5;

    score = Math.max(0, Math.min(100, score));

    // Generate recommendations
    const recommendations: string[] = [];
    if (savingsRate < 20) {
      recommendations.push('Try to save at least 20% of your income');
    }
    if (expenseGrowth > 10) {
      recommendations.push('Your expenses have increased significantly. Review your spending.');
    }
    if (topExpenseCategories.length > 0) {
      recommendations.push(`Your top spending is on ${topExpenseCategories[0]}. Consider setting a budget.`);
    }

    return {
      score,
      savingsRate,
      expenseGrowth,
      incomeGrowth,
      topExpenseCategories,
      recommendations,
    };
  }

  /**
   * Get spending comparison between two periods
   */
  async comparePeriods(
    period1Start: Date,
    period1End: Date,
    period2Start: Date,
    period2End: Date
  ): Promise<{
    period1: { expense: number; income: number };
    period2: { expense: number; income: number };
    expenseChange: number;
    incomeChange: number;
  }> {
    const p1 = await databaseService.query<any>(
      `SELECT
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income
       FROM transactions
       WHERE date >= ? AND date <= ? AND is_excluded = 0`,
      [period1Start.getTime(), period1End.getTime()]
    );

    const p2 = await databaseService.query<any>(
      `SELECT
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income
       FROM transactions
       WHERE date >= ? AND date <= ? AND is_excluded = 0`,
      [period2Start.getTime(), period2End.getTime()]
    );

    const period1 = { expense: p1[0]?.expense || 0, income: p1[0]?.income || 0 };
    const period2 = { expense: p2[0]?.expense || 0, income: p2[0]?.income || 0 };

    return {
      period1,
      period2,
      expenseChange: period1.expense > 0 ? ((period2.expense - period1.expense) / period1.expense) * 100 : 0,
      incomeChange: period1.income > 0 ? ((period2.income - period1.income) / period1.income) * 100 : 0,
    };
  }
}

export const AnalyticsService = new AnalyticsServiceClass();
export default AnalyticsService;
