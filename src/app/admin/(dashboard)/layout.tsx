import Link from "next/link";
import { requireAdmin } from "@/lib/dal";
import { clinic } from "@/data/clinic";
import { logout } from "../actions";
import { secondaryButtonClass } from "@/components/admin/styles";

// 後台每頁都讀登入 cookie、查最新資料，不做即時導覽檢查（說明見 app/admin/layout.tsx）
export const instant = false;

/**
 * 登入後才看得到的後台頁面外框（文章列表、新增、編輯）。
 * (dashboard) 是 route group，不影響網址；登入頁放在外面，才不會套用到這裡的登入檢查。
 *
 * 注意：這裡的 requireAdmin() 主要是為了顯示帳號名稱。
 * layout 在頁面之間切換時不一定會重新執行，所以每個 page 和 Server Action 仍然各自檢查一次登入。
 */
export default async function DashboardLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireAdmin();

  return (
    <>
      <header className="border-b border-wood bg-white">
        <div className="mx-auto flex h-16 w-280 items-center gap-8">
          <Link href="/admin" className="text-h4 font-medium">
            {clinic.shortName}・後台
          </Link>
          <nav aria-label="後台選單" className="flex gap-6 text-base">
            <Link href="/admin" className="hover:text-brown">
              文章列表
            </Link>
            <Link href="/admin/posts/new" className="hover:text-brown">
              新增文章
            </Link>
            <Link href="/" target="_blank" className="hover:text-brown">
              查看網站 ↗
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-4 text-sm">
            <span className="text-brown">{admin.email}</span>
            {/* 登出也是 Server Action：用表單送出，不需要寫任何 JavaScript */}
            <form action={logout}>
              <button type="submit" className={secondaryButtonClass}>
                登出
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-280 py-10">{children}</main>
    </>
  );
}
