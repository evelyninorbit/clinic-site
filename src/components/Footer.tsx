import Image from "next/image";
import Link from "next/link";
import { clinic } from "@/data/clinic";

const socials = [
  { label: "Facebook", icon: "/icons/square-facebook-brands-solid.png" },
  { label: "Instagram", icon: "/icons/square-instagram-brands-solid.png" },
  { label: "LINE", icon: "/icons/line-brands-solid.png" },
];

// href 為 "#" 的是目前還沒有的頁面，先佔位
const columns = [
  [
    { label: "關於我們", href: "/#about" },
    { label: "服務項目", href: "/services" },
    { label: "衛教專欄", href: "/articles" },
  ],
  [
    { label: "最新消息", href: "/#news" },
  ],
  [
    { label: "健檢預約", href: "#" },
    { label: "常見問題", href: "#" },
    { label: "隱私權政策", href: "#" },
  ],
];

/** Footer（fig Style Guide 11. Footer）：米杏色底，左邊 Logo＋社群圖示，右邊三欄連結 */
export default function Footer() {
  return (
    <footer className="w-full rounded-lg bg-beige px-45 py-8">
      <div className="mx-auto flex w-270 items-center justify-between">
        <div className="flex w-56 flex-col items-center gap-4">
          <Link href="/" className="p-1 text-h1 font-medium text-ink transition-colors hover:text-brown">
            {clinic.shortName}
          </Link>
          <ul className="flex gap-5">
            {socials.map((s) => (
              <li key={s.label}>
                <a href="#" aria-label={s.label} className="block transition-opacity hover:opacity-70">
                  <Image src={s.icon} alt="" width={56} height={56} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="頁尾選單" className="flex gap-50">
          {columns.map((items) => (
            // 欄寬從 fig 的 88px 加寬到 96px，放得下五個字的「隱私權政策」
            <ul key={items[0].label} className="flex w-24 flex-col items-center gap-3">
              {items.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="text-h5 whitespace-nowrap text-ink transition-colors hover:text-brown">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </nav>
      </div>
    </footer>
  );
}
