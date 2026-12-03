import NotFoundMessage from "@/components/NotFoundMessage";

/** 網站頁面裡呼叫 notFound()（例如文章不存在）時顯示；外層已經有 (site)/layout 的 Header、Footer */
export default function NotFound() {
  return <NotFoundMessage />;
}
