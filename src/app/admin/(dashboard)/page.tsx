import Link from "next/link";
import { listAllPosts } from "@/lib/admin-posts";
import { formatDate } from "@/lib/format";
import DeletePostButton from "@/components/admin/DeletePostButton";
import { primaryButtonClass } from "@/components/admin/styles";

// 後台每頁都讀登入 cookie、查最新資料，不做即時導覽檢查（說明見 app/admin/layout.tsx）
export const instant = false;

/** 後台首頁：文章列表 */
export default async function AdminPostsPage({ searchParams }: PageProps<"/admin">) {
  const posts = await listAllPosts();
  const { saved, deleted } = await searchParams;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-h2 font-medium">文章列表</h1>
        <Link href="/admin/posts/new" className={primaryButtonClass}>
          ＋ 新增文章
        </Link>
      </div>

      {/* 儲存或刪除後，action 會導回這頁並帶上 ?saved= 或 ?deleted=，用來顯示結果 */}
      {typeof saved === "string" && (
        <p role="status" className="rounded-md bg-white px-4 py-3 text-base">
          已儲存「{saved}」。網站上的內容已同步更新。
        </p>
      )}
      {deleted && (
        <p role="status" className="rounded-md bg-white px-4 py-3 text-base">
          已刪除文章。
        </p>
      )}

      <table className="w-full overflow-hidden rounded-lg bg-white text-left text-base">
        <thead className="border-b border-wood text-sm text-brown">
          <tr>
            <th scope="col" className="px-4 py-3 font-normal">標題</th>
            <th scope="col" className="w-24 px-4 py-3 font-normal">分類</th>
            <th scope="col" className="w-24 px-4 py-3 font-normal">狀態</th>
            <th scope="col" className="w-32 px-4 py-3 font-normal">發布日期</th>
            <th scope="col" className="w-44 px-4 py-3 font-normal">最後更新</th>
            <th scope="col" className="w-52 px-4 py-3 font-normal">操作</th>
          </tr>
        </thead>
        <tbody>
          {posts.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-10 text-center text-brown">
                還沒有文章，按右上角「新增文章」開始。
              </td>
            </tr>
          )}
          {posts.map((post) => (
            <tr key={post.id} className="border-b border-beige last:border-0">
              <td className="px-4 py-3">
                <Link href={`/admin/posts/${post.id}`} className="hover:text-brown">
                  {post.title}
                </Link>
              </td>
              <td className="px-4 py-3 text-sm">{post.category}</td>
              <td className="px-4 py-3">
                {post.status === "published" ? (
                  <span className="rounded-full bg-ink px-2.5 py-0.5 text-sm text-white">已發布</span>
                ) : (
                  <span className="rounded-full border border-ink px-2.5 py-0.5 text-sm">草稿</span>
                )}
              </td>
              <td className="px-4 py-3 text-sm">{post.publishedAt ? formatDate(post.publishedAt) : "—"}</td>
              <td className="px-4 py-3 text-sm">
                {post.updatedAt.toLocaleString("zh-TW", { timeZone: "Asia/Taipei", dateStyle: "short", timeStyle: "short" })}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3 text-sm">
                  <Link href={`/admin/posts/${post.id}`} className="underline hover:text-brown">
                    編輯
                  </Link>
                  {post.status === "published" && (
                    <Link href={`/articles/${post.slug}`} target="_blank" className="underline hover:text-brown">
                      查看
                    </Link>
                  )}
                  <DeletePostButton postId={post.id} title={post.title} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
