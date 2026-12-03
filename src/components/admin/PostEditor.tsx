"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { savePost, type FormState } from "@/app/admin/actions";
import { services } from "@/data/services";
import type { PostInput } from "@/lib/validation";
import ImageUpload from "./ImageUpload";
import { errorClass, fieldClass, labelClass, primaryButtonClass, secondaryButtonClass } from "./styles";

type Section = PostInput["sections"][number];

const emptySection: Section = { heading: "", lead: "", body: "", images: [] };

/**
 * 文章編輯器（新增、編輯共用）。
 *
 * 資料流：
 * 1. 整篇文章的內容放在一個 state（post）裡，每個輸入框改的都是它的一部分
 * 2. 送出時，把 post 轉成 JSON 放進隱藏欄位 payload，交給 Server Action savePost
 * 3. 伺服器驗證失敗會回傳 { errors }，依欄位路徑（例如 "sections.0.heading"）把紅字顯示在對應位置
 *
 * 為什麼用 JSON 而不是一個欄位一個 input name？
 * 段落可以新增、刪除、排序，每段又有多張圖，用扁平的表單欄位很難表達這種巢狀結構，
 * 整包 JSON 送出最直接，伺服器再用 zod 驗證形狀。
 */
export default function PostEditor({ postId, initial }: { postId: number | null; initial: PostInput }) {
  const [post, setPost] = useState<PostInput>(initial);
  const [uploadingCount, setUploadingCount] = useState(0);
  // bind：先把 postId 固定成第一個參數，表單送出時 React 再補上 (prevState, formData)
  const [state, formAction, pending] = useActionState<FormState, FormData>(savePost.bind(null, postId), {});
  const errors = state.errors ?? {};

  /** 改最上層的某個欄位 */
  function setField<K extends keyof PostInput>(key: K, value: PostInput[K]) {
    setPost((p) => ({ ...p, [key]: value }));
  }

  /** 改第 index 段的部分欄位 */
  function updateSection(index: number, patch: Partial<Section>) {
    setPost((p) => ({
      ...p,
      sections: p.sections.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    }));
  }

  /** 段落上移／下移：和相鄰的段落交換位置 */
  function moveSection(index: number, direction: -1 | 1) {
    setPost((p) => {
      const next = [...p.sections];
      const target = index + direction;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...p, sections: next };
    });
  }

  const trackUploading = (uploading: boolean) => setUploadingCount((n) => n + (uploading ? 1 : -1));

  return (
    <form action={formAction} className="flex flex-col gap-8">
      <input type="hidden" name="payload" value={JSON.stringify(post)} />

      {/* 基本資料 */}
      <fieldset className="flex flex-col gap-5 rounded-lg bg-white p-6">
        <legend className="sr-only">基本資料</legend>
        <label className={labelClass}>
          標題
          <input value={post.title} onChange={(e) => setField("title", e.target.value)} className={fieldClass} />
          {errors.title && <span className={errorClass}>{errors.title}</span>}
        </label>

        <label className={labelClass}>
          網址代稱
          <div className="flex items-center gap-2">
            <span className="text-sm font-normal text-brown">/articles/</span>
            <input
              value={post.slug}
              onChange={(e) => setField("slug", e.target.value)}
              placeholder="例如 flu-vaccine-2026"
              className={`${fieldClass} flex-1`}
            />
          </div>
          <span className="text-sm font-normal text-brown">只能用小寫英文、數字和「-」。發布後盡量不要再改，否則舊網址會失效。</span>
          {errors.slug && <span className={errorClass}>{errors.slug}</span>}
        </label>

        <label className={labelClass}>
          摘要
          <textarea
            value={post.excerpt}
            onChange={(e) => setField("excerpt", e.target.value)}
            rows={2}
            className={fieldClass}
          />
          <span className="text-sm font-normal text-brown">顯示在文章卡片、文章頁標題下方和搜尋結果，建議 40 字內。</span>
          {errors.excerpt && <span className={errorClass}>{errors.excerpt}</span>}
        </label>

        <div className="grid grid-cols-3 gap-5">
          <label className={labelClass}>
            分類
            <select
              value={post.category}
              onChange={(e) => setField("category", e.target.value as PostInput["category"])}
              className={fieldClass}
            >
              <option value="衛教文章">衛教文章</option>
              <option value="最新消息">最新消息</option>
            </select>
          </label>
          <label className={labelClass}>
            狀態
            <select
              value={post.status}
              onChange={(e) => setField("status", e.target.value as PostInput["status"])}
              className={fieldClass}
            >
              <option value="draft">草稿（網站上看不到）</option>
              <option value="published">已發布</option>
            </select>
          </label>
          <label className={labelClass}>
            發布日期
            <input
              type="date"
              value={post.publishedAt}
              onChange={(e) => setField("publishedAt", e.target.value)}
              className={fieldClass}
            />
            <span className="text-sm font-normal text-brown">發布時沒填會自動用今天。</span>
            {errors.publishedAt && <span className={errorClass}>{errors.publishedAt}</span>}
          </label>
        </div>

        <ImageUpload
          label="封面圖（建議 2880×1600，主體置中）"
          value={post.cover}
          onChange={(cover) => setField("cover", cover)}
          error={errors["cover.src"] ?? errors["cover.alt"]}
          onUploadingChange={trackUploading}
        />
      </fieldset>

      {/* 段落 */}
      <div className="flex flex-col gap-4">
        <h2 className="text-h3 font-medium">內文段落</h2>
        {errors.sections && <span className={errorClass}>{errors.sections}</span>}

        {post.sections.map((section, i) => {
          const prefix = `sections.${i}`;
          return (
            // 段落沒有穩定的 id，這裡用索引當 key；上下移動時 React 會重用元件但內容跟著 state 更新，不影響正確性
            <fieldset key={i} className="flex flex-col gap-5 rounded-lg bg-white p-6">
              <div className="flex items-center justify-between">
                <legend className="text-h4 font-medium">第 {i + 1} 段</legend>
                <div className="flex gap-2 text-sm">
                  <button
                    type="button"
                    onClick={() => moveSection(i, -1)}
                    disabled={i === 0}
                    className={secondaryButtonClass}
                  >
                    上移
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(i, 1)}
                    disabled={i === post.sections.length - 1}
                    className={secondaryButtonClass}
                  >
                    下移
                  </button>
                  <button
                    type="button"
                    onClick={() => setField("sections", post.sections.filter((_, j) => j !== i))}
                    disabled={post.sections.length === 1}
                    className={`${secondaryButtonClass} text-red-700`}
                  >
                    刪除這段
                  </button>
                </div>
              </div>

              <label className={labelClass}>
                段落標題
                <input
                  value={section.heading}
                  onChange={(e) => updateSection(i, { heading: e.target.value })}
                  className={fieldClass}
                />
                {errors[`${prefix}.heading`] && <span className={errorClass}>{errors[`${prefix}.heading`]}</span>}
              </label>
              <label className={labelClass}>
                導言（選填）
                <input
                  value={section.lead}
                  onChange={(e) => updateSection(i, { lead: e.target.value })}
                  className={fieldClass}
                />
                {errors[`${prefix}.lead`] && <span className={errorClass}>{errors[`${prefix}.lead`]}</span>}
              </label>
              <label className={labelClass}>
                內文
                <textarea
                  value={section.body}
                  onChange={(e) => updateSection(i, { body: e.target.value })}
                  rows={6}
                  className={fieldClass}
                />
                <span className="text-sm font-normal text-brown">每一行會顯示成一個段落。</span>
                {errors[`${prefix}.body`] && <span className={errorClass}>{errors[`${prefix}.body`]}</span>}
              </label>

              <div className="flex flex-col gap-4">
                <span className="text-base font-medium">段落圖片（最多 3 張）</span>
                {section.images.map((img, j) => (
                  <ImageUpload
                    key={j}
                    label={`圖片 ${j + 1}`}
                    value={img}
                    onChange={(v) =>
                      updateSection(i, { images: section.images.map((old, k) => (k === j ? v : old)) })
                    }
                    onRemove={() => updateSection(i, { images: section.images.filter((_, k) => k !== j) })}
                    error={errors[`${prefix}.images.${j}.src`]}
                    onUploadingChange={trackUploading}
                  />
                ))}
                {section.images.length < 3 && (
                  <button
                    type="button"
                    onClick={() => updateSection(i, { images: [...section.images, { src: "", alt: "" }] })}
                    className={`${secondaryButtonClass} self-start`}
                  >
                    ＋ 加一張圖
                  </button>
                )}
                <span className="text-sm text-brown">3 張時左邊一張大圖、右邊上下兩張；2 張左右並排；1 張滿版。</span>
              </div>
            </fieldset>
          );
        })}

        <button
          type="button"
          onClick={() => setField("sections", [...post.sections, { ...emptySection, images: [] }])}
          disabled={post.sections.length >= 10}
          className={`${secondaryButtonClass} self-start`}
        >
          ＋ 新增段落
        </button>
      </div>

      {/* 相關服務 */}
      <fieldset className="flex flex-col gap-3 rounded-lg bg-white p-6">
        <legend className="text-h4 font-medium">相關服務（最多 3 項，顯示在文章底部）</legend>
        <div className="grid grid-cols-4 gap-3">
          {services.map((s) => {
            const checked = post.relatedServiceIds.includes(s.id);
            return (
              <label key={s.id} className="flex items-center gap-2 text-base">
                <input
                  type="checkbox"
                  checked={checked}
                  // 已勾滿 3 項時，其他沒勾的選項停用
                  disabled={!checked && post.relatedServiceIds.length >= 3}
                  onChange={() =>
                    setField(
                      "relatedServiceIds",
                      checked ? post.relatedServiceIds.filter((id) => id !== s.id) : [...post.relatedServiceIds, s.id],
                    )
                  }
                  className="size-4 accent-ink"
                />
                {s.name}
              </label>
            );
          })}
        </div>
        {errors.relatedServiceIds && <span className={errorClass}>{errors.relatedServiceIds}</span>}
      </fieldset>

      {/* 送出 */}
      <div className="sticky bottom-0 flex items-center gap-4 border-t border-wood bg-warm-white py-4">
        <button type="submit" disabled={pending || uploadingCount > 0} className={primaryButtonClass}>
          {pending ? "儲存中…" : post.status === "published" ? "儲存並發布" : "儲存草稿"}
        </button>
        <Link href="/admin" className="underline hover:text-brown">
          取消
        </Link>
        {uploadingCount > 0 && <span className="text-brown">圖片上傳中，完成後才能儲存…</span>}
        {state.message && (
          <span role="alert" className={errorClass}>
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}
