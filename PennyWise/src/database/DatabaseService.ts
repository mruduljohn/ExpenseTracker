import SQLite, { SQLiteDatabase } from 'react-native-sqlite-storage';
import {
  DATABASE_NAME,
  CREATE_TABLES,
  CREATE_INDEXES,
  DEFAULT_CATEGORIES,
  KNOWN_MERCHANTS,
} from './schema';

// Enable promise-based API
SQLite.enablePromise(true);

class DatabaseService {
  private db: SQLiteDatabase | null = null;
  private isInitialized = false;

  async getDatabase(): Promise<SQLiteDatabase> {
    if (this.db && this.isInitialized) {
      return this.db;
    }

    this.db = await SQLite.openDatabase({
      name: DATABASE_NAME,
      location: 'default',
    });

    await this.initializeDatabase();
    this.isInitialized = true;
    return this.db;
  }

  private async initializeDatabase(): Promise<void> {
    if (!this.db) return;

    // Create all tables
    for (const [tableName, createSQL] of Object.entries(CREATE_TABLES)) {
      await this.db.executeSql(createSQL);
      console.log(`Table ${tableName} created/verified`);
    }

    // Create indexes
    for (const indexSQL of CREATE_INDEXES) {
      await this.db.executeSql(indexSQL);
    }

    // Seed default categories if empty
    await this.seedDefaultCategories();

    // Seed known merchants if empty
    await this.seedKnownMerchants();

    console.log('Database initialized successfully');
  }

  private async seedDefaultCategories(): Promise<void> {
    if (!this.db) return;

    const [result] = await this.db.executeSql('SELECT COUNT(*) as count FROM categories');
    const count = result.rows.item(0).count;

    if (count === 0) {
      const now = Date.now();
      for (const category of DEFAULT_CATEGORIES) {
        await this.db.executeSql(
          `INSERT INTO categories (id, name, icon, color, type, is_system, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [category.id, category.name, category.icon, category.color, category.type, category.is_system, now]
        );
      }
      console.log(`Seeded ${DEFAULT_CATEGORIES.length} default categories`);
    }
  }

  private async seedKnownMerchants(): Promise<void> {
    if (!this.db) return;

    const [result] = await this.db.executeSql('SELECT COUNT(*) as count FROM merchants');
    const count = result.rows.item(0).count;

    if (count === 0) {
      const now = Date.now();
      for (const merchant of KNOWN_MERCHANTS) {
        const merchantId = `merchant_${merchant.name.toLowerCase().replace(/\s+/g, '_')}`;
        const normalizedName = merchant.name.toUpperCase();

        await this.db.executeSql(
          `INSERT INTO merchants (id, name, normalized_name, category_id, is_online, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [merchantId, merchant.name, normalizedName, merchant.category_id, merchant.is_online ? 1 : 0, now, now]
        );

        // Insert aliases
        for (const alias of merchant.aliases) {
          const aliasId = `alias_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          await this.db.executeSql(
            `INSERT OR IGNORE INTO merchant_aliases (id, merchant_id, alias)
             VALUES (?, ?, ?)`,
            [aliasId, merchantId, alias.toUpperCase()]
          );
        }
      }
      console.log(`Seeded ${KNOWN_MERCHANTS.length} known merchants`);
    }
  }

  // Generic query helper
  async query<T>(sql: string, params: any[] = []): Promise<T[]> {
    const db = await this.getDatabase();
    const [results] = await db.executeSql(sql, params);
    const rows: T[] = [];
    for (let i = 0; i < results.rows.length; i++) {
      rows.push(results.rows.item(i));
    }
    return rows;
  }

  // Generic execute helper
  async execute(sql: string, params: any[] = []): Promise<number> {
    const db = await this.getDatabase();
    const [result] = await db.executeSql(sql, params);
    return result.rowsAffected;
  }

  // Transaction support
  async transaction<T>(callback: (db: SQLiteDatabase) => Promise<T>): Promise<T> {
    const db = await this.getDatabase();
    return new Promise((resolve, reject) => {
      db.transaction(
        async (tx) => {
          try {
            const result = await callback(db);
            resolve(result);
          } catch (error) {
            reject(error);
          }
        },
        (error) => reject(error)
      );
    });
  }

  // Close database
  async close(): Promise<void> {
    if (this.db) {
      await this.db.close();
      this.db = null;
      this.isInitialized = false;
    }
  }
}

export const databaseService = new DatabaseService();
export default databaseService;
