/*
 * 上傳圖片的大小上限。獨立成一個檔案（沒有 "server-only"），
 * 因為瀏覽器端的 ImageUpload 和伺服器端的上傳 API 都要用同一個數字：
 * 前端先擋，省得使用者等上傳完才被拒絕；後端再擋一次，因為前端檢查可以被繞過。
 *
 * 為什麼是 4 MB？Vercel 的伺服器函式一次最多只能接收 4.5 MB 的請求內容，
 * 超過會在到達我們的程式之前就被擋下來，使用者只會看到看不懂的錯誤。
 * 訂在 4 MB，留一點空間給表單的其他資料，錯誤訊息也能由我們自己顯示。
 */
export const MAX_UPLOAD_MB = 4;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;
