import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    /*
     * next/image 預設只處理網站自己的圖片。部署後，後台上傳的圖片存在 Vercel Blob（另一個網域），
     * 要在這裡列出允許的網址，next/image 才會幫它做縮圖與格式轉換；沒列的網址會直接報錯，
     * 這也避免別人借用我們的伺服器去處理任意網站的圖片。
     */
    remotePatterns: [new URL("https://*.public.blob.vercel-storage.com/uploads/**")],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
