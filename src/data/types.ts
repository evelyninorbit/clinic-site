/** 一張圖片：src 對應 public/images 裡的檔案 */
export type Photo = {
  src: string;
  alt: string;
  /** CSS object-position，例如 "50% 30%"。沒設定就置中裁切 */
  position?: string;
};

/** 服務項目（服務項目頁、首頁「服務項目」區塊、文章內頁「相關服務」都用這個） */
export type Service = {
  id: string;
  name: string;
  /** 卡片上的一行說明 */
  summary: string;
  /** 涵蓋的症狀／檢查項目。目前畫面上沒顯示，但搜尋會比對這裡的文字 */
  conditions: string[];
  photo: Photo;
};

export type PostCategory = "最新消息" | "衛教文章";

/**
 * 文章內頁的一個段落，對應 fig「專欄內文頁」的一組：
 * 暖白色文字區塊（標題＋導言＋內文）＋下方最多三張圖。
 */
export type PostSection = {
  heading: string;
  lead?: string;
  paragraphs: string[];
  /**
   * 0～3 張圖。3 張時是 fig 的排法（左邊大圖、右邊上下兩小）；
   * 1 張滿版、2 張左右並排（後台允許只上傳 1、2 張，所以前台三種都要能排）。
   */
  images?: Photo[];
};

/** 文章狀態：草稿只有後台看得到，已發布才會出現在網站上 */
export type PostStatus = "draft" | "published";

/**
 * 前台用的文章資料（只有已發布的文章會變成這個形狀）。
 * 資料庫的欄位定義在 src/db/schema.ts，由 src/lib/posts.ts 轉換成這個型別。
 */
export type Post = {
  /** 網址用的代稱，例如 /articles/flu-vaccine-before-travel */
  slug: string;
  title: string;
  /** 摘要：列表卡片、Hero 副標、搜尋結果都會用到 */
  excerpt: string;
  category: PostCategory;
  /** 發布日期，ISO 格式 YYYY-MM-DD，排序用 */
  publishedAt: string;
  /** 封面圖：列表卡片和文章內頁 Hero 共用 */
  cover: Photo;
  sections: PostSection[];
  /** 文章內頁底部「相關服務」要顯示的服務 id */
  relatedServiceIds: string[];
};
