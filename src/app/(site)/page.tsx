import HeroCarousel from "@/components/HeroCarousel";
import CoverImage from "@/components/CoverImage";
import SectionHeading from "@/components/SectionHeading";
import ServiceCard from "@/components/ServiceCard";
import ReadMoreLink from "@/components/ReadMoreLink";
import { StackedPostCard } from "@/components/PostCards";
import { homeServiceIds, pickServices } from "@/data/services";
import { getPosts } from "@/lib/posts";
import type { Photo } from "@/data/types";

const heroSlides: Photo[] = [
  { src: "/images/hero/home-1.jpg", alt: "診所外觀" },
  { src: "/images/hero/home-2.jpg", alt: "候診空間" },
  { src: "/images/hero/home-3.jpg", alt: "診間" },
  { src: "/images/hero/home-4.jpg", alt: "健檢設備" },
];

const about = {
  title: "成為最了解你健康的家庭醫師",
  lines: [
    "看診不只是處理眼前的不適，",
    "更是陪你照顧往後的每一天。",
    "用耐心傾聽、用細心診察、用關心陪伴，",
    "從感冒、慢性病到健康檢查，",
    "讓這裡成為全家人健康的第一站。",
  ],
  photo: { src: "/images/about.jpg", alt: "診所環境" } satisfies Photo,
};

// async：最新消息要透過 getPosts() 取得，之後換成資料庫查詢時這裡不用改
export default async function HomePage() {
  const [firstPost, ...otherPosts] = await getPosts({ limit: 3 });
  const services = pickServices(homeServiceIds);

  return (
    // 各區塊間隔 120px（gap-30）；pb-30 是和 Footer 的距離
    <div className="flex flex-col gap-30 pb-30">
      <HeroCarousel slides={heroSlides} />

      {/* 關於我們（fig「品牌故事」） */}
      <section id="about" className="mx-auto w-280 scroll-mt-10">
        <div className="group flex items-center gap-5">
          <CoverImage photo={about.photo} className="size-125 shrink-0" sizes="500px" />
          <div className="flex w-150 flex-col items-center gap-10 text-ink transition-colors group-hover:text-brown">
            <h2 className="px-5 py-1 text-center text-h2 font-medium">{about.title}</h2>
            <p className="p-5 text-center text-h3 leading-11">
              {about.lines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
          </div>
        </div>
      </section>

      {/* 最新消息（fig「最新生活提案」）：一張大卡＋兩張並排 */}
      <section id="news" className="flex scroll-mt-10 flex-col gap-10">
        <div className="mx-auto flex w-232 flex-col items-center gap-10">
          <SectionHeading>最新消息</SectionHeading>
          <div className="w-full">
            <StackedPostCard post={firstPost} imageClassName="h-80 w-full" sizes="928px" />
          </div>
        </div>
        <div className="mx-auto grid w-280 grid-cols-2 gap-10">
          {otherPosts.map((post) => (
            <StackedPostCard key={post.slug} post={post} imageClassName="h-67.5 w-full" sizes="540px" />
          ))}
        </div>
        <div className="mx-auto flex w-280 justify-end">
          <ReadMoreLink href="/articles" />
        </div>
      </section>

      {/* 服務項目（fig「精選商品類別」）：3 欄 × 2 列 */}
      <section className="mx-auto flex w-280 flex-col items-center gap-10 pt-10">
        <SectionHeading>服務項目</SectionHeading>
        <div className="grid grid-cols-3 gap-5">
          {services.map((service) => (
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
    </div>
  );
}
