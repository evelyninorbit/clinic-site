// 本機開發用的 PostgreSQL：用 npm 套件 embedded-postgres 啟動一個真正的 Postgres 伺服器，
// 不用另外安裝 Postgres.app 或 Docker。資料存在專案底下的 .postgres-data 資料夾。
// 上線時不會用到這支程式：正式環境改連雲端 Postgres（Neon、Supabase…），只要換 DATABASE_URL。
import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";
import path from "node:path";

const DATA_DIR = path.resolve(process.env.PG_DATA_DIR ?? ".postgres-data");
const PORT = 5433; // 避開預設的 5432，以免跟你電腦上其他 Postgres 衝突
const DB_NAME = "clinic";

const pg = new EmbeddedPostgres({
  databaseDir: DATA_DIR,
  user: "postgres",
  password: "postgres",
  port: PORT,
  persistent: true, // 關掉伺服器後資料保留
});

const firstRun = !existsSync(DATA_DIR);
if (firstRun) {
  console.log("第一次啟動：建立資料庫檔案…");
  await pg.initialise();
}
await pg.start();
if (firstRun) await pg.createDatabase(DB_NAME);

console.log(`PostgreSQL 已啟動：postgres://postgres:postgres@localhost:${PORT}/${DB_NAME}`);
console.log("這個視窗要保持開著；按 Ctrl + C 關閉資料庫。");

// 按 Ctrl + C 時先正常關閉資料庫，避免資料損毀
process.on("SIGINT", async () => {
  await pg.stop();
  process.exit(0);
});
