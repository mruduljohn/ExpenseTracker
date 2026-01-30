// Database Schema for PennyWise
// SQLite Database Structure

export const DATABASE_NAME = 'pennywise.db';
export const DATABASE_VERSION = 1;

// SQL statements for creating tables
export const CREATE_TABLES = {
  // Transactions table - core transaction data
  transactions: `
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      amount REAL NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('expense', 'income')),
      category_id TEXT,
      merchant_id TEXT,
      description TEXT,
      note TEXT,
      date INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,

      -- SMS specific fields
      source TEXT DEFAULT 'manual' CHECK (source IN ('sms', 'manual')),
      sms_id TEXT UNIQUE,
      sms_body TEXT,
      sms_sender TEXT,
      sms_date INTEGER,

      -- Bank/Account info
      account_number TEXT,
      bank_name TEXT,
      card_type TEXT,

      -- Balance after transaction (if available from SMS)
      balance_after REAL,

      -- Flags
      is_recurring INTEGER DEFAULT 0,
      is_excluded INTEGER DEFAULT 0,

      FOREIGN KEY (category_id) REFERENCES categories(id),
      FOREIGN KEY (merchant_id) REFERENCES merchants(id)
    );
  `,

  // Categories table
  categories: `
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      icon TEXT NOT NULL,
      color TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('expense', 'income', 'both')),
      is_system INTEGER DEFAULT 0,
      parent_id TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (parent_id) REFERENCES categories(id)
    );
  `,

  // Merchants table - stores merchant/payee information
  merchants: `
    CREATE TABLE IF NOT EXISTS merchants (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      normalized_name TEXT NOT NULL,
      category_id TEXT,
      logo_url TEXT,
      is_online INTEGER DEFAULT 0,
      transaction_count INTEGER DEFAULT 0,
      total_spent REAL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
  `,

  // Merchant aliases for better matching
  merchant_aliases: `
    CREATE TABLE IF NOT EXISTS merchant_aliases (
      id TEXT PRIMARY KEY,
      merchant_id TEXT NOT NULL,
      alias TEXT NOT NULL UNIQUE,
      FOREIGN KEY (merchant_id) REFERENCES merchants(id)
    );
  `,

  // Budgets table
  budgets: `
    CREATE TABLE IF NOT EXISTS budgets (
      id TEXT PRIMARY KEY,
      category_id TEXT,
      amount REAL NOT NULL,
      period TEXT NOT NULL CHECK (period IN ('daily', 'weekly', 'monthly', 'yearly')),
      start_date INTEGER NOT NULL,
      end_date INTEGER,
      is_active INTEGER DEFAULT 1,
      alert_threshold REAL DEFAULT 0.8,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
  `,

  // Accounts table (bank accounts, wallets, cash)
  accounts: `
    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('bank', 'credit_card', 'wallet', 'cash')),
      bank_name TEXT,
      account_number TEXT,
      color TEXT,
      icon TEXT,
      initial_balance REAL DEFAULT 0,
      current_balance REAL DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `,

  // SMS tracking - to avoid duplicate processing
  processed_sms: `
    CREATE TABLE IF NOT EXISTS processed_sms (
      sms_id TEXT PRIMARY KEY,
      processed_at INTEGER NOT NULL,
      status TEXT CHECK (status IN ('parsed', 'ignored', 'failed')),
      transaction_id TEXT,
      FOREIGN KEY (transaction_id) REFERENCES transactions(id)
    );
  `,

  // User settings
  settings: `
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `,

  // Recurring transactions templates
  recurring_templates: `
    CREATE TABLE IF NOT EXISTS recurring_templates (
      id TEXT PRIMARY KEY,
      amount REAL NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('expense', 'income')),
      category_id TEXT,
      merchant_id TEXT,
      description TEXT,
      frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly', 'yearly')),
      next_date INTEGER NOT NULL,
      is_active INTEGER DEFAULT 1,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (category_id) REFERENCES categories(id),
      FOREIGN KEY (merchant_id) REFERENCES merchants(id)
    );
  `,
};

// Indexes for better query performance
export const CREATE_INDEXES = [
  'CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);',
  'CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category_id);',
  'CREATE INDEX IF NOT EXISTS idx_transactions_merchant ON transactions(merchant_id);',
  'CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);',
  'CREATE INDEX IF NOT EXISTS idx_transactions_source ON transactions(source);',
  'CREATE INDEX IF NOT EXISTS idx_merchants_normalized ON merchants(normalized_name);',
  'CREATE INDEX IF NOT EXISTS idx_budgets_category ON budgets(category_id);',
  'CREATE INDEX IF NOT EXISTS idx_budgets_active ON budgets(is_active);',
];

// Default categories
export const DEFAULT_CATEGORIES = [
  // Expense categories
  { id: 'cat_shopping', name: 'Shopping', icon: 'shopping-bag', color: '#06B6D4', type: 'expense', is_system: 1 },
  { id: 'cat_food', name: 'Food & Dining', icon: 'utensils', color: '#F59E0B', type: 'expense', is_system: 1 },
  { id: 'cat_transport', name: 'Transport', icon: 'car', color: '#64748B', type: 'expense', is_system: 1 },
  { id: 'cat_entertainment', name: 'Entertainment', icon: 'film', color: '#8B5CF6', type: 'expense', is_system: 1 },
  { id: 'cat_bills', name: 'Bills & Utilities', icon: 'file-text', color: '#EC4899', type: 'expense', is_system: 1 },
  { id: 'cat_health', name: 'Health', icon: 'heart', color: '#EF4444', type: 'expense', is_system: 1 },
  { id: 'cat_education', name: 'Education', icon: 'book', color: '#3B82F6', type: 'expense', is_system: 1 },
  { id: 'cat_travel', name: 'Travel', icon: 'plane', color: '#14B8A6', type: 'expense', is_system: 1 },
  { id: 'cat_groceries', name: 'Groceries', icon: 'shopping-cart', color: '#22C55E', type: 'expense', is_system: 1 },
  { id: 'cat_personal', name: 'Personal Care', icon: 'user', color: '#F472B6', type: 'expense', is_system: 1 },
  { id: 'cat_investment', name: 'Investment', icon: 'trending-up', color: '#10B981', type: 'expense', is_system: 1 },
  { id: 'cat_insurance', name: 'Insurance', icon: 'shield', color: '#6366F1', type: 'expense', is_system: 1 },
  { id: 'cat_emi', name: 'EMI & Loans', icon: 'credit-card', color: '#F97316', type: 'expense', is_system: 1 },
  { id: 'cat_subscription', name: 'Subscriptions', icon: 'repeat', color: '#A855F7', type: 'expense', is_system: 1 },
  { id: 'cat_cash_withdrawal', name: 'Cash Withdrawal', icon: 'dollar-sign', color: '#78716C', type: 'expense', is_system: 1 },
  { id: 'cat_transfer', name: 'Transfer', icon: 'send', color: '#0EA5E9', type: 'both', is_system: 1 },
  { id: 'cat_other_expense', name: 'Other', icon: 'more-horizontal', color: '#94A3B8', type: 'expense', is_system: 1 },

  // Income categories
  { id: 'cat_salary', name: 'Salary', icon: 'briefcase', color: '#22C55E', type: 'income', is_system: 1 },
  { id: 'cat_freelance', name: 'Freelance', icon: 'laptop', color: '#06B6D4', type: 'income', is_system: 1 },
  { id: 'cat_business', name: 'Business', icon: 'building', color: '#8B5CF6', type: 'income', is_system: 1 },
  { id: 'cat_interest', name: 'Interest', icon: 'percent', color: '#F59E0B', type: 'income', is_system: 1 },
  { id: 'cat_dividend', name: 'Dividend', icon: 'bar-chart', color: '#10B981', type: 'income', is_system: 1 },
  { id: 'cat_refund', name: 'Refund', icon: 'rotate-ccw', color: '#3B82F6', type: 'income', is_system: 1 },
  { id: 'cat_cashback', name: 'Cashback', icon: 'gift', color: '#EC4899', type: 'income', is_system: 1 },
  { id: 'cat_other_income', name: 'Other Income', icon: 'plus-circle', color: '#94A3B8', type: 'income', is_system: 1 },
];

// Known merchants for auto-categorization
export const KNOWN_MERCHANTS = [
  // Food & Dining
  { name: 'Swiggy', aliases: ['SWIGGY', 'BUNDL TECHNOLOGIES'], category_id: 'cat_food', is_online: 1 },
  { name: 'Zomato', aliases: ['ZOMATO', 'ZOMATO PRIVATE'], category_id: 'cat_food', is_online: 1 },
  { name: 'Dominos', aliases: ['DOMINOS', 'JUBILANT FOOD'], category_id: 'cat_food', is_online: 1 },
  { name: 'McDonalds', aliases: ['MCDONALDS', 'MCD'], category_id: 'cat_food', is_online: 0 },
  { name: 'Starbucks', aliases: ['STARBUCKS', 'TATA STARBUCKS'], category_id: 'cat_food', is_online: 0 },
  { name: 'KFC', aliases: ['KFC', 'KENTUCKY'], category_id: 'cat_food', is_online: 0 },
  { name: 'Pizza Hut', aliases: ['PIZZA HUT', 'PIZZAHUT'], category_id: 'cat_food', is_online: 0 },

  // Shopping
  { name: 'Amazon', aliases: ['AMAZON', 'AMZN', 'AMZ'], category_id: 'cat_shopping', is_online: 1 },
  { name: 'Flipkart', aliases: ['FLIPKART', 'FLIP'], category_id: 'cat_shopping', is_online: 1 },
  { name: 'Myntra', aliases: ['MYNTRA'], category_id: 'cat_shopping', is_online: 1 },
  { name: 'Ajio', aliases: ['AJIO'], category_id: 'cat_shopping', is_online: 1 },
  { name: 'Nykaa', aliases: ['NYKAA', 'FSN ECOMMERCE'], category_id: 'cat_personal', is_online: 1 },
  { name: 'Big Basket', aliases: ['BIGBASKET', 'BIG BASKET'], category_id: 'cat_groceries', is_online: 1 },
  { name: 'Blinkit', aliases: ['BLINKIT', 'GROFERS'], category_id: 'cat_groceries', is_online: 1 },
  { name: 'Zepto', aliases: ['ZEPTO'], category_id: 'cat_groceries', is_online: 1 },
  { name: 'DMart', aliases: ['DMART', 'D MART', 'AVENUE SUPERMARTS'], category_id: 'cat_groceries', is_online: 0 },

  // Transport
  { name: 'Uber', aliases: ['UBER'], category_id: 'cat_transport', is_online: 1 },
  { name: 'Ola', aliases: ['OLA', 'ANI TECHNOLOGIES'], category_id: 'cat_transport', is_online: 1 },
  { name: 'Rapido', aliases: ['RAPIDO'], category_id: 'cat_transport', is_online: 1 },
  { name: 'IRCTC', aliases: ['IRCTC'], category_id: 'cat_travel', is_online: 1 },
  { name: 'MakeMyTrip', aliases: ['MAKEMYTRIP', 'MMT'], category_id: 'cat_travel', is_online: 1 },
  { name: 'Petrol Pump', aliases: ['HP PETROL', 'INDIAN OIL', 'BPCL', 'HPCL', 'IOCL', 'BHARAT PETROLEUM'], category_id: 'cat_transport', is_online: 0 },

  // Bills & Utilities
  { name: 'Jio', aliases: ['JIO', 'RELIANCE JIO'], category_id: 'cat_bills', is_online: 1 },
  { name: 'Airtel', aliases: ['AIRTEL', 'BHARTI AIRTEL'], category_id: 'cat_bills', is_online: 1 },
  { name: 'Vi', aliases: ['VI ', 'VODAFONE', 'IDEA'], category_id: 'cat_bills', is_online: 1 },
  { name: 'Electricity', aliases: ['ELECTRICITY', 'BESCOM', 'TATA POWER', 'ADANI ELECTRICITY', 'MSEDCL'], category_id: 'cat_bills', is_online: 1 },

  // Entertainment
  { name: 'Netflix', aliases: ['NETFLIX'], category_id: 'cat_subscription', is_online: 1 },
  { name: 'Amazon Prime', aliases: ['PRIME VIDEO', 'AMAZON PRIME'], category_id: 'cat_subscription', is_online: 1 },
  { name: 'Hotstar', aliases: ['HOTSTAR', 'DISNEY'], category_id: 'cat_subscription', is_online: 1 },
  { name: 'Spotify', aliases: ['SPOTIFY'], category_id: 'cat_subscription', is_online: 1 },
  { name: 'YouTube', aliases: ['YOUTUBE', 'GOOGLE YOUTUBE'], category_id: 'cat_subscription', is_online: 1 },
  { name: 'BookMyShow', aliases: ['BOOKMYSHOW', 'BMS'], category_id: 'cat_entertainment', is_online: 1 },
  { name: 'PVR', aliases: ['PVR', 'PVR CINEMAS'], category_id: 'cat_entertainment', is_online: 0 },
  { name: 'INOX', aliases: ['INOX'], category_id: 'cat_entertainment', is_online: 0 },

  // Health
  { name: 'Apollo Pharmacy', aliases: ['APOLLO', 'APOLLO PHARMACY'], category_id: 'cat_health', is_online: 0 },
  { name: 'Netmeds', aliases: ['NETMEDS'], category_id: 'cat_health', is_online: 1 },
  { name: 'PharmEasy', aliases: ['PHARMEASY'], category_id: 'cat_health', is_online: 1 },
  { name: '1mg', aliases: ['1MG', 'ONEMG'], category_id: 'cat_health', is_online: 1 },

  // Investment
  { name: 'Zerodha', aliases: ['ZERODHA'], category_id: 'cat_investment', is_online: 1 },
  { name: 'Groww', aliases: ['GROWW'], category_id: 'cat_investment', is_online: 1 },
  { name: 'Upstox', aliases: ['UPSTOX'], category_id: 'cat_investment', is_online: 1 },
];
