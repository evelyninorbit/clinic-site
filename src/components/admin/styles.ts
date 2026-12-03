/*
 * 後台共用的 Tailwind class 字串。
 * 後台的輸入框、按鈕在很多地方重複出現，集中在這裡，改樣式時只要改一處。
 */

export const labelClass = "flex flex-col gap-1.5 text-base font-medium";

export const fieldClass =
  "rounded-md border border-wood bg-white px-3 py-2 text-base font-normal text-ink outline-none focus:border-ink focus:ring-2 focus:ring-wood/60";

export const primaryButtonClass =
  "inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-5 text-base text-white transition-colors hover:bg-brown disabled:cursor-not-allowed disabled:opacity-60";

export const secondaryButtonClass =
  "inline-flex min-h-11 items-center justify-center rounded-md border border-ink px-4 text-base text-ink transition-colors hover:border-brown hover:text-brown disabled:cursor-not-allowed disabled:opacity-60";

export const errorClass = "text-sm text-red-700";
