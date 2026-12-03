import { NextResponse, type NextRequest } from "next/server";
import { readSession } from "@/lib/session";

/*
 * Proxy（Next.js 16 以前叫 Middleware）：在請求進到頁面之前先執行。
 *
 * 這裡做「樂觀檢查」：只看 cookie 的簽章是否有效，不查資料庫（proxy 每個請求都會跑，要快）。
 * 沒登入的人在進入 /admin 前就直接被 307 導向登入頁，不會先渲染後台頁面才跳轉。
 *
 * 這只是第一道關卡、讓體驗更順，不是唯一的保護：
 * 真正的權限檢查還是在每個後台頁面、Server Action、API 裡的 requireAdmin() / getAdmin()。
 */
export async function proxy(request: NextRequest) {
  const session = await readSession();
  if (!session) {
    return NextResponse.redirect(new URL("/admin/login", request.nextUrl));
  }
  return NextResponse.next();
}

export const config = {
  // 只在 /admin 底下執行，但排除登入頁本身（否則沒登入的人永遠進不了登入頁）
  matcher: ["/admin", "/admin/((?!login).*)"],
};
