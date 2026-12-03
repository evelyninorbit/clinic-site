"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clinic } from "@/data/clinic";
import SearchBox from "./SearchBox";

const navItems = [
  { label: "首頁", href: "/" },
  { label: "服務項目", href: "/services" },
  { label: "衛教專欄", href: "/articles" },
];

/** 判斷選單項目是否為目前頁面；衛教專欄底下的文章內頁也算在衛教專欄 */
function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Header（fig Style Guide 6. Header）有兩種樣式：
 * - 首頁：疊在 Hero 輪播上（absolute），背景是由深到淺的半透明漸層
 * - 其他頁面：白底、下方 4px 淺灰框線
 * 要知道目前在哪一頁必須讀網址（usePathname），所以這是 Client Component。
 */
export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <header
      className={`z-20 h-25 w-full rounded-lg ${
        isHome
          ? "absolute inset-x-0 top-0 bg-[linear-gradient(to_bottom,rgba(69,69,69,0.9)_6%,rgba(120,120,120,0.7)_40%,rgba(146,146,146,0.55)_66%,rgba(171,171,171,0.35)_88%)]"
          : "relative border-b-4 border-header-line bg-white"
      }`}
    >
      <div className="mx-auto flex h-full w-276 items-center">
        {/* 正式 Logo 還沒設計，先用診所簡稱文字代替 */}
        <Link href="/" className="p-1 text-h1 font-medium text-ink">
          {clinic.shortName}
        </Link>

        <nav aria-label="主要選單" className="ml-23.25">
          <ul className="flex items-center gap-9">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  // after: 偽元素畫出 hover 底線：4px、淺木色、圓角，從中間往兩側展開
                  className="relative block text-h3 text-ink after:absolute after:inset-x-0 after:-bottom-1.5 after:h-1 after:scale-x-0 after:rounded-full after:bg-wood after:transition-transform after:duration-300 hover:after:scale-x-100"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto">
          <SearchBox />
        </div>
      </div>
    </header>
  );
}
