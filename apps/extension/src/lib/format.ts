import { format } from "date-fns";

export function formatScanTime(value?: string) {
  if (!value) return "아직 스캔 기록 없음";

  try {
    return format(new Date(value), "yyyy.MM.dd HH:mm");
  } catch {
    return value;
  }
}
