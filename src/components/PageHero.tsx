import type { Photo } from "@/data/types";
import CoverImage from "./CoverImage";

type Props = {
  photo: Photo;
  title: string;
  description: string;
  /** 商品列表頁、專欄頁是 480px；專欄內文頁是 700px */
  heightClassName: string;
};

/**
 * 分頁用的 Hero（Style Guide 8. Hero Section 2／3）：滿版圖片，
 * 左下角疊一段粗體標題＋說明（對齊 1120px 內容區，文字貼齊圖片底部）。
 */
export default function PageHero({ photo, title, description, heightClassName }: Props) {
  return (
    <section className={`relative w-full ${heightClassName}`}>
      <CoverImage photo={photo} className="size-full" sizes="100vw" zoomOnHover={false} eager />
      <div className="absolute inset-x-0 bottom-0">
        <div className="mx-auto flex w-280 flex-col gap-2 px-5 font-bold text-ink">
          <h1 className="text-h4">{title}</h1>
          <p className="text-h5">{description}</p>
        </div>
      </div>
    </section>
  );
}
