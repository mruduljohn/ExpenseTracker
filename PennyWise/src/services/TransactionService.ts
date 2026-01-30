/**
 * Transaction Service - CRUD operations for transactions
 */

import { databaseService } from '../database/DatabaseService';
import { ParsedTransaction } from '../parsers/SMSParser';

export interface Transaction {
  id: string;
  amount: number;
  type: 'expense' | 'income';
  categoryId: string | null;
  categoryName?: string;
  categoryIcon?: string;
  categoryColor?: string;
  merchantId: string | null;
  merchantName?: string;
  description: string | null;
  note: string | null;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
  source: 'sms' | 'manual';
  smsId: string | null;
  smsBody: string | null;
  smsSender: string | null;
  accountNumber: string | null;
  bankName: string | null;
  cardType: string | null;
  balanceAfter: number | null;
  isRecurring: boolean;
  isExcluded: boolean;
}

export interface TransactionFilters {
  type?: 'expense' | 'income' | 'all';
  categoryId?: string;
  merchantId?: string;
  startDate?: Date;
  endDate?: Date;
  minAmount?: number;
  maxAmount?: number;
  source?: 'sms' | 'manual' | 'all';
  searchQuery?: string;
  limit?: number;
  offset?: number;
}

export interface TransactionStats {
  totalExpense: number;
  totalIncome: number;
  transactionCount: number;
  averageExpense: number;
  averageIncome: number;
}

class TransactionServiceClass {
  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Create a transaction from parsed SMS data
   */
  async createFromParsedSMS(parsed: ParsedTransaction, smsId: string): Promise<Transaction | null> {
    // Check if SMS already processed
    const existing = await databaseService.query<{ id: string }>(
      'SELECT id FROM transactions WHERE sms_id = ?',
      [smsId]
    );

    if (existing.length > 0) {
      console.log(`SMS ${smsId} already processed`);
      return null;
    }

    // Auto-categorize based on merchant
    let categoryId: string | null = null;
    let merchantId: string | null = null;

    if (parsed.merchant) {
      const merchantMatch = await this.findMerchant(parsed.merchant);
      if (merchantMatch) {
        merchantId = merchantMatch.id;
        categoryId = merchantMatch.category_id;
      }
    }

    // Default category if not found
    if (!categoryId) {
      if (parsed.isATM) {
        categoryId = 'cat_cash_withdrawal';
      } else if (parsed.type === 'income') {
        categoryId = 'cat_other_income';
      } else {
        categoryId = 'cat_other_expense';
      }
    }

    const now = Date.now();
    const id = this.generateId();

    await databaseService.execute(
      `INSERT INTO transactions (
        id, amount, type, category_id, merchant_id, description,
        date, created_at, updated_at, source, sms_id, sms_body,
        sms_sender, account_number, bank_name, card_type, balance_after
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        parsed.amount,
        parsed.type,
        categoryId,
        merchantId,
        parsed.merchant || null,
        parsed.date.getTime(),
        now,
        now,
        'sms',
        smsId,
        parsed.rawMessage,
        null, // smsSender - would need to pass this
        parsed.accountNumber || null,
        parsed.bankName || null,
        parsed.cardType || null,
        parsed.balanceAfter || null,
      ]
    );

    // Mark SMS as processed
    await databaseService.execute(
      `INSERT OR REPLACE INTO processed_sms (sms_id, processed_at, status, transaction_id)
       VALUES (?, ?, ?, ?)`,
      [smsId, now, 'parsed', id]
    );

    // Update merchant stats
    if (merchantId) {
      await this.updateMerchantStats(merchantId, parsed.amount, parsed.type);
    }

    return this.getById(id);
  }

  /**
   * Create a manual transaction
   */
  async create(data: {
    amount: number;
    type: 'expense' | 'income';
    categoryId: string;
    merchantId?: string;
    description?: string;
    note?: string;
    date: Date;
    accountNumber?: string;
  }): Promise<Transaction | null> {
    const now = Date.now();
    const id = this.generateId();

    await databaseService.execute(
      `INSERT INTO transactions (
        id, amount, type, category_id, merchant_id, description, note,
        date, created_at, updated_at, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        data.amount,
        data.type,
        data.categoryId,
        data.merchantId || null,
        data.description || null,
        data.note || null,
        data.date.getTime(),
        now,
        now,
        'manual',
      ]
    );

    return this.getById(id);
  }

  /**
   * Get transaction by ID
   */
  async getById(id: string): Promise<Transaction | null> {
    const rows = await databaseService.query<any>(
      `SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color,
              m.name as merchant_name
       FROM transactions t
       LEFT JOIN categories c ON t.category_id = c.id
       LEFT JOIN merchants m ON t.merchant_id = m.id
       WHERE t.id = ?`,
      [id]
    );

    if (rows.length === 0) return null;
    return this.mapRowToTransaction(rows[0]);
  }

  /**
   * Get all transactions with filters
   */
  async getAll(filters: TransactionFilters = {}): Promise<Transaction[]> {
    let sql = `
      SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color,
             m.name as merchant_name
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN merchants m ON t.merchant_id = m.id
      WHERE t.is_excluded = 0
    `;
    const params: any[] = [];

    if (filters.type && filters.type !== 'all') {
      sql += ' AND t.type = ?';
      params.push(filters.type);
    }

    if (filters.categoryId) {
      sql += ' AND t.category_id = ?';
      params.push(filters.categoryId);
    }

    if (filters.merchantId) {
      sql += ' AND t.merchant_id = ?';
      params.push(filters.merchantId);
    }

    if (filters.startDate) {
      sql += ' AND t.date >= ?';
      params.push(filters.startDate.getTime());
    }

    if (filters.endDate) {
      sql += ' AND t.date <= ?';
      params.push(filters.endDate.getTime());
    }

    if (filters.minAmount) {
      sql += ' AND t.amount >= ?';
      params.push(filters.minAmount);
    }

    if (filters.maxAmount) {
      sql += ' AND t.amount <= ?';
      params.push(filters.maxAmount);
    }

    if (filters.source && filters.source !== 'all') {
      sql += ' AND t.source = ?';
      params.push(filters.source);
    }

    if (filters.searchQuery) {
      sql += ' AND (t.description LIKE ? OR t.note LIKE ? OR m.name LIKE ?)';
      const query = `%${filters.searchQuery}%`;
      params.push(query, query, query);
    }

    sql += ' ORDER BY t.date DESC';

    if (filters.limit) {
      sql += ' LIMIT ?';
      params.push(filters.limit);
    }

    if (filters.offset) {
      sql += ' OFFSET ?';
      params.push(filters.offset);
    }

    const rows = await databaseService.query<any>(sql, params);
    return rows.map(this.mapRowToTransaction);
  }

  /**
   * Get recent transactions
   */
  async getRecent(limit: number = 10): Promise<Transaction[]> {
    return this.getAll({ limit });
  }

  /**
   * Update a transaction
   */
  async update(id: string, data: Partial<Transaction>): Promise<Transaction | null> {
    const updates: string[] = [];
    const params: any[] = [];

    if (data.amount !== undefined) {
      updates.push('amount = ?');
      params.push(data.amount);
    }
    if (data.type !== undefined) {
      updates.push('type = ?');
      params.push(data.type);
    }
    if (data.categoryId !== undefined) {
      updates.push('category_id = ?');
      params.push(data.categoryId);
    }
    if (data.merchantId !== undefined) {
      updates.push('merchant_id = ?');
      params.push(data.merchantId);
    }
    if (data.description !== undefined) {
      updates.push('description = ?');
      params.push(data.description);
    }
    if (data.note !== undefined) {
      updates.push('note = ?');
      params.push(data.note);
    }
    if (data.date !== undefined) {
      updates.push('date = ?');
      params.push(data.date.getTime());
    }
    if (data.isExcluded !== undefined) {
      updates.push('is_excluded = ?');
      params.push(data.isExcluded ? 1 : 0);
    }

    updates.push('updated_at = ?');
    params.push(Date.now());
    params.push(id);

    await databaseService.execute(
      `UPDATE transactions SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    return this.getById(id);
  }

  /**
   * Delete a transaction
   */
  async delete(id: string): Promise<boolean> {
    const affected = await databaseService.execute(
      'DELETE FROM transactions WHERE id = ?',
      [id]
    );
    return affected > 0;
  }

  /**
   * Get transaction statistics for a period
   */
  async getStats(startDate: Date, endDate: Date): Promise<TransactionStats> {
    const rows = await databaseService.query<any>(
      `SELECT
        SUM(CASE WHEN type = 'expense' AND is_excluded = 0 THEN amount ELSE 0 END) as total_expense,
        SUM(CASE WHEN type = 'income' AND is_excluded = 0 THEN amount ELSE 0 END) as total_income,
        COUNT(CASE WHEN is_excluded = 0 THEN 1 END) as transaction_count,
        AVG(CASE WHEN type = 'expense' AND is_excluded = 0 THEN amount END) as avg_expense,
        AVG(CASE WHEN type = 'income' AND is_excluded = 0 THEN amount END) as avg_income
       FROM transactions
       WHERE date >= ? AND date <= ?`,
      [startDate.getTime(), endDate.getTime()]
    );

    const row = rows[0];
    return {
      totalExpense: row.total_expense || 0,
      totalIncome: row.total_income || 0,
      transactionCount: row.transaction_count || 0,
      averageExpense: row.avg_expense || 0,
      averageIncome: row.avg_income || 0,
    };
  }

  /**
   * Find merchant by name
   */
  private async findMerchant(name: string): Promise<{ id: string; category_id: string } | null> {
    const normalizedName = name.toUpperCase().trim();

    // Check direct match
    const direct = await databaseService.query<any>(
      `SELECT id, category_id FROM merchants WHERE normalized_name LIKE ?`,
      [`%${normalizedName}%`]
    );
    if (direct.length > 0) return direct[0];

    // Check aliases
    const aliasMatch = await databaseService.query<any>(
      `SELECT m.id, m.category_id
       FROM merchants m
       JOIN merchant_aliases a ON m.id = a.merchant_id
       WHERE ? LIKE '%' || a.alias || '%'`,
      [normalizedName]
    );
    if (aliasMatch.length > 0) return aliasMatch[0];

    return null;
  }

  /**
   * Update merchant statistics
   */
  private async updateMerchantStats(merchantId: string, amount: number, type: 'expense' | 'income'): Promise<void> {
    const spent = type === 'expense' ? amount : 0;
    await databaseService.execute(
      `UPDATE merchants SET
        transaction_count = transaction_count + 1,
        total_spent = total_spent + ?,
        updated_at = ?
       WHERE id = ?`,
      [spent, Date.now(), merchantId]
    );
  }

  /**
   * Map database row to Transaction object
   */
  private mapRowToTransaction(row: any): Transaction {
    return {
      id: row.id,
      amount: row.amount,
      type: row.type,
      categoryId: row.category_id,
      categoryName: row.category_name,
      categoryIcon: row.category_icon,
      categoryColor: row.category_color,
      merchantId: row.merchant_id,
      merchantName: row.merchant_name,
      description: row.description,
      note: row.note,
      date: new Date(row.date),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      source: row.source,
      smsId: row.sms_id,
      smsBody: row.sms_body,
      smsSender: row.sms_sender,
      accountNumber: row.account_number,
      bankName: row.bank_name,
      cardType: row.card_type,
      balanceAfter: row.balance_after,
      isRecurring: row.is_recurring === 1,
      isExcluded: row.is_excluded === 1,
    };
  }

  /**
   * Import multiple parsed transactions (for initial scan)
   */
  async importFromParsedSMS(
    transactions: ParsedTransaction[],
    onProgress?: (current: number, total: number) => void
  ): Promise<{ imported: number; skipped: number }> {
    let imported = 0;
    let skipped = 0;

    for (let i = 0; i < transactions.length; i++) {
      const parsed = transactions[i];
      const smsId = `sms_${parsed.date.getTime()}_${Math.abs(parsed.amount)}`;

      const result = await this.createFromParsedSMS(parsed, smsId);
      if (result) {
        imported++;
      } else {
        skipped++;
      }

      if (onProgress) {
        onProgress(i + 1, transactions.length);
      }
    }

    return { imported, skipped };
  }
}

export const TransactionService = new TransactionServiceClass();
export default TransactionService;
