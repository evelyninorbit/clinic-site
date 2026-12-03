import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/dal";
import { clinic } from "@/data/clinic";
import LoginForm from "@/components/admin/LoginForm";

// 後台每頁都讀登入 cookie、查最新資料，不做即時導覽檢查（說明見 app/admin/layout.tsx）
export const instant = false;

export default async function LoginPage() {
  // 已經登入的人直接進後台，不用再看到登入頁
  if (await getAdmin()) redirect("/admin");

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex w-100 flex-col gap-8 rounded-lg bg-white p-10 shadow-sm">
        <div className="flex flex-col gap-2 text-center">
          <p className="text-h3 font-medium">{clinic.shortName}</p>
          <h1 className="text-h5 text-brown">後台管理登入</h1>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
