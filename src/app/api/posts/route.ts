import { getPosts } from "@/lib/posts";

/*
 * 公開的文章 API：GET /api/posts
 *
 * 網站自己的頁面直接呼叫 getPosts()，不需要經過這支 API。
 * 這支 API 是給「網站以外」的程式使用的，例如之後做 App、LINE 官方帳號機器人，
 * 或其他系統要讀診所最新文章時，就能用 JSON 取得已發布的文章。
 *
 * 可選參數：?limit=3 只取最新 3 篇
 */
export async function GET(request: Request) {
  const limitParam = new URL(request.url).searchParams.get("limit");
  const limit = limitParam ? Number(limitParam) : undefined;
  if (limit !== undefined && (!Number.isInteger(limit) || limit < 1 || limit > 50)) {
    return Response.json({ error: "limit 必須是 1～50 的整數" }, { status: 400 });
  }

  const posts = await getPosts({ limit });
  return Response.json({ posts });
}
