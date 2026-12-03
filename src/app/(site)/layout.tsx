import Header from "@/components/Header";
import Footer from "@/components/Footer";

/**
 * 網站前台共用的外框：Header＋內容＋Footer。
 *
 * 資料夾名稱加括號 (site) 是 Next.js 的 route group：只用來分組，不會出現在網址裡，
 * 所以 app/(site)/services/page.tsx 的網址還是 /services。
 * 這樣前台和 /admin 後台可以各自有不同的 layout（後台不需要網站的 Header、Footer）。
 */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
