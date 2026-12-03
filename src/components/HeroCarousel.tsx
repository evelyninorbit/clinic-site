"use client";

import Image from "next/image";
import { useState } from "react";
import type { Photo } from "@/data/types";
import CoverImage from "./CoverImage";

/**
 * 首頁 Hero 輪播（Style Guide 8. Hero Section 1）。
 *
 * 做法：所有圖片排成一條橫向的「軌道」，每張寬 100%；
 * 切換時只改 translateX(-目前索引 × 100%)，外框 overflow-hidden 把其他張藏起來。
 * 這樣只需要一個 state（目前第幾張），動畫交給 CSS transition。
 */
export default function HeroCarousel({ slides }: { slides: Photo[] }) {
  const [current, setCurrent] = useState(0);
  const total = slides.length;

  // 用 % 取餘數讓頭尾相接：最後一張按「下一張」會回到第一張，第一張按「上一張」會到最後一張
  const goTo = (index: number) => setCurrent((index + total) % total);

  return (
    <section aria-roledescription="carousel" aria-label="主視覺" className="flex flex-col items-center gap-8">
      <div className="relative h-230 w-full overflow-hidden rounded-lg">
        <div
          className="flex h-full transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {slides.map((photo, i) => (
            <div
              key={i}
              className="h-full w-full shrink-0"
              aria-roledescription="slide"
              aria-label={`第 ${i + 1} 張，共 ${total} 張`}
              aria-hidden={i !== current}
            >
              <CoverImage
                photo={photo}
                className="size-full"
                sizes="100vw"
                zoomOnHover={false}
                eager={i === 0}
              />
            </div>
          ))}
        </div>

        {/* 左右箭頭：60×120，距離左右邊 64px、垂直置中 */}
        <button
          type="button"
          onClick={() => goTo(current - 1)}
          aria-label="上一張"
          className="absolute top-1/2 left-16 -translate-y-1/2 transition-opacity hover:opacity-70"
        >
          <Image src="/icons/arrow-left.svg" alt="" width={60} height={120} />
        </button>
        <button
          type="button"
          onClick={() => goTo(current + 1)}
          aria-label="下一張"
          className="absolute top-1/2 right-16 -translate-y-1/2 transition-opacity hover:opacity-70"
        >
          <Image src="/icons/arrow-right.svg" alt="" width={60} height={120} />
        </button>
      </div>

      {/* 頁籤指示線：目前這張是墨灰色，其他是淺木色 */}
      <div className="flex gap-5">
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`切換到第 ${i + 1} 張`}
            aria-current={i === current}
            // 線本身只有 4px 高，按鈕上下加 padding 讓可點擊範圍大一點
            className="group py-2"
          >
            <span
              className={`block h-1 w-54 rounded-full transition-colors duration-300 ${
                i === current ? "bg-ink" : "bg-wood group-hover:bg-brown"
              }`}
            />
          </button>
        ))}
      </div>
    </section>
  );
}
