import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ServiceCard from "@/components/ServiceCard";
import SectionHeading from "@/components/SectionHeading";
import { coreServiceIds, pickServices, services } from "@/data/services";

export const metadata: Metadata = { title: "服務項目" };

/** 服務項目頁（沿用 fig「商品列表頁」版型） */
export default function ServicesPage() {
  const core = pickServices(coreServiceIds);
  const others = services.filter((s) => !coreServiceIds.includes(s.id));
  // 主要服務兩欄錯落：第 1、3 張左欄，第 2、4 張右欄（右欄往下錯開 200px）
  const leftColumn = core.filter((_, i) => i % 2 === 0);
  const rightColumn = core.filter((_, i) => i % 2 === 1);

  return (
    <div className="flex flex-col gap-30 pt-10 pb-30">
      <PageHero
        photo={{ src: "/images/hero/services.jpg", alt: "診所服務" }}
        title="從日常小病到健康管理，一次照顧到位"
        description="家庭醫學、腸胃、耳鼻喉、小兒、皮膚與健康檢查，陪你面對每個階段的健康需求。"
        heightClassName="h-120"
      />

      <section aria-label="主要服務" className="mx-auto flex w-280">
        <div className="flex w-140 flex-col gap-30 pb-50">
          {leftColumn.map((service) => (
            <ServiceCard key={service.id} service={service} asLink={false} imageClassName="h-130 w-full" sizes="560px" />
          ))}
        </div>
        <div className="flex w-140 flex-col gap-30 pt-50">
          {rightColumn.map((service) => (
            <ServiceCard key={service.id} service={service} asLink={false} imageClassName="h-130 w-full" sizes="560px" />
          ))}
        </div>
      </section>

      <section className="w-full bg-warm-white">
        <div className="mx-auto flex w-280 flex-col items-center gap-10 pt-10">
          <SectionHeading>更多門診與檢查</SectionHeading>
          <div className="grid grid-cols-4 gap-x-8 gap-y-5">
            {others.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                asLink={false}
                className="w-64"
                imageClassName="h-90 w-full"
                sizes="256px"
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
