import type { DatabaseSync } from "node:sqlite";
import { getExchangeRate } from "../utils/exchange.mjs";

// 计算总资产（人民币计价）
export async function calculateTotalValueCNY(db: DatabaseSync): Promise<number> {
    const targets = db.prepare('SELECT currency, holdingAmount, averageCost FROM targets').all() as Array<{
        currency: string;
        holdingAmount: number;
        averageCost: number;
    }>;

    const usdCnyRate = await getExchangeRate('USDCNY');
    const hkdCnyRate = await getExchangeRate('HKDCNY');

    let total = 0;
    for (const target of targets) {
        const value = target.holdingAmount * target.averageCost;
        if (target.currency === 'CNY') {
            total += value;
        } else if (target.currency === 'USD') {
            total += value * usdCnyRate;
        } else if (target.currency === 'HKD') {
            total += value * hkdCnyRate;
        }
    }
    return total;
}

// 创建每日快照
export async function createDailySnapshot(db: DatabaseSync): Promise<void> {
    const today = new Date().toISOString().split('T')[0]!;
    const checkStmt = db.prepare('SELECT COUNT(*) as count FROM daily_snapshots WHERE date = ?');
    const existing = checkStmt.get(today) as { count: number };

    if (existing.count === 0) {
        const totalValue = await calculateTotalValueCNY(db);
        const insertStmt = db.prepare(
            'INSERT INTO daily_snapshots (date, total_value_cny, created_at) VALUES (?, ?, ?)'
        );
        insertStmt.run(today, totalValue, new Date().toISOString());
        console.log(`Daily snapshot created for ${today}: ¥${totalValue.toFixed(2)}`);
    }
}
