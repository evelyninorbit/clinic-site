import Link from "next/link";

/**
 * Text Link「Read More」：文字＋右箭頭，底下一條 2px 底線。
 *
 * 箭頭用 CSS mask 載入 fig 匯出的 arrow-read-more.svg，
 * 再用 bg-current 上色——這樣箭頭會跟著文字顏色一起在 hover 時變深棕色。
 * 如果用 <img> 放 SVG，顏色就被寫死在檔案裡，無法跟著 hover 變色。
 */
export default function ReadMoreLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="inline-flex px-5 py-1 text-black transition-colors hover:text-brown"
    >
      <span className="flex w-38 items-center gap-1 border-b-2 border-current text-h3">
        Read More
        <span
          aria-hidden
          className="inline-block h-1.5 w-6.25 bg-current [mask:url(/icons/arrow-read-more.svg)_no-repeat_center/contain]"
        />
      </span>
    </Link>
  );
}
