import "server-only";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

/*
 * 資料庫連線。整個專案只有這裡建立連線，其他地方都 import { db } from "@/db"。
 *
 * "server-only"：如果有 Client Component 不小心 import 這個檔案，build 會直接報錯，
 * 避免資料庫連線字串被打包進瀏覽器端的 JavaScript。
 */

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("缺少 DATABASE_URL 環境變數，請參考 .env.example 建立 .env.local");
}

/*
 * 開發模式（npm run dev）每次存檔都會重新執行模組，
 * 如果每次都 new 一個連線，很快就會把資料庫的連線數用光。
 * 所以把連線掛在 globalThis 上，重新執行時沿用同一個。
 */
const globalForDb = globalThis as unknown as { pgClient?: ReturnType<typeof postgres> };
/*
 * prepare: false：部署時的 DATABASE_URL 是 Neon 的「連線池」網址（PgBouncer），
 * 連線池會讓多個請求輪流共用少數幾條真正的資料庫連線。
 * postgres.js 預設會在連線上建立「預先編譯的查詢」（prepared statement）重複使用，
 * 但下一個請求不一定拿到同一條連線，可能出現找不到預編譯查詢的錯誤。
 * 關掉它只會讓每次查詢多一點點解析時間，對這個網站的流量沒有感覺。
 */
const client = globalForDb.pgClient ?? postgres(url, { max: 10, prepare: false });
if (process.env.NODE_ENV !== "production") globalForDb.pgClient = client;

export const db = drizzle(client, { schema });
