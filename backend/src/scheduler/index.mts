import cron from 'node-cron';
import type { DatabaseSync } from 'node:sqlite';
import { createDailySnapshot } from '../services/snapshot.mjs';

export function startScheduler(db: DatabaseSync): void {
    // 启动时立即创建一次快照
    createDailySnapshot(db).catch(console.error);

    // 每天0点执行快照
    cron.schedule('0 0 * * *', async () => {
        console.log('Running scheduled daily snapshot...');
        await createDailySnapshot(db);
    }, {
        timezone: 'Asia/Shanghai'
    });

    console.log('Daily snapshot scheduler started (runs at 00:00 Asia/Shanghai)');
}
