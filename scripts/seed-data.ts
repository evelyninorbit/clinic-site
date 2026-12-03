import type { Photo, Post, PostSection } from "../src/data/types";

/*
 * 初始文章資料：npm run db:seed 會把這 10 篇匯入資料庫（只在資料庫還沒有文章時匯入）。
 * 匯入之後，文章一律在後台 /admin 管理，這個檔案不會再被網站讀取。
 *
 * 標題、日期、分類參考一般家醫科診所的公告與衛教主題；
 * 內文都是「示意內容」，正式文章應由醫師撰寫或審閱後再發布。
 */

const PLACEHOLDER_NOTE = "【示意內容】正式文章將由診所醫師撰寫並於後台發布。";

/** 文章內圖的共用佔位圖 */
const contentImages: [Photo, Photo, Photo] = [
  { src: "/images/placeholders/content-1.jpg", alt: "文章配圖（佔位）" },
  { src: "/images/placeholders/content-2.jpg", alt: "文章配圖（佔位）" },
  { src: "/images/placeholders/content-3.jpg", alt: "文章配圖（佔位）" },
];

/** 產生兩段示意內文：只有段落標題依文章主題不同，其餘都是佔位文字 */
function placeholderSections(headings: [string, string]): PostSection[] {
  return headings.map((heading, i) => ({
    heading,
    lead: i === 0 ? "這裡會放這一段的重點摘要，讓讀者先掌握大意。" : "這裡會放第二段的重點摘要。",
    paragraphs: [
      PLACEHOLDER_NOTE,
      "這一段會說明相關的基本知識與常見狀況，文字長度大約兩到三行。",
      "最後一段會提醒什麼情況建議就醫，以及看診前可以先準備的資訊。",
    ],
    images: contentImages,
  }));
}

function cover(slug: string, alt: string): Photo {
  return { src: `/images/posts/${slug}.jpg`, alt };
}

export const posts: Post[] = [
  {
    slug: "stomach-bloating",
    title: "胃痛、胃脹一直好不了？別只當成吃太飽！",
    excerpt: "餐後胃脹、胃痛或胸口灼熱反覆出現時，不一定只是吃太多。",
    category: "衛教文章",
    publishedAt: "2026-10-22",
    cover: cover("stomach-bloating", "腸胃不適衛教文章封面"),
    sections: placeholderSections(["胃脹、胃痛常見的原因", "什麼時候該安排檢查？"]),
    relatedServiceIds: ["gastroenterology", "family-medicine", "health-checkup"],
  },
  {
    slug: "november-schedule",
    title: "十一月門診時間",
    excerpt: "十一月門診時段與醫師代診異動公告。",
    category: "最新消息",
    publishedAt: "2026-10-22",
    cover: cover("november-schedule", "十一月門診時間公告封面"),
    sections: placeholderSections(["十一月門診時段", "代診與休診異動"]),
    relatedServiceIds: ["family-medicine", "ent", "pediatrics"],
  },
  {
    slug: "flu-vaccine-before-travel",
    title: "出國前多久打流感疫苗？接種時間與自費選擇",
    excerpt: "安排出國行程時，流感疫苗的接種時間與自費選項一次整理。",
    category: "衛教文章",
    publishedAt: "2026-10-14",
    cover: cover("flu-vaccine-before-travel", "出國前流感疫苗衛教文章封面"),
    sections: placeholderSections(["出國前的接種時間安排", "公費與自費疫苗的差別"]),
    relatedServiceIds: ["vaccination", "family-medicine", "health-checkup"],
  },
  {
    slug: "flu-vaccine-for-office-workers",
    title: "上班族自費流感疫苗怎麼選？年齡、健康狀況、接種需求一次看懂",
    excerpt: "從上班族的生活型態出發，整理選擇自費流感疫苗時可以考慮的事。",
    category: "衛教文章",
    publishedAt: "2026-10-07",
    cover: cover("flu-vaccine-for-office-workers", "上班族流感疫苗衛教文章封面"),
    sections: placeholderSections(["上班族的流感風險", "選擇疫苗前可以先確認的事"]),
    relatedServiceIds: ["vaccination", "family-medicine", "corporate-checkup"],
  },
  {
    slug: "october-schedule",
    title: "十月門診時間",
    excerpt: "十月門診時段與連假期間看診安排。",
    category: "最新消息",
    publishedAt: "2026-09-22",
    cover: cover("october-schedule", "十月門診時間公告封面"),
    sections: placeholderSections(["十月門診時段", "連假期間看診安排"]),
    relatedServiceIds: ["family-medicine", "ent", "pediatrics"],
  },
  {
    slug: "pneumococcal-vaccine",
    title: "9/8 起開放公費肺炎鏈球菌疫苗接種",
    excerpt: "符合資格的民眾可預約接種公費肺炎鏈球菌疫苗。",
    category: "最新消息",
    publishedAt: "2026-08-27",
    cover: cover("pneumococcal-vaccine", "肺炎鏈球菌疫苗公告封面"),
    sections: placeholderSections(["接種對象與資格", "預約方式與當天流程"]),
    relatedServiceIds: ["vaccination", "chronic-care", "family-medicine"],
  },
  {
    slug: "endoscopy-notice",
    title: "腸胃鏡檢查注意事項",
    excerpt: "安排胃鏡、大腸鏡檢查前，飲食與用藥需要注意的事項。",
    category: "衛教文章",
    publishedAt: "2024-07-02",
    cover: cover("endoscopy-notice", "腸胃鏡檢查注意事項封面"),
    sections: placeholderSections(["檢查前的準備", "檢查後的注意事項"]),
    relatedServiceIds: ["gastroenterology", "health-checkup", "family-medicine"],
  },
  {
    slug: "osteoporosis",
    title: "認識骨質疏鬆",
    excerpt: "骨質疏鬆常在不知不覺中發生，了解風險與檢查方式。",
    category: "衛教文章",
    publishedAt: "2024-02-01",
    cover: cover("osteoporosis", "骨質疏鬆衛教文章封面"),
    sections: placeholderSections(["什麼是骨質疏鬆？", "骨質密度檢查"]),
    relatedServiceIds: ["health-checkup", "chronic-care", "nutrition"],
  },
  {
    slug: "upper-respiratory-infection",
    title: "認識上呼吸道感染",
    excerpt: "鼻子、喉嚨不舒服的常見原因，以及居家照護重點。",
    category: "衛教文章",
    publishedAt: "2023-09-05",
    cover: cover("upper-respiratory-infection", "上呼吸道感染衛教文章封面"),
    sections: placeholderSections(["上呼吸道包含哪些部位？", "居家照護與就醫時機"]),
    relatedServiceIds: ["ent", "family-medicine", "pediatrics"],
  },
  {
    slug: "diabetes",
    title: "認識糖尿病",
    excerpt: "了解血糖控制的基本觀念，以及定期追蹤的重要性。",
    category: "衛教文章",
    publishedAt: "2021-09-20",
    cover: cover("diabetes", "糖尿病衛教文章封面"),
    sections: placeholderSections(["糖尿病的基本觀念", "日常生活中的血糖管理"]),
    relatedServiceIds: ["chronic-care", "nutrition", "family-medicine"],
  },
];
