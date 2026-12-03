import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// drizzle-kit 是獨立的指令，不會像 Next.js 一樣自動讀 .env.local，所以這裡手動載入
config({ path: ".env.local" });

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  // migration 的 SQL 檔會產生在這個資料夾，要一起 commit 進 git
  out: "./drizzle",
  dbCredentials: {
    /*
     * 建立資料表（migration）優先用「直連」網址 DATABASE_URL_UNPOOLED（Neon 連接 Vercel 時會自動提供）。
     * migration 要在同一條連線上連續執行多個步驟（交易、鎖），透過連線池可能被拆到不同連線上。
     * 本機沒有這個變數，就用一般的 DATABASE_URL。
     */
    url: (process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL)!,
  },
});
