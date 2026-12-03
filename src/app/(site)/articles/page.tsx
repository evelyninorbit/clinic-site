import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { SplitPostCard, StackedPostCard } from "@/components/PostCards";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = { title: "衛教專欄" };

/**
 * 衛教專欄（沿用 fig「生活提案專欄」版型）：第一篇大卡，之後左右交錯。
 * 文章數量由資料決定，之後診所多發一篇，這裡就自動多一張卡。
 * 文章多到一頁放不下時，再加上分頁（getPosts 已經預留 limit 參數）。
 */
export default async function ArticlesPage() {
  const [firstPost, ...otherPosts] = await getPosts();

  return (
    <div className="flex flex-col gap-30 pt-10 pb-30">
      <PageHero
        photo={{ src: "/images/hero/articles.jpg", alt: "衛教專欄" }}
        title="把健康知識，變成日常的好習慣"
        description="門診公告、疫苗資訊與常見疾病衛教，都整理在這裡。"
        heightClassName="h-120"
      />

      <div className="mx-auto flex w-280 flex-col gap-30">
        <StackedPostCard post={firstPost} imageClassName="h-83.25 w-full" sizes="1120px" />
        {otherPosts.map((post, i) => (
          <SplitPostCard key={post.slug} post={post} reverse={i % 2 === 1} />
        ))}
      </div>
    </div>
  );
}
