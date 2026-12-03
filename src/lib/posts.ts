import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { posts, type PostRow } from "@/db/schema";
import type { Post } from "@/data/types";

/*
 * 前台讀文章的資料存取層（Data Access Layer）。
 *
 * 之前這裡讀的是假資料陣列，現在改成查資料庫，但函式名稱、參數、回傳型別都沒變，
 * 所以首頁、衛教專欄、文章內頁、搜尋頁的程式完全不用改——這就是當初預留這一層的目的。
 *
 * 快取怎麼運作：
 * - 'use cache'：函式的回傳結果會被 Next.js 快取。網站訪客每次開頁面不會都去查資料庫，
 *   build 時也能把文章預先產生成靜態頁面。
 * - cacheTag(POSTS_TAG)：替這份快取貼上標籤 "posts"。
 * - 診所在後台儲存或刪除文章後，Server Action 會呼叫 updateTag("posts")，
 *   所有貼了這個標籤的快取立刻失效，下一次有人開頁面就會重新查資料庫，看到新內容。
 * - cacheLife("max")：沒有被 updateTag 清掉的話就盡量一直用快取，因為文章只會在後台被改。
 *
 * 為什麼是 'use cache: remote' 而不是一般的 'use cache'？
 * 一般的 'use cache' 把結果存在「這台伺服器的記憶體」裡。本機只有一台伺服器沒問題；
 * 但部署到 Vercel 後，同時可能有好幾台伺服器（function instance）在處理請求，
 * 每台各有一份記憶體快取，而且隨時會被關掉重開。這樣快取幾乎沒用，
 * 還可能出現「後台發文後，有些人看得到、有些人看不到」的情況。
 * 加上 : remote 之後，快取改存在共用的遠端快取（Vercel 上是 Runtime Cache，自動設定好），
 * 所有伺服器讀同一份，updateTag 清一次就全部生效。
 * 本機沒有遠端快取時，Next.js 會自動退回記憶體快取，開發時的行為跟原本一樣。
 */

export const POSTS_TAG = "posts";

/** 只有已發布的文章會出現在前台 */
const isPublished = eq(posts.status, "published");

/** 把資料庫的一列轉成前台用的 Post 形狀（封面拆成 cover 物件、日期保證有值） */
function toPost(row: PostRow): Post {
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    category: row.category,
    // 已發布的文章一定有日期（後台儲存時會補上），?? "" 只是讓型別成立
    publishedAt: row.publishedAt ?? "",
    cover: { src: row.coverSrc, alt: row.coverAlt },
    sections: row.sections,
    relatedServiceIds: row.relatedServiceIds,
  };
}

/** 取得已發布的文章，新到舊。limit 有給就只取前幾篇 */
export async function getPosts(options: { limit?: number } = {}): Promise<Post[]> {
  "use cache: remote";
  cacheTag(POSTS_TAG);
  cacheLife("max");

  const query = db
    .select()
    .from(posts)
    .where(isPublished)
    // 同一天發布的文章，用 id 大的（比較晚建立的）排前面
    .orderBy(desc(posts.publishedAt), desc(posts.id));
  const rows = options.limit ? await query.limit(options.limit) : await query;
  return rows.map(toPost);
}

/** 依 slug 取得單篇已發布文章，找不到（或還是草稿）回傳 null，頁面再決定顯示 404 */
export async function getPostBySlug(slug: string): Promise<Post | null> {
  "use cache: remote";
  cacheTag(POSTS_TAG);
  cacheLife("max");

  const [row] = await db
    .select()
    .from(posts)
    .where(and(eq(posts.slug, slug), isPublished))
    .limit(1);
  return row ? toPost(row) : null;
}

/** 相關文章：優先挑同分類的，排除自己，最多 limit 篇 */
export async function getRelatedPosts(post: Post, limit = 2): Promise<Post[]> {
  const others = (await getPosts()).filter((p) => p.slug !== post.slug);
  const sameCategory = others.filter((p) => p.category === post.category);
  const rest = others.filter((p) => p.category !== post.category);
  return [...sameCategory, ...rest].slice(0, limit);
}

/**
 * 搜尋：比對標題、摘要、分類、段落標題（不分大小寫）。
 * 文章數量少（幾十～幾百篇），直接拿快取裡的全部文章用 JavaScript 篩選就夠快，
 * 也不用每次搜尋都查資料庫。文章多到上千篇時，再改成資料庫的全文搜尋。
 */
export async function searchPosts(keyword: string): Promise<Post[]> {
  const k = keyword.toLowerCase();
  return (await getPosts()).filter((p) =>
    [p.title, p.excerpt, p.category, ...p.sections.map((s) => s.heading)].some((field) =>
      field.toLowerCase().includes(k),
    ),
  );
}
