"use client";

import { useState, useTransition } from "react";
import { deletePost } from "@/app/admin/actions";

/**
 * 刪除按鈕：按第一次變成「確定刪除？」，再按一次才真的刪除。
 * 刪除無法復原，用兩段式確認避免手滑；不用瀏覽器的 confirm() 彈窗，樣式也比較一致。
 */
export default function DeletePostButton({ postId, title }: { postId: number; title: string }) {
  const [confirming, setConfirming] = useState(false);
  // useTransition：在按鈕的事件裡呼叫 Server Action，pending 期間按鈕停用
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className="text-red-700 underline">
        刪除
      </button>
    );
  }

  return (
    <span className="flex items-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => deletePost(postId))}
        aria-label={`確定刪除「${title}」`}
        className="rounded bg-red-700 px-2 py-1 text-white disabled:opacity-60"
      >
        {pending ? "刪除中…" : "確定刪除？"}
      </button>
      <button type="button" onClick={() => setConfirming(false)} className="underline">
        取消
      </button>
    </span>
  );
}
