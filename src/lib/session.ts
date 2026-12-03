import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

/*
 * 登入狀態（session）的存取，採用 Next.js 官方文件的「Stateless Session」做法：
 *
 * 登入成功後，把 { userId } 簽成一段 JWT，存在 httpOnly cookie 裡。
 * 之後每個請求都帶著這個 cookie，伺服器用 SESSION_SECRET 驗證簽章：
 * - 簽章正確 → 確定是我們發的、沒被竄改，取出 userId
 * - 簽章錯誤或過期 → 視同沒登入
 * 伺服器不用另外存 session 資料表，所以叫 stateless。
 */

const COOKIE_NAME = "clinic_session";
const SESSION_DAYS = 7;

function getKey() {
  const secret = process.env.SESSION_SECRET;
  // 密鑰太短等於沒有保護，直接擋下來，避免帶著不安全的設定上線
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET 未設定或長度不足 32 字元，請用 openssl rand -base64 32 產生");
  }
  return new TextEncoder().encode(secret);
}

type SessionPayload = { userId: number };

/** 登入成功後呼叫：簽發 JWT 並寫入 cookie */
export async function createSession(userId: number) {
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  const token = await new SignJWT({ userId } satisfies SessionPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(getKey());

  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true, // 瀏覽器端的 JavaScript 讀不到，降低被 XSS 偷走的風險
    // 正式環境只透過 https 傳送。npm run dev（development）時關掉，
    // 因為部分瀏覽器（例如 Safari）不會在 http://localhost 存入 secure cookie
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax", // 從其他網站發出的 POST 請求不會帶上這個 cookie，降低 CSRF 風險
    expires: expiresAt,
    path: "/",
  });
}

/** 讀取並驗證 cookie，回傳 userId；沒登入、過期或被竄改都回傳 null */
export async function readSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getKey(), { algorithms: ["HS256"] });
    return typeof payload.userId === "number" ? { userId: payload.userId } : null;
  } catch {
    return null;
  }
}

/** 登出：刪除 cookie */
export async function deleteSession() {
  (await cookies()).delete(COOKIE_NAME);
}
