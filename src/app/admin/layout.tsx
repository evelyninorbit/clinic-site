import type { Metadata } from "next";

/*
 * /admin 底下所有頁面共用的外框。
 *
 * instant = false：後台每一頁都要讀登入 cookie、查最新資料，沒辦法預先產生靜態畫面，
 * 這裡明確告訴 Next.js「後台允許等伺服器處理完才顯示」，不用替它做即時導覽的檢查。
 * （Cache Components 預設希望每頁都有可預先產生的靜態外殼，後台不需要。）
 *
 * 寫在 layout 只涵蓋「從外面進入 /admin」這一段；後台頁面彼此切換時，
 * Next.js 會檢查目標頁面本身，所以每個後台 page 也各自加上 instant = false。
 */
export const instant = false;

export const metadata: Metadata = {
  title: "後台管理",
  // 不讓搜尋引擎收錄後台頁面
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-full flex-1 bg-warm-white text-ink">{children}</div>;
}
