"use client";

import Image from "next/image";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from "@/lib/upload-limits";
import { useId, useState } from "react";
import { errorClass, fieldClass, secondaryButtonClass } from "./styles";

type Value = { src: string; alt: string };

type Props = {
  label: string;
  value: Value;
  onChange: (value: Value) => void;
  /** 有給才顯示「移除」按鈕 */
  onRemove?: () => void;
  /** 伺服器驗證回傳的錯誤 */
  error?: string;
  /** 上傳中通知外層（上傳完成前不讓使用者按儲存） */
  onUploadingChange?: (uploading: boolean) => void;
};

/**
 * 單張圖片欄位：選檔 → 立刻呼叫上傳 API → 拿到網址後顯示預覽，並可填寫圖片說明（替代文字）。
 */
export default function ImageUpload({ label, value, onChange, onRemove, error, onUploadingChange }: Props) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  // useId 產生不重複的 id，讓 <label htmlFor> 對得到 <input id>（同一頁有很多張圖片欄位）
  const inputId = useId();

  async function handleFile(file: File) {
    setUploadError("");
    // 先在瀏覽器擋掉太大的檔案，省得上傳半天才被伺服器拒絕（伺服器仍會再檢查一次）
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError(`圖片不能超過 ${MAX_UPLOAD_MB} MB`);
      return;
    }
    setUploading(true);
    onUploadingChange?.(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/uploads", { method: "POST", body });
      const data = (await res.json()) as { url?: string; error?: string };
      if (res.status === 401) {
        setUploadError("登入已過期，請重新整理頁面並登入");
      } else if (!res.ok || !data.url) {
        setUploadError(data.error ?? "上傳失敗，請再試一次");
      } else {
        onChange({ ...value, src: data.url });
      }
    } catch {
      setUploadError("網路連線失敗，請再試一次");
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-base font-medium">{label}</span>
      <div className="flex gap-4">
        <div className="relative h-32 w-48 shrink-0 overflow-hidden rounded-md border border-wood bg-beige">
          {value.src ? (
            <Image src={value.src} alt={value.alt} fill sizes="192px" className="object-cover" />
          ) : (
            <span className="flex h-full items-center justify-center text-sm text-brown">尚未上傳</span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex items-center gap-2">
            {/* 真正的 file input 視覺上隱藏，用 label 做成按鈕的樣子 */}
            <label htmlFor={inputId} className={`${secondaryButtonClass} cursor-pointer`}>
              {uploading ? "上傳中…" : value.src ? "更換圖片" : "選擇圖片"}
            </label>
            <input
              id={inputId}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
                e.target.value = ""; // 清空，才能再次選同一個檔案
              }}
            />
            {onRemove && (
              <button type="button" onClick={onRemove} className="text-sm text-red-700 underline">
                移除
              </button>
            )}
          </div>
          <input
            type="text"
            value={value.alt}
            onChange={(e) => onChange({ ...value, alt: e.target.value })}
            placeholder="圖片說明（給看不到圖片的讀者，例如：診所候診區）"
            aria-label={`${label}的圖片說明`}
            className={fieldClass}
          />
          {(uploadError || error) && <span className={errorClass}>{uploadError || error}</span>}
        </div>
      </div>
    </div>
  );
}
