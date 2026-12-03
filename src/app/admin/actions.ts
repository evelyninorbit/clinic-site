"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { posts, users } from "@/db/schema";
import { requireAdmin } from "@/lib/dal";
import { todayInTaipei } from "@/lib/format";
import { POSTS_TAG } from "@/lib/posts";
import { createSession, deleteSession } from "@/lib/session";
import { loginSchema, postInputSchema, toFieldErrors } from "@/lib/validation";

/*
 * 後台的 Server Actions。
 *
 * "use server" 讓這個檔案裡 export 的函式變成 Server Action：
 * 表單送出時，瀏覽器會自動對伺服器發一個 POST 請求來執行它。
 * 對我們來說像是直接呼叫函式，但它本質上就是一支 API，所以：
 * 每個 action 都要自己檢查登入（requireAdmin），也要自己驗證收到的資料。
 */

/** 表單送出後回傳給畫面的狀態：欄位錯誤、或整體的錯誤訊息 */
export type FormState = {
  errors?: Record<string, string>;
  message?: string;
  /** 登入失敗時把輸入過的 Email 傳回去，表單重設後才不用重打 */
  email?: string;
};

// 帳號不存在時也拿這個假的雜湊跑一次 bcrypt.compare，
// 讓「帳號不存在」和「密碼錯誤」花的時間差不多，別人就無法用回應時間猜出哪些 Email 有帳號
const DUMMY_HASH = "$2b$12$UzxzCcu6YMps8yBV6DAfTucnxPXwWTNFOkCuO8Xxejym6fcAxHo7q";

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  const email = String(formData.get("email") ?? "");
  if (!parsed.success) return { errors: toFieldErrors(parsed.error), email };

  const [user] = await db.select().from(users).where(eq(users.email, parsed.data.email)).limit(1);
  const ok = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
  // 不告訴對方是「帳號錯」還是「密碼錯」，一律同一句話
  if (!user || !ok) return { message: "帳號或密碼錯誤", email };

  await createSession(user.id);
  redirect("/admin");
}

export async function logout() {
  await deleteSession();
  redirect("/admin/login");
}

/** 判斷是不是資料庫的「違反唯一限制」錯誤（Postgres 錯誤代碼 23505），用來偵測 slug 重複 */
function isUniqueViolation(err: unknown) {
  const code = (e: unknown) => (e as { code?: string } | null)?.code;
  return code(err) === "23505" || code((err as { cause?: unknown } | null)?.cause) === "23505";
}

/**
 * 新增或更新文章。
 * postId 是 null 代表新增；有數字代表編輯那一篇。
 * 編輯器用 savePost.bind(null, postId) 先把 postId 綁進去，表單送出時再補上 prev 與 formData。
 */
export async function savePost(postId: number | null, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  // 編輯器把整份表單打包成 JSON，放在名為 payload 的隱藏欄位送過來
  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get("payload") ?? ""));
  } catch {
    return { message: "資料格式錯誤，請重新整理頁面再試一次" };
  }

  const parsed = postInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: toFieldErrors(parsed.error), message: "有欄位需要修正，請看標示紅字的地方" };
  }
  const input = parsed.data;

  // 表單的形狀 → 資料庫的形狀
  const values = {
    slug: input.slug,
    title: input.title,
    excerpt: input.excerpt,
    category: input.category,
    status: input.status,
    // 要發布卻沒填日期，就用今天；草稿沒填就留空
    publishedAt: input.publishedAt || (input.status === "published" ? todayInTaipei() : null),
    coverSrc: input.cover.src,
    coverAlt: input.cover.alt || input.title, // 沒寫封面說明就用標題當替代文字
    sections: input.sections.map((s) => ({
      heading: s.heading,
      lead: s.lead || undefined,
      // 內文每一行是一個段落，空白行略過
      paragraphs: s.body
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      images: s.images.map((img) => ({ src: img.src, alt: img.alt || s.heading })),
    })),
    relatedServiceIds: input.relatedServiceIds,
  };

  try {
    if (postId === null) {
      await db.insert(posts).values(values);
    } else {
      const updated = await db.update(posts).set(values).where(eq(posts.id, postId)).returning({ id: posts.id });
      if (updated.length === 0) return { message: "找不到這篇文章，可能已經被刪除" };
    }
  } catch (err) {
    if (isUniqueViolation(err)) {
      return { errors: { slug: "這個網址代稱已經有其他文章使用，請換一個" } };
    }
    throw err; // 其他錯誤是非預期的，交給 Next.js 的錯誤頁處理
  }

  // 讓前台所有「貼了 posts 標籤」的快取失效，下一次開頁面就會讀到剛存的內容
  updateTag(POSTS_TAG);
  redirect(`/admin?saved=${encodeURIComponent(input.title)}`);
}

export async function deletePost(postId: number) {
  await requireAdmin();
  await db.delete(posts).where(eq(posts.id, postId));
  updateTag(POSTS_TAG);
  redirect("/admin?deleted=1");
}
