import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NotFoundMessage from "@/components/NotFoundMessage";

/**
 * 網址完全對不到任何頁面時顯示。
 * 這個檔案只套用根 layout（沒有 Header、Footer），所以要自己把 Header、Footer 放進來。
 */
export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <NotFoundMessage />
      </main>
      <Footer />
    </>
  );
}
