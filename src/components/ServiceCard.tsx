import Link from "next/link";
import type { Service } from "@/data/types";
import CoverImage from "./CoverImage";

type Props = {
  service: Service;
  /** 圖片外框的高度（寬度跟著卡片），例如 "h-90" */
  imageClassName: string;
  sizes: string;
  className?: string;
  /**
   * true：整張卡是連結，點了前往服務項目頁並捲到這張卡（首頁、文章內頁、搜尋結果用）
   * false：卡片本身就在服務項目頁上，不需要連結，改成帶 id 讓別頁可以連過來
   */
  asLink?: boolean;
};

/**
 * 服務卡（沿用 fig 的 Product Card）：圖片在上，名稱 20px、說明 18px，各自單行截斷。
 */
export default function ServiceCard({ service, imageClassName, sizes, className = "", asLink = true }: Props) {
  const content = (
    <>
      <CoverImage photo={service.photo} className={imageClassName} sizes={sizes} />
      <div className="flex flex-col gap-2 px-5 text-ink transition-colors group-hover:text-brown">
        <h3 className="truncate text-h4">{service.name}</h3>
        <p className="truncate text-h5">{service.summary}</p>
      </div>
    </>
  );

  const classes = `group flex flex-col gap-2 ${className}`;

  return asLink ? (
    <Link href={`/services#${service.id}`} className={classes}>
      {content}
    </Link>
  ) : (
    // scroll-mt-10：從別頁連到 #id 時，卡片上方留 40px，不會貼齊視窗頂端
    <article id={service.id} className={`${classes} scroll-mt-10`}>
      {content}
    </article>
  );
}
