"use client";

import { useActionState } from "react";
import { login, type FormState } from "@/app/admin/actions";
import { fieldClass, labelClass, primaryButtonClass } from "./styles";

/**
 * 登入表單。
 * useActionState 把 Server Action 包起來，回傳：
 * - state：action 上一次回傳的值（錯誤訊息）
 * - formAction：交給 <form action>，送出時執行 login
 * - pending：送出中為 true，用來停用按鈕、避免重複送出
 */
export default function LoginForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(login, {});

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <label className={labelClass}>
        Email
        {/*
          React 19 在 form action 執行完後會把表單欄位清空（重設成 defaultValue）。
          把上一次輸入的 Email 設成 defaultValue，登入失敗時只要重打密碼。
          key 跟著 email 變，確保 defaultValue 改變時 input 會重新套用。
        */}
        <input
          key={state.email}
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state.email}
          className={fieldClass}
        />
        {state.errors?.email && <span className="text-sm text-red-700">{state.errors.email}</span>}
      </label>
      <label className={labelClass}>
        密碼
        <input name="password" type="password" autoComplete="current-password" required className={fieldClass} />
        {state.errors?.password && <span className="text-sm text-red-700">{state.errors.password}</span>}
      </label>
      {state.message && (
        <p role="alert" className="text-red-700">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? "登入中…" : "登入"}
      </button>
    </form>
  );
}
