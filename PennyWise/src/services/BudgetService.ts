/**
 * Budget Service - Create, track, and alert for budgets
 */

import { databaseService } from '../database/DatabaseService';

export interface Budget {
  id: string;
  categoryId: string | null;
  categoryName?: string;
  categoryIcon?: string;
  categoryColor?: string;
  amount: number;
  spent: number;
  remaining: number;
  percentage: number;
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: Date;
  endDate: Date | null;
  isActive: boolean;
  alertThreshold: number;
  isOverBudget: boolean;
  isNearLimit: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface BudgetSummary {
  totalBudgeted: number;
  totalSpent: number;
  totalRemaining: number;
  overallPercentage: number;
  budgetsOverLimit: number;
  budgetsNearLimit: number;
}

class BudgetServiceClass {
  private generateId(): string {
    return `budget_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Create a new budget
   */
  async create(data: {
    categoryId?: string;
    amount: number;
    period: 'daily' | 'weekly' | 'monthly' | 'yearly';
    alertThreshold?: number;
  }): Promise<Budget | null> {
    const now = Date.now();
    const id = this.generateId();
    const startDate = this.getPeriodStartDate(data.period);

    await databaseService.execute(
      `INSERT INTO budgets (
        id, category_id, amount, period, start_date, alert_threshold,
        is_active, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        data.categoryId || null,
        data.amount,
        data.period,
        startDate.getTime(),
        data.alertThreshold || 0.8,
        1,
        now,
        now,
      ]
    );

    return this.getById(id);
  }

  /**
   * Get budget by ID with spent calculation
   */
  async getById(id: string): Promise<Budget | null> {
    const rows = await databaseService.query<any>(
      `SELECT b.*, c.name as category_name, c.icon as category_icon, c.color as category_color
       FROM budgets b
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE b.id = ?`,
      [id]
    );

    if (rows.length === 0) return null;
    return this.enrichBudgetWithSpending(rows[0]);
  }

  /**
   * Get all active budgets
   */
  async getActiveBudgets(): Promise<Budget[]> {
    const rows = await databaseService.query<any>(
      `SELECT b.*, c.name as category_name, c.icon as category_icon, c.color as category_color
       FROM budgets b
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE b.is_active = 1
       ORDER BY b.created_at DESC`
    );

    const budgets: Budget[] = [];
    for (const row of rows) {
      const budget = await this.enrichBudgetWithSpending(row);
      if (budget) budgets.push(budget);
    }

    return budgets;
  }

  /**
   * Get budget for a specific category
   */
  async getByCategoryId(categoryId: string): Promise<Budget | null> {
    const rows = await databaseService.query<any>(
      `SELECT b.*, c.name as category_name, c.icon as category_icon, c.color as category_color
       FROM budgets b
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE b.category_id = ? AND b.is_active = 1
       LIMIT 1`,
      [categoryId]
    );

    if (rows.length === 0) return null;
    return this.enrichBudgetWithSpending(rows[0]);
  }

  /**
   * Get overall budget (no category specified)
   */
  async getOverallBudget(): Promise<Budget | null> {
    const rows = await databaseService.query<any>(
      `SELECT b.*
       FROM budgets b
       WHERE b.category_id IS NULL AND b.is_active = 1
       LIMIT 1`
    );

    if (rows.length === 0) return null;
    return this.enrichBudgetWithSpending(rows[0]);
  }

  /**
   * Update a budget
   */
  async update(id: string, data: Partial<{
    amount: number;
    period: 'daily' | 'weekly' | 'monthly' | 'yearly';
    alertThreshold: number;
    isActive: boolean;
  }>): Promise<Budget | null> {
    const updates: string[] = [];
    const params: any[] = [];

    if (data.amount !== undefined) {
      updates.push('amount = ?');
      params.push(data.amount);
    }
    if (data.period !== undefined) {
      updates.push('period = ?');
      updates.push('start_date = ?');
      params.push(data.period);
      params.push(this.getPeriodStartDate(data.period).getTime());
    }
    if (data.alertThreshold !== undefined) {
      updates.push('alert_threshold = ?');
      params.push(data.alertThreshold);
    }
    if (data.isActive !== undefined) {
      updates.push('is_active = ?');
      params.push(data.isActive ? 1 : 0);
    }

    updates.push('updated_at = ?');
    params.push(Date.now());
    params.push(id);

    await databaseService.execute(
      `UPDATE budgets SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    return this.getById(id);
  }

  /**
   * Delete a budget
   */
  async delete(id: string): Promise<boolean> {
    const affected = await databaseService.execute(
      'DELETE FROM budgets WHERE id = ?',
      [id]
    );
    return affected > 0;
  }

  /**
   * Get budget summary
   */
  async getSummary(): Promise<BudgetSummary> {
    const budgets = await this.getActiveBudgets();

    const totalBudgeted = budgets.reduce((sum, b) => sum + b.amount, 0);
    const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
    const totalRemaining = totalBudgeted - totalSpent;
    const overallPercentage = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0;
    const budgetsOverLimit = budgets.filter(b => b.isOverBudget).length;
    const budgetsNearLimit = budgets.filter(b => b.isNearLimit && !b.isOverBudget).length;

    return {
      totalBudgeted,
      totalSpent,
      totalRemaining,
      overallPercentage,
      budgetsOverLimit,
      budgetsNearLimit,
    };
  }

  /**
   * Check all budgets and return alerts
   */
  async checkBudgetAlerts(): Promise<{
    budget: Budget;
    alertType: 'over' | 'near';
    message: string;
  }[]> {
    const budgets = await this.getActiveBudgets();
    const alerts: { budget: Budget; alertType: 'over' | 'near'; message: string }[] = [];

    for (const budget of budgets) {
      if (budget.isOverBudget) {
        alerts.push({
          budget,
          alertType: 'over',
          message: budget.categoryName
            ? `You've exceeded your ${budget.categoryName} budget by ₹${Math.abs(budget.remaining).toLocaleString()}`
            : `You've exceeded your overall budget by ₹${Math.abs(budget.remaining).toLocaleString()}`,
        });
      } else if (budget.isNearLimit) {
        alerts.push({
          budget,
          alertType: 'near',
          message: budget.categoryName
            ? `You've used ${budget.percentage.toFixed(0)}% of your ${budget.categoryName} budget`
            : `You've used ${budget.percentage.toFixed(0)}% of your overall budget`,
        });
      }
    }

    return alerts;
  }

  /**
   * Get spending velocity (daily burn rate)
   */
  async getSpendingVelocity(budget: Budget): Promise<{
    dailyAverage: number;
    projectedTotal: number;
    daysRemaining: number;
    willExceed: boolean;
    exceededBy: number;
  }> {
    const now = new Date();
    const periodEnd = this.getPeriodEndDate(budget.period, budget.startDate);
    const periodStart = budget.startDate;

    const daysPassed = Math.max(1, Math.floor((now.getTime() - periodStart.getTime()) / (1000 * 60 * 60 * 24)));
    const daysRemaining = Math.max(0, Math.ceil((periodEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    const totalDays = daysPassed + daysRemaining;

    const dailyAverage = budget.spent / daysPassed;
    const projectedTotal = dailyAverage * totalDays;
    const willExceed = projectedTotal > budget.amount;
    const exceededBy = willExceed ? projectedTotal - budget.amount : 0;

    return {
      dailyAverage,
      projectedTotal,
      daysRemaining,
      willExceed,
      exceededBy,
    };
  }

  /**
   * Enrich budget row with calculated spending
   */
  private async enrichBudgetWithSpending(row: any): Promise<Budget | null> {
    const period = row.period as Budget['period'];
    const startDate = new Date(row.start_date);
    const endDate = this.getPeriodEndDate(period, startDate);
    const now = new Date();

    // Adjust dates for current period
    const actualStartDate = this.getPeriodStartDate(period);
    const actualEndDate = now;

    // Calculate spent amount
    let spentQuery: string;
    let spentParams: any[];

    if (row.category_id) {
      spentQuery = `
        SELECT COALESCE(SUM(amount), 0) as spent
        FROM transactions
        WHERE category_id = ? AND type = 'expense' AND is_excluded = 0
        AND date >= ? AND date <= ?
      `;
      spentParams = [row.category_id, actualStartDate.getTime(), actualEndDate.getTime()];
    } else {
      spentQuery = `
        SELECT COALESCE(SUM(amount), 0) as spent
        FROM transactions
        WHERE type = 'expense' AND is_excluded = 0
        AND date >= ? AND date <= ?
      `;
      spentParams = [actualStartDate.getTime(), actualEndDate.getTime()];
    }

    const spentRows = await databaseService.query<any>(spentQuery, spentParams);
    const spent = spentRows[0]?.spent || 0;

    const remaining = row.amount - spent;
    const percentage = row.amount > 0 ? (spent / row.amount) * 100 : 0;
    const isOverBudget = spent > row.amount;
    const isNearLimit = percentage >= (row.alert_threshold * 100);

    return {
      id: row.id,
      categoryId: row.category_id,
      categoryName: row.category_name || 'Overall',
      categoryIcon: row.category_icon || 'wallet',
      categoryColor: row.category_color || '#64748B',
      amount: row.amount,
      spent,
      remaining,
      percentage,
      period,
      startDate: actualStartDate,
      endDate: this.getPeriodEndDate(period, actualStartDate),
      isActive: row.is_active === 1,
      alertThreshold: row.alert_threshold,
      isOverBudget,
      isNearLimit,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  /**
   * Get start date for current period
   */
  private getPeriodStartDate(period: Budget['period']): Date {
    const now = new Date();
    switch (period) {
      case 'daily':
        return new Date(now.getFullYear(), now.getMonth(), now.getDate());
      case 'weekly':
        const dayOfWeek = now.getDay();
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - dayOfWeek);
        weekStart.setHours(0, 0, 0, 0);
        return weekStart;
      case 'monthly':
        return new Date(now.getFullYear(), now.getMonth(), 1);
      case 'yearly':
        return new Date(now.getFullYear(), 0, 1);
    }
  }

  /**
   * Get end date for period
   */
  private getPeriodEndDate(period: Budget['period'], startDate: Date): Date {
    const endDate = new Date(startDate);
    switch (period) {
      case 'daily':
        endDate.setDate(endDate.getDate() + 1);
        break;
      case 'weekly':
        endDate.setDate(endDate.getDate() + 7);
        break;
      case 'monthly':
        endDate.setMonth(endDate.getMonth() + 1);
        break;
      case 'yearly':
        endDate.setFullYear(endDate.getFullYear() + 1);
        break;
    }
    endDate.setMilliseconds(endDate.getMilliseconds() - 1);
    return endDate;
  }
}

export const BudgetService = new BudgetServiceClass();
export default BudgetService;
