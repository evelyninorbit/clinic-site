"use client";

import Form from "next/form";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * Header 右側的 Search。
 * 平常顯示「放大鏡＋Search」，點下去展開輸入框；按 Enter 送出後前往 /search?q=關鍵字。
 *
 * 用 next/form 而不是一般 <form>：action 是網址字串時，
 * 它會把輸入框的值接成 search params，並用 client-side navigation 換頁（不整頁重新載入）。
 */
export default function SearchBox() {
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // 展開後自動把游標放進輸入框
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group flex items-center p-1"
      >
        <Image src="/icons/icon-search.svg" alt="" width={28} height={28} />
        <span className="border-b-2 border-transparent p-1 text-h4 text-black transition-colors group-hover:border-black">
          搜尋
        </span>
      </button>
    );
  }

  return (
    <Form action="/search" className="flex items-center p-1" role="search">
      <button type="submit" aria-label="送出搜尋" className="shrink-0">
        <Image src="/icons/icon-search.svg" alt="" width={28} height={28} />
      </button>
      <input
        ref={inputRef}
        name="q"
        type="search"
        placeholder="搜尋文章或服務"
        aria-label="搜尋關鍵字"
        // 按 Esc 收合；輸入框沒有內容又失去焦點時也收合
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        onBlur={(e) => e.currentTarget.value === "" && setOpen(false)}
        className="ml-1 w-52 border-b-2 border-wood bg-transparent p-1 text-h4 text-black outline-none placeholder:text-ink/50 focus:border-ink"
      />
    </Form>
  );
}
