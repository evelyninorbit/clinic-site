import type { Metadata } from "next";
import { Suspense } from "react";
import ServiceCard from "@/components/ServiceCard";
import { CompactPostCard } from "@/components/PostCards";
import { services } from "@/data/services";
import { searchPosts } from "@/lib/posts";

export const metadata: Metadata = { title: "搜尋" };

/**
 * 搜尋關鍵字（searchParams）要等使用者送出請求才知道，
 * 而 Cache Components 會在 build 時先產生靜態 HTML，
 * 所以讀 searchParams 的部分要包在 <Suspense> 裡，等請求進來才渲染。
 */
export default function SearchPage(props: PageProps<"/search">) {
  return (
    <div className="mx-auto w-280 pt-20 pb-30">
      <Suspense fallback={<p className="text-h3 text-ink">搜尋中…</p>}>
        <SearchResults searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function SearchResults({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const { q } = await searchParams;
  const keyword = (Array.isArray(q) ? q[0] : (q ?? "")).trim();
  const k = keyword.toLowerCase();

  const posts = keyword ? await searchPosts(keyword) : [];
  // 服務也一起搜，連「涵蓋項目」都比對：搜「胃鏡」會找到腸胃科
  const matchedServices = keyword
    ? services.filter((s) => [s.name, s.summary, ...s.conditions].some((f) => f.toLowerCase().includes(k)))
    : [];

  // 空狀態（fig 5-1. Search Empty State，文字改成符合診所的說法）
  if (posts.length === 0 && matchedServices.length === 0) {
    return (
      <div className="mx-auto flex w-120 flex-col gap-4 text-h3 font-medium text-black">
        <p>找不到符合條件的內容</p>
        <p>試著調整搜尋關鍵字，或瀏覽其他衛教文章。</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-20">
      <p className="text-h3 font-medium text-black">
        「{keyword}」共找到 {posts.length + matchedServices.length} 筆結果
      </p>

      {matchedServices.length > 0 && (
        <section className="flex flex-col gap-10">
          <h2 className="text-h3 text-ink">服務項目</h2>
          <div className="grid grid-cols-3 gap-5">
            {matchedServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                className="w-90"
                imageClassName="h-90 w-full"
                sizes="360px"
              />
            ))}
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section className="flex flex-col gap-10">
          <h2 className="text-h3 text-ink">文章</h2>
          <div className="grid grid-cols-2 gap-10">
            {posts.map((post) => (
              <CompactPostCard key={post.slug} post={post} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
