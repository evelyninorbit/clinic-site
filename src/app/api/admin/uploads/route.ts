import { getAdmin } from "@/lib/dal";
import { saveUpload } from "@/lib/storage";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from "@/lib/upload-limits";

/*
 * 圖片上傳 API：POST /api/admin/uploads
 *
 * 後台編輯器選好圖片就立刻呼叫這支 API 上傳，拿到圖片網址後先顯示預覽，
 * 等按下「儲存」時，文章資料裡只存網址字串，不必把整張圖跟著表單一起送。
 *
 * 請求：multipart/form-data，欄位名稱 file
 * 回應：201 { url: "圖片網址" }，或 4xx { error: "原因" }
 *（本機是 /uploads/2026/12/xxxx.jpg；部署在 Vercel 是 https://….public.blob.vercel-storage.com/…）
 */
export async function POST(request: Request) {
  // Route Handler 是一個公開的網址，任何人都能直接對它發請求，所以這裡一定要自己檢查登入。
  // API 不適合 redirect 到登入頁，改回傳 401（未登入）讓前端處理。
  const admin = await getAdmin();
  if (!admin) {
    return Response.json({ error: "請先登入" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "沒有收到檔案" }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return Response.json({ error: `圖片不能超過 ${MAX_UPLOAD_MB} MB` }, { status: 413 });
  }

  const url = await saveUpload(Buffer.from(await file.arrayBuffer()));
  if (!url) {
    return Response.json({ error: "只接受 JPG、PNG、WebP 圖片" }, { status: 415 });
  }

  // 201 Created：成功建立了一個新資源
  return Response.json({ url }, { status: 201 });
}
