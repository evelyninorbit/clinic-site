import { getPostBySlug } from "@/lib/posts";

/*
 * 公開的單篇文章 API：GET /api/posts/flu-vaccine-before-travel
 * 只會回傳已發布的文章；草稿或不存在的 slug 一律回 404，不透露草稿是否存在。
 */
export async function GET(_request: Request, ctx: RouteContext<"/api/posts/[slug]">) {
  const { slug } = await ctx.params;
  const post = await getPostBySlug(slug);
  if (!post) {
    return Response.json({ error: "找不到這篇文章" }, { status: 404 });
  }
  return Response.json({ post });
}
