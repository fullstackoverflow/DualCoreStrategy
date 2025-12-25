import { initTRPC } from "@trpc/server";
import typia from "typia";
import type { DatabaseSync } from "node:sqlite";
import type { ExchangeInput, ExchangeResponse } from "../types/usdcny.mjs";
import { getExchangeRate } from "../utils/exchange.mjs";
import type { StockQueryInput, StockQueryOutput } from "../types/stock.mjs";
import { GetStock } from "../utils/stock.mjs";
import type { Target } from "../types/target.mjs";

const server = initTRPC.create();

export function createRouter(db: DatabaseSync) {
    return server.router({
        exchange_rate: server.procedure
            .input(typia.createAssert<ExchangeInput>())
            .output(typia.createAssert<ExchangeResponse>())
            .query(async ({ input }) => {
                return {
                    rate: await getExchangeRate(input.code)
                };
            }),
        
        // 查询每日快照数据
        dailySnapshots: server.procedure
            .output(typia.createAssert<Array<{ date: string; totalValueCny: number }>>())
            .query(async () => {
                const query = db.prepare('SELECT date, total_value_cny FROM daily_snapshots ORDER BY date ASC');
                const rows = query.all() as Array<{ date: string; total_value_cny: number }>;
                return rows.map(row => ({
                    date: row.date,
                    totalValueCny: row.total_value_cny
                }));
            }),
        
        // 清空快照数据
        resetSnapshots: server.procedure
            .output(typia.createAssert<{ success: boolean; deleted: number }>())
            .mutation(async () => {
                const deleteStmt = db.prepare('DELETE FROM daily_snapshots');
                const result = deleteStmt.run();
                console.log(`All snapshots deleted: ${result.changes} records`);
                return { success: true, deleted: Number(result.changes) };
            }),
        
        // 查询所有标的
        targets: server.procedure
            .output(typia.createAssert<Target[]>())
            .query(async () => {
                const query = db.prepare('SELECT id, symbol, market, type, currency, holdingAmount, averageCost FROM targets');
                const rows = query.all() as any[];
                return rows.map(row => ({
                    id: row.id,
                    symbol: row.symbol,
                    market: row.market || undefined,
                    type: row.type,
                    currency: row.currency,
                    holdingAmount: row.holdingAmount,
                    averageCost: row.averageCost
                })) as Target[];
            }),
        
        // 添加标的
        addTarget: server.procedure
            .input(typia.createAssert<Omit<Target, 'id'>>())
            .output(typia.createAssert<{ success: boolean; id: string }>())
            .mutation(async ({ input }) => {
                const id = crypto.randomUUID();
                const insert = db.prepare(
                    'INSERT INTO targets (id, symbol, market, type, currency, holdingAmount, averageCost) VALUES (?, ?, ?, ?, ?, ?, ?)'
                );
                insert.run(
                    id,
                    input.symbol,
                    input.market || null,
                    input.type,
                    input.currency,
                    input.holdingAmount,
                    input.averageCost
                );
                return { success: true, id };
            }),
        
        // 更新标的
        updateTarget: server.procedure
            .input(typia.createAssert<Target>())
            .output(typia.createAssert<{ success: boolean; updated: number }>())
            .mutation(async ({ input }) => {
                const update = db.prepare(
                    'UPDATE targets SET symbol = ?, market = ?, type = ?, currency = ?, holdingAmount = ?, averageCost = ? WHERE id = ?'
                );
                const result = update.run(
                    input.symbol,
                    input.market || null,
                    input.type,
                    input.currency,
                    input.holdingAmount,
                    input.averageCost,
                    input.id
                );
                return { success: true, updated: Number(result.changes) };
            }),
        
        // 删除标的
        deleteTarget: server.procedure
            .input(typia.createAssert<{ id: string }>())
            .output(typia.createAssert<{ success: boolean; deleted: number; error?: string }>())
            .mutation(async ({ input }) => {
                const checkStmt = db.prepare('SELECT type FROM targets WHERE id = ?');
                const target = checkStmt.get(input.id) as { type: string } | undefined;
                
                if (target && target.type === 'Cash') {
                    return { success: false, deleted: 0, error: '现金记录不可删除' };
                }
                
                const deleteStmt = db.prepare('DELETE FROM targets WHERE id = ?');
                const result = deleteStmt.run(input.id);
                return { success: true, deleted: Number(result.changes) };
            }),
        
        // 查询股票信息
        stock: server.procedure
            .input(typia.createAssert<StockQueryInput>())
            .output(typia.createAssert<StockQueryOutput>())
            .query(async ({ input }) => {
                const info = await GetStock(input);
                return info;
            }),
    });
}
