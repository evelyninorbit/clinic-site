import Image from "next/image";
import type { Photo } from "@/data/types";

type Props = {
  photo: Photo;
  /** 外框尺寸用 className 決定，例如 "h-[360px] w-full" */
  className?: string;
  /** 告訴瀏覽器這張圖實際顯示多寬，next/image 會據此挑選合適的檔案大小 */
  sizes: string;
  /** 卡片 hover 時圖片放大 104%（Interaction Principles 的 Image Hover） */
  zoomOnHover?: boolean;
  /** 首屏大圖要優先載入 */
  eager?: boolean;
};

/**
 * 等同 Figma 圖片的「Fill」：圖片填滿外框、多出來的部分裁掉。
 * 外框負責圓角與 overflow-hidden，圖片放大時才不會超出圓角。
 */
export default function CoverImage({ photo, className = "", sizes, zoomOnHover = true, eager }: Props) {
  return (
    <div className={`relative overflow-hidden rounded-lg ${className}`}>
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        className={`object-cover transition-transform duration-500 ease-out ${
          zoomOnHover ? "group-hover:scale-[1.04]" : ""
        }`}
        style={photo.position ? { objectPosition: photo.position } : undefined}
      />
    </div>
  );
}
