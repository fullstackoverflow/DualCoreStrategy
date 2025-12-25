import { createHTTPServer } from "@trpc/server/adapters/standalone";
import { initDatabase } from "./db/init.mjs";
import { createRouter } from "./router/index.mjs";
import { startScheduler } from "./scheduler/index.mjs";
import serveStatic from 'serve-static';
import cors from "cors";

// 初始化数据库
const db = initDatabase();

// 创建路由
const appRouter = createRouter(db);

// 启动定时任务
startScheduler(db);

// 启动HTTP服务器
createHTTPServer({
    middleware: process.env.NODE_ENV === "production" ? serveStatic("./public") : cors(),
    router: appRouter,
}).listen(3000);

console.log('Server started on http://localhost:3000');

export type AppRouter = typeof appRouter;