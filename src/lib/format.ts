/** 把 2026-10-22 顯示成 2026.10.22 */
export function formatDate(iso: string) {
  return iso.replaceAll("-", ".");
}

/** 今天的日期（台北時間），格式 YYYY-MM-DD。用伺服器時間的話，在 UTC 主機上半夜會差一天 */
export function todayInTaipei() {
  // en-CA 地區的日期格式剛好是 YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Taipei" }).format(new Date());
}
