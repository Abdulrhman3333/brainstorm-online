const numberFmt = new Intl.NumberFormat("ar-EG");

export function formatNumber(n: number): string {
  return numberFmt.format(n);
}

const rtf = new Intl.RelativeTimeFormat("ar", { numeric: "auto" });

export function timeAgo(ts: number): string {
  const diffMs = ts - Date.now();
  const minutes = Math.round(diffMs / 60000);
  if (Math.abs(minutes) < 1) return "الآن";
  if (Math.abs(minutes) < 60) return rtf.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return rtf.format(hours, "hour");
  const days = Math.round(hours / 24);
  if (Math.abs(days) < 30) return rtf.format(days, "day");
  return rtf.format(Math.round(days / 30), "month");
}

export function score(likes: number, dislikes: number): number {
  return likes - dislikes;
}
