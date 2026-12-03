import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { posts, type PostRow } from "@/db/schema";
import type { PostInput } from "./validation";
import { requireAdmin } from "./dal";

/*
 * 後台讀文章用的函式。和前台的 src/lib/posts.ts 分開，因為：
 * 1. 後台要看得到草稿，前台只能看到已發布
 * 2. 後台永遠要最新資料，不使用 'use cache'
 * 3. 每個函式開頭都先 requireAdmin()，沒登入的人就算呼叫到也拿不到資料
 */

/** 文章列表：全部文章（含草稿），最近更新的排最前面 */
export async function listAllPosts() {
  await requireAdmin();
  return db
    .select({
      id: posts.id,
      slug: posts.slug,
      title: posts.title,
      category: posts.category,
      status: posts.status,
      publishedAt: posts.publishedAt,
      updatedAt: posts.updatedAt,
    })
    .from(posts)
    .orderBy(desc(posts.updatedAt));
}

/** 編輯頁用：依 id 取一篇文章，轉成表單需要的形狀 */
export async function getPostForEdit(id: number): Promise<PostInput | null> {
  await requireAdmin();
  const [row] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  return row ? toFormInput(row) : null;
}

/** 資料庫的一列 → 後台表單的值（段落陣列合併回一個多行文字框） */
function toFormInput(row: PostRow): PostInput {
  return {
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    category: row.category,
    status: row.status,
    publishedAt: row.publishedAt ?? "",
    cover: { src: row.coverSrc, alt: row.coverAlt },
    sections: row.sections.map((s) => ({
      heading: s.heading,
      lead: s.lead ?? "",
      body: s.paragraphs.join("\n"),
      images: (s.images ?? []).map((img) => ({ src: img.src, alt: img.alt })),
    })),
    relatedServiceIds: row.relatedServiceIds,
  };
}
