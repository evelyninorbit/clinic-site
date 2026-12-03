import Link from "next/link";
import type { Post } from "@/data/types";
import { formatDate } from "@/lib/format";
import CoverImage from "./CoverImage";
import ReadMoreLink from "./ReadMoreLink";

const postHref = (post: Post) => `/articles/${post.slug}`;

/** 「分類・日期」這行在每種卡片都會用到 */
function PostMeta({ post }: { post: Post }) {
  return (
    <p className="truncate text-h5">
      {post.category}・<time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
    </p>
  );
}

/**
 * 直式文章卡（fig「最新生活提案」的卡片）：圖片在上，標題 24px／摘要 20px／分類日期 18px。
 * 用在首頁「最新消息」和衛教專欄的第一篇。
 */
export function StackedPostCard({
  post,
  imageClassName,
  sizes,
}: {
  post: Post;
  imageClassName: string;
  sizes: string;
}) {
  return (
    <Link href={postHref(post)} className="group flex flex-col gap-2">
      <CoverImage photo={post.cover} className={imageClassName} sizes={sizes} />
      <div className="flex flex-col gap-2 px-5 text-ink transition-colors group-hover:text-brown">
        <h3 className="truncate text-h3">{post.title}</h3>
        <p className="truncate text-h4">{post.excerpt}</p>
        <PostMeta post={post} />
      </div>
    </Link>
  );
}

/**
 * 左右交錯的文章卡（fig「生活提案專欄」第 2 篇之後）：
 * 680×360 圖片＋440 寬文字區，文字區固定高度並用 justify-between，
 * Read More 永遠貼在底部，每張卡的 Read More 才會對齊。
 */
export function SplitPostCard({ post, reverse = false }: { post: Post; reverse?: boolean }) {
  return (
    // flex-row-reverse 只改變畫面上的左右順序，HTML 裡圖片仍在前面
    <article className={`group flex h-90 ${reverse ? "flex-row-reverse" : "flex-row"}`}>
      <CoverImage photo={post.cover} className="h-90 w-170 shrink-0" sizes="680px" />
      <div className="flex h-81.5 w-110 flex-col justify-between p-5 text-black">
        <div className="flex flex-col gap-3 p-5 transition-colors group-hover:text-brown">
          <h3 className="line-clamp-2 text-h3">{post.title}</h3>
          <p className="text-h4">{post.excerpt}</p>
          <PostMeta post={post} />
        </div>
        <ReadMoreLink href={postHref(post)} />
      </div>
    </article>
  );
}

/** 橫式小文章卡（fig「相關文章」）：280×244 圖片＋右側標題、摘要（最多 3 行） */
export function CompactPostCard({ post }: { post: Post }) {
  return (
    <Link href={postHref(post)} className="group flex w-135 items-center">
      <CoverImage photo={post.cover} className="h-61 w-70 shrink-0" sizes="280px" />
      <div className="flex w-65 flex-col gap-2 px-5 text-ink transition-colors group-hover:text-brown">
        <h3 className="line-clamp-2 text-h4">{post.title}</h3>
        <p className="line-clamp-3 text-h5">{post.excerpt}</p>
      </div>
    </Link>
  );
}
