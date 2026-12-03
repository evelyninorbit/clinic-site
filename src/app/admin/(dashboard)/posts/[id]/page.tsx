import { notFound } from "next/navigation";
import { getPostForEdit } from "@/lib/admin-posts";
import PostEditor from "@/components/admin/PostEditor";

// 後台每頁都讀登入 cookie、查最新資料，不做即時導覽檢查（說明見 app/admin/layout.tsx）
export const instant = false;

export default async function EditPostPage({ params }: PageProps<"/admin/posts/[id]">) {
  const { id } = await params;
  const postId = Number(id);
  // 網址的 id 是字串，轉成數字失敗（例如 /admin/posts/abc）就當作找不到
  if (!Number.isInteger(postId)) notFound();

  const post = await getPostForEdit(postId);
  if (!post) notFound();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-h2 font-medium">編輯文章</h1>
      <PostEditor postId={postId} initial={post} />
    </div>
  );
}
