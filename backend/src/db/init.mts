import { DatabaseSync } from "node:sqlite";
import path from "path";
import fs from "fs";

export function initDatabase(): DatabaseSync {
    // 支持通过环境变量配置数据库路径
    const dbPath = process.env.DB_PATH || "database.sqlite";
    
    // 如果数据库在子目录，确保目录存在
    const dbDir = path.dirname(dbPath);
    if (dbDir !== '.' && !fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
    }
    
    const db = new DatabaseSync(dbPath);
    console.log(`Database initialized at: ${dbPath}`);

    // 初始化 targets 表
    db.exec(`
        CREATE TABLE IF NOT EXISTS targets (
            id TEXT PRIMARY KEY,
            symbol TEXT NOT NULL,
            market TEXT,
            type TEXT NOT NULL,
            currency TEXT NOT NULL,
            holdingAmount REAL NOT NULL,
            averageCost REAL NOT NULL
        )
    `);

    // 初始化 daily_snapshots 表
    db.exec(`
        CREATE TABLE IF NOT EXISTS daily_snapshots (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL UNIQUE,
            total_value_cny REAL NOT NULL,
            created_at TEXT NOT NULL
        )
    `);

    // 初始化默认现金记录
    const checkCash = db.prepare('SELECT COUNT(*) as count FROM targets WHERE type = ?');
    const cashCount = checkCash.get('Cash') as { count: number };

    if (cashCount.count === 0) {
        const insertCash = db.prepare(
            'INSERT INTO targets (id, symbol, market, type, currency, holdingAmount, averageCost) VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        // 插入人民币现金
        insertCash.run(crypto.randomUUID(), 'CASH', null, 'Cash', 'CNY', 0, 1);
        // 插入美元现金
        insertCash.run(crypto.randomUUID(), 'CASH', null, 'Cash', 'USD', 0, 1);
        // 插入港币现金
        insertCash.run(crypto.randomUUID(), 'CASH', null, 'Cash', 'HKD', 0, 1);
        console.log('Initialized default cash records (CNY, USD & HKD)');
    }

    return db;
}
