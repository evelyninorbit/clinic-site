import { readUpload } from "@/lib/storage";

/*
 * 讀取上傳的圖片：GET /uploads/2026/12/xxxx.jpg
 *
 * [...path] 是 catch-all 動態路由：/uploads/ 後面不管幾層，都會以陣列交給 params.path。
 * 圖片是公開的（網站訪客要看得到），所以這裡不檢查登入。
 */
export async function GET(_request: Request, ctx: RouteContext<"/uploads/[...path]">) {
  const { path } = await ctx.params;
  const file = await readUpload(path);
  if (!file) {
    return new Response("Not found", { status: 404 });
  }

  // Buffer 轉成 Uint8Array 才符合 Response 接受的型別
  return new Response(new Uint8Array(file.bytes), {
    headers: {
      "Content-Type": file.mime,
      // 檔名是隨機 UUID，內容永遠不會變（換圖就是新檔名），所以可以讓瀏覽器快取一年
      "Cache-Control": "public, max-age=31536000, immutable",
      // 告訴瀏覽器照我們給的 Content-Type 處理，不要自己猜檔案類型
      "X-Content-Type-Options": "nosniff",
    },
  });
}
