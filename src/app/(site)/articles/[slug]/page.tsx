import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import CoverImage from "@/components/CoverImage";
import SectionHeading from "@/components/SectionHeading";
import ServiceCard from "@/components/ServiceCard";
import ReadMoreLink from "@/components/ReadMoreLink";
import { CompactPostCard } from "@/components/PostCards";
import { pickServices } from "@/data/services";
import type { Photo, PostSection } from "@/data/types";
import { formatDate } from "@/lib/format";
import { getPostBySlug, getPosts, getRelatedPosts } from "@/lib/posts";

/**
 * 文章內頁（沿用 fig「專欄內文頁」版型），網址是 /articles/文章slug。
 *
 * generateStaticParams：build 時從資料庫列出所有已發布文章的 slug，每篇都預先產生成靜態頁面。
 * 這個專案開了 Cache Components，動態路由一定要回傳至少一個 slug，否則 build 會報錯
 * （所以 build 前資料庫要先啟動，而且至少要有一篇已發布文章）。
 * build 之後診所在後台新發的文章，網址第一次被造訪時才產生，之後就會被快取。
 */
export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

/*
 * instant = false：允許「導覽到這頁時等伺服器處理完」。
 * build 時已經產生的文章是靜態頁，本來就很快；只有 build 之後才發布的新文章，
 * 第一次被開啟時要等伺服器產生頁面（之後就有快取）。這個短暫等待可以接受，
 * 所以關掉開發模式對這頁的「即時導覽」檢查，否則 npm run dev 會一直跳出提醒。
 */
export const instant = false;

/** 每篇文章的 <title> 和描述用文章自己的標題、摘要 */
export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

/**
 * 段落圖片：依張數決定排法。
 * 3 張是 fig 的排法（左邊大圖跨兩列、右邊上下兩小）；2 張左右並排；1 張滿版。
 */
function SectionImages({ images }: { images: Photo[] }) {
  if (images.length === 3) {
    return (
      <div className="grid h-70 w-248 grid-cols-2 grid-rows-2 gap-x-8 gap-y-1.5">
        <CoverImage photo={images[0]} className="row-span-2" sizes="480px" zoomOnHover={false} />
        <CoverImage photo={images[1]} sizes="480px" zoomOnHover={false} />
        <CoverImage photo={images[2]} sizes="480px" zoomOnHover={false} />
      </div>
    );
  }
  if (images.length === 2) {
    return (
      <div className="grid h-70 w-248 grid-cols-2 gap-x-8">
        {images.map((photo, i) => (
          <CoverImage key={i} photo={photo} sizes="480px" zoomOnHover={false} />
        ))}
      </div>
    );
  }
  return <CoverImage photo={images[0]} className="h-70 w-248" sizes="992px" zoomOnHover={false} />;
}

/** 一個段落：暖白色文字區塊＋下方 0～3 張圖 */
function ArticleSection({ section }: { section: PostSection }) {
  return (
    <section className="flex flex-col items-center gap-10">
      <div className="group w-full rounded-lg bg-warm-white py-25">
        <div className="flex flex-col items-center gap-8 p-5 text-center text-ink transition-colors group-hover:text-brown">
          <div className="flex flex-col gap-12">
            <h2 className="text-h1">{section.heading}</h2>
            {section.lead && <p className="text-h3">{section.lead}</p>}
          </div>
          <div className="flex flex-col gap-5">
            {/* 段落文字可能重複，所以用索引當 key（順序只會整篇一起變，不會個別移動） */}
            {section.paragraphs.map((text, i) => (
              <p key={i} className="text-h4">
                {text}
              </p>
            ))}
          </div>
        </div>
      </div>

      {section.images && section.images.length > 0 && <SectionImages images={section.images} />}
    </section>
  );
}

export default async function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  // 找不到這篇文章就顯示 404 頁面
  if (!post) notFound();

  const relatedServices = pickServices(post.relatedServiceIds);
  const relatedPosts = await getRelatedPosts(post);

  return (
    <div className="flex flex-col gap-30 pt-10 pb-30">
      <PageHero
        photo={post.cover}
        title={post.title}
        description={`${post.category}・${formatDate(post.publishedAt)}｜${post.excerpt}`}
        heightClassName="h-175"
      />

      <article className="mx-auto flex w-280 flex-col gap-30">
        {post.sections.map((section, i) => (
          <ArticleSection key={i} section={section} />
        ))}
      </article>

      {/* 相關服務（fig「相關商品推薦」） */}
      <section className="mx-auto flex w-280 flex-col gap-5">
        <div className="flex flex-col items-center gap-10 pt-10">
          <SectionHeading>相關服務</SectionHeading>
          <div className="grid grid-cols-3 gap-5">
            {relatedServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                className="w-90"
                imageClassName="h-90 w-full"
                sizes="360px"
              />
            ))}
          </div>
        </div>
        <div className="flex justify-end">
          <ReadMoreLink href="/services" />
        </div>
      </section>

      {/* 相關文章 */}
      <section className="mx-auto flex w-280 flex-col gap-5">
        <div className="flex flex-col items-center gap-10 pt-10">
          <SectionHeading>相關文章</SectionHeading>
          <div className="flex gap-10">
            {relatedPosts.map((related) => (
              <CompactPostCard key={related.slug} post={related} />
            ))}
          </div>
        </div>
        <div className="flex justify-end">
          <ReadMoreLink href="/articles" />
        </div>
      </section>
    </div>
  );
}
