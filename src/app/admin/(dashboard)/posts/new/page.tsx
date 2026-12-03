import { requireAdmin } from "@/lib/dal";
import { emptyPostInput } from "@/lib/validation";
import PostEditor from "@/components/admin/PostEditor";

// 後台每頁都讀登入 cookie、查最新資料，不做即時導覽檢查（說明見 app/admin/layout.tsx）
export const instant = false;

export default async function NewPostPage() {
  await requireAdmin();
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-h2 font-medium">新增文章</h1>
      <PostEditor postId={null} initial={emptyPostInput} />
    </div>
  );
}
