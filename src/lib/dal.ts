import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { readSession } from "./session";

/*
 * 後台的權限檢查（Data Access Layer）。
 *
 * 規則：所有後台頁面、Server Action、需要登入的 API，都在「動資料之前」呼叫這裡檢查。
 * 不能只靠「沒登入就看不到後台按鈕」——按鈕藏起來，別人還是可以直接對網址或 API 發請求。
 *
 * 除了驗證 cookie 簽章，還會去資料庫確認這個帳號還存在：
 * 如果帳號被刪掉，舊的 cookie 雖然簽章仍有效，也會被擋下來。
 */

export type Admin = { id: number; email: string };

/**
 * 取得目前登入的管理員，沒登入回傳 null。
 * React 的 cache()：同一次請求裡呼叫好幾次（layout、page、action 各呼叫一次），只會真的查一次。
 */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  const session = await readSession();
  if (!session) return null;
  const [user] = await db
    .select({ id: users.id, email: users.email }) // 只取需要的欄位，絕不把 passwordHash 帶出去
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);
  return user ?? null;
});

/** 後台頁面與 Server Action 用：沒登入就導向登入頁 */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
