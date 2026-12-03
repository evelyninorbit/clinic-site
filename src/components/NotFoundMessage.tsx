import Link from "next/link";

/** 找不到頁面的訊息（例如文章被刪除、網址打錯），樣式沿用 Search 空狀態 */
export default function NotFoundMessage() {
  return (
    <div className="mx-auto flex w-120 flex-col gap-4 pt-20 pb-30 text-h3 font-medium text-black">
      <p>找不到這個頁面</p>
      <p>
        頁面可能已經移除，或網址有誤。可以回到
        <Link href="/articles" className="mx-1 border-b-2 border-wood transition-colors hover:text-brown">
          衛教專欄
        </Link>
        看看其他文章。
      </p>
    </div>
  );
}
