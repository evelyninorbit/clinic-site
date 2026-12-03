/*
 * 初始資料：npm run db:seed
 *（副檔名 .mts 代表 ES module，才能在最外層直接使用 await）
 *
 * 1. 依 .env.local 的 ADMIN_EMAIL / ADMIN_PASSWORD 建立管理員帳號；
 *    帳號已存在時會把密碼重設成目前設定的值（忘記密碼時也用這招）。
 * 2. 資料庫裡還沒有任何文章時，匯入 seed-data.ts 的 10 篇範例文章。
 *    已經有文章就跳過，避免重複匯入或覆蓋診所自己發的文章。
 *
 * 這支程式在 Next.js 之外執行（用 tsx），所以自己建立資料庫連線，
 * 不 import src/db/index.ts（那個檔案有 "server-only"，只能在 Next.js 伺服器端使用）。
 */
import { config } from "dotenv";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import bcrypt from "bcryptjs";
import { posts as postsTable, users } from "../src/db/schema";
import { posts as seedPosts } from "./seed-data";

config({ path: ".env.local" });

// 跟 drizzle.config.ts 一樣：有直連網址（部署到 Vercel + Neon 時）就優先用直連，本機用 DATABASE_URL
const DATABASE_URL = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!DATABASE_URL) {
  console.error("請先設定 DATABASE_URL（本機寫在 .env.local；部署時在 Vercel 的 Environment Variables）");
  process.exit(1);
}

const client = postgres(DATABASE_URL, { max: 1 });
const db = drizzle(client);

/*
 * 管理員帳號：有設定 ADMIN_EMAIL / ADMIN_PASSWORD 才建立或重設。
 * 部署時這支程式每次 build 都會執行（見 package.json 的 build:vercel），
 * 所以上線後可以把 ADMIN_PASSWORD 從 Vercel 的環境變數刪掉，密碼就不會一直留在設定裡，
 * 之後的部署只會略過這一步；但資料庫裡完全沒有管理員時一定要設定，否則沒有人能登入後台。
 */
if (ADMIN_EMAIL && ADMIN_PASSWORD) {
  if (ADMIN_PASSWORD.length < 8) {
    console.error("ADMIN_PASSWORD 至少要 8 個字元");
    process.exit(1);
  }
  // bcrypt 的第二個參數 12 是「成本」：數字越大越難暴力破解，但雜湊也越慢
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await db
    .insert(users)
    .values({ email: ADMIN_EMAIL.toLowerCase(), passwordHash })
    // email 已存在時不新增，改成更新密碼（upsert）
    .onConflictDoUpdate({ target: users.email, set: { passwordHash } });
  console.log(`✓ 管理員帳號：${ADMIN_EMAIL}`);
} else {
  const admins = await db.select({ id: users.id }).from(users).limit(1);
  if (admins.length === 0) {
    console.error("資料庫還沒有管理員帳號，請設定 ADMIN_EMAIL 和 ADMIN_PASSWORD");
    process.exit(1);
  }
  console.log("✓ 沒有設定 ADMIN_EMAIL / ADMIN_PASSWORD，沿用資料庫裡現有的管理員帳號");
}

const existing = await db.select({ id: postsTable.id }).from(postsTable).limit(1);
if (existing.length > 0) {
  console.log("✓ 資料庫已經有文章，略過範例文章匯入");
} else {
  await db.insert(postsTable).values(
    seedPosts.map((p) => ({
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      category: p.category,
      status: "published" as const,
      publishedAt: p.publishedAt,
      coverSrc: p.cover.src,
      coverAlt: p.cover.alt,
      sections: p.sections,
      relatedServiceIds: p.relatedServiceIds,
    })),
  );
  console.log(`✓ 匯入 ${seedPosts.length} 篇範例文章`);
}

await client.end();
