import type { Metadata } from "next";
import { clinic } from "@/data/clinic";

// 自架 Noto Sans TC 字型檔（@fontsource），只載入設計稿用到的三種字重。
// 字型檔跟著專案一起打包，不需要在 build 時連到 Google Fonts。
import "@fontsource/noto-sans-tc/400.css";
import "@fontsource/noto-sans-tc/500.css";
import "@fontsource/noto-sans-tc/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${clinic.name}｜家庭醫學科・健康檢查・疫苗接種`,
    template: `%s｜${clinic.name}`,
  },
  description: "家庭醫學、腸胃、耳鼻喉、小兒、皮膚與健康檢查，做全家人健康的第一站。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant-TW" className="h-full antialiased">
      {/*
        設計稿只有 1440px 桌機版，所以頁面最小寬度鎖在 1280px：
        內容區 1120px＋左右留白，比這更窄的視窗就橫向捲動，不會擠壞版面。
        Header、Footer 不放這裡，改放在 (site)/layout.tsx，後台 /admin 才不會出現網站的 Header。
      */}
      <body className="relative flex min-h-full min-w-7xl flex-col">{children}</body>
    </html>
  );
}
