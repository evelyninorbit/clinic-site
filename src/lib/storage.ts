import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";

/*
 * 上傳圖片的存放位置，依環境自動切換兩種做法：
 *
 * 1. 本機開發（沒有 BLOB_READ_WRITE_TOKEN）：存在專案的 uploads/ 資料夾，
 *    讀取時由 /uploads/[...path] 這支 Route Handler 送出，網址像 /uploads/2026/12/xxx.jpg。
 *
 * 2. 部署到 Vercel（有 BLOB_READ_WRITE_TOKEN）：上傳到 Vercel Blob（雲端檔案儲存），
 *    網址像 https://xxxx.public.blob.vercel-storage.com/uploads/2026/12/xxx.jpg，
 *    瀏覽器直接向 Blob 拿圖，不經過我們的伺服器。
 *
 * 為什麼 Vercel 上不能沿用 uploads/ 資料夾？
 * Vercel 的伺服器是「用完就丟」的：每次部署、甚至每隔一段時間，執行程式的機器都可能換一台新的，
 * 寫進硬碟的檔案不會保留，而且專案資料夾本身是唯讀的。所以執行期間才產生的檔案（例如上傳的圖），
 * 一定要放到獨立的儲存服務。資料庫放在 Neon 也是同樣的道理。
 *
 * 其他程式只呼叫 saveUpload / readUpload，不知道背後是哪一種，換儲存方式只要改這個檔案。
 */

// 寫成固定的 process.cwd()/uploads（而不是從環境變數讀任意路徑），
// build 工具才能判斷只會存取這個資料夾，不會把整個專案都打包進伺服器程式
const UPLOAD_DIR = path.join(process.cwd(), "uploads");

// 圖片大小上限放在 upload-limits.ts（瀏覽器端的 ImageUpload 也要用，不能放在 server-only 的檔案裡）

/**
 * 允許的圖片格式。不只看瀏覽器說的檔案類型（可以被偽造），
 * 還檢查檔案開頭的「魔術數字」——每種格式的檔案開頭都有固定的幾個位元組。
 */
const IMAGE_TYPES = [
  { ext: "jpg", mime: "image/jpeg", magic: (b: Buffer) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  {
    ext: "png",
    mime: "image/png",
    magic: (b: Buffer) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  },
  {
    ext: "webp",
    mime: "image/webp",
    magic: (b: Buffer) => b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP",
  },
] as const;

/** 有設定 Blob 的金鑰，就代表要存到雲端 */
const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

/** 存一張上傳的圖片，回傳網址；格式不對回傳 null */
export async function saveUpload(bytes: Buffer): Promise<string | null> {
  const type = IMAGE_TYPES.find((t) => t.magic(bytes));
  if (!type) return null;

  // 依年月分資料夾，檔名用隨機 UUID：不會撞名，也不會沿用使用者原本的檔名（可能含奇怪字元）
  const now = new Date();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const filename = `${randomUUID()}.${type.ext}`;

  if (useBlob) {
    // access: "public"：圖片要給所有看網站的人看，所以用公開的 Blob（需要在 Vercel 建立「公開」的 Blob store）
    // addRandomSuffix: false：檔名已經是 UUID，不需要再加亂碼
    const blob = await put(`uploads/${year}/${month}/${filename}`, bytes, {
      access: "public",
      contentType: type.mime,
      addRandomSuffix: false,
    });
    return blob.url;
  }

  if (process.env.VERCEL) {
    // 在 Vercel 上卻沒有 Blob 金鑰：寫硬碟一定會失敗，直接給清楚的錯誤訊息
    throw new Error("部署環境缺少 BLOB_READ_WRITE_TOKEN，請在 Vercel 專案連接 Blob store");
  }

  await mkdir(path.join(UPLOAD_DIR, year, month), { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, year, month, filename), bytes);
  return `/uploads/${year}/${month}/${filename}`;
}

/**
 * 讀取一張存在本機 uploads/ 的圖片（只有本機開發會用到；存到 Blob 的圖片瀏覽器會直接向 Blob 拿）。
 * segments 是網址 /uploads/ 後面的部分，例如 ["2026", "12", "xxx.jpg"]
 */
export async function readUpload(segments: string[]): Promise<{ bytes: Buffer; mime: string } | null> {
  // 嚴格檢查格式：只接受 年/月/UUID.副檔名，擋掉 ../ 之類想讀取其他檔案的路徑
  const valid =
    segments.length === 3 &&
    /^\d{4}$/.test(segments[0]) &&
    /^\d{2}$/.test(segments[1]) &&
    /^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(segments[2]);
  if (!valid) return null;

  const ext = segments[2].split(".").pop();
  const type = IMAGE_TYPES.find((t) => t.ext === ext);
  if (!type) return null;

  try {
    const bytes = await readFile(path.join(UPLOAD_DIR, ...segments));
    return { bytes, mime: type.mime };
  } catch {
    return null; // 檔案不存在
  }
}
