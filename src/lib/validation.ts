import * as z from "zod";
import { services } from "@/data/services";

/*
 * 表單驗證規則（zod）。
 * 前端表單只是方便使用者，真正的把關在伺服器：Server Action 收到資料後一律用這裡的規則再檢查一次，
 * 因為任何人都可以繞過網頁、直接送出自己捏造的資料。
 */

export const loginSchema = z.object({
  email: z.email({ error: "請輸入正確的 Email" }).trim().toLowerCase(),
  password: z.string().min(1, { error: "請輸入密碼" }),
});

/**
 * 圖片路徑只接受網站自己的圖片：
 * - 本機上傳的 /uploads/… 或內建的 /images/…
 * - 部署後存在 Vercel Blob 的 https://<store id>.public.blob.vercel-storage.com/uploads/…
 * 不接受任意外部網址，避免有人把文章圖片指到來路不明的網站。
 */
const imageSrc = z
  .string()
  .regex(/^(\/(uploads|images)\/|https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/uploads\/)[\w\-./]+$/i, {
    error: "請上傳圖片",
  });

const photoSchema = z.object({
  src: imageSrc,
  alt: z.string().trim().max(100, { error: "圖片說明最多 100 字" }),
});

const sectionSchema = z.object({
  heading: z.string().trim().min(1, { error: "請填寫段落標題" }).max(60, { error: "段落標題最多 60 字" }),
  lead: z.string().trim().max(120, { error: "導言最多 120 字" }),
  /** 後台是一個多行文字框，這裡先收整段文字，存檔時再依換行切成多個段落 */
  body: z.string().trim().min(1, { error: "請填寫內文" }).max(3000, { error: "內文最多 3000 字" }),
  images: z.array(photoSchema).max(3, { error: "每段最多 3 張圖" }),
});

const serviceIds = services.map((s) => s.id) as [string, ...string[]];

export const postInputSchema = z
  .object({
    title: z.string().trim().min(1, { error: "請填寫標題" }).max(100, { error: "標題最多 100 字" }),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, { error: "請填寫網址代稱" })
      .max(80, { error: "網址代稱最多 80 字" })
      // 只允許小寫英文、數字和連字號，例如 flu-vaccine-2026；中文或空白放進網址會被編碼成一長串
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { error: "只能用小寫英文、數字和「-」，例如 flu-vaccine-2026" }),
    excerpt: z.string().trim().min(1, { error: "請填寫摘要" }).max(200, { error: "摘要最多 200 字" }),
    category: z.enum(["最新消息", "衛教文章"], { error: "請選擇分類" }),
    status: z.enum(["draft", "published"]),
    /** 空字串代表沒填；發布時沒填會自動用今天 */
    publishedAt: z.union([z.literal(""), z.iso.date({ error: "日期格式不正確" })]),
    cover: z.object({
      src: imageSrc.or(z.literal("")),
      alt: z.string().trim().max(100, { error: "封面說明最多 100 字" }),
    }),
    sections: z
      .array(sectionSchema)
      .min(1, { error: "至少要有一個段落" })
      .max(10, { error: "最多 10 個段落" }),
    relatedServiceIds: z.array(z.enum(serviceIds)).max(3, { error: "相關服務最多選 3 項" }),
  })
  // 草稿可以先不放封面；要發布時封面一定要有，因為列表卡片和文章頁都需要
  .refine((v) => v.status === "draft" || v.cover.src !== "", {
    path: ["cover", "src"],
    error: "發布前請上傳封面圖",
  });

export type PostInput = z.input<typeof postInputSchema>;

/** 後台編輯器的表單狀態：新增文章時的預設值 */
export const emptyPostInput: PostInput = {
  title: "",
  slug: "",
  excerpt: "",
  category: "衛教文章",
  status: "draft",
  publishedAt: "",
  cover: { src: "", alt: "" },
  sections: [{ heading: "", lead: "", body: "", images: [] }],
  relatedServiceIds: [],
};

/**
 * 把 zod 的錯誤整理成 { "sections.0.heading": "請填寫段落標題" } 這種形狀，
 * 前端用同樣的路徑字串就能把錯誤顯示在對應欄位旁邊。
 */
export function toFieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    errors[key] ??= issue.message; // 同一個欄位只顯示第一個錯誤
  }
  return errors;
}
