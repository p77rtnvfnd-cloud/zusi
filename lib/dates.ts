import type { DayPart } from "./types";

const pad = (n: number) => String(n).padStart(2, "0");

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function addDays(iso: string, days: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

function diffDays(a: string, b: string): number {
  const ms = parseISODate(a).getTime() - parseISODate(b).getTime();
  return Math.round(ms / 86_400_000);
}

export function weekdayShort(iso: string): string {
  return parseISODate(iso)
    .toLocaleDateString("de-DE", { weekday: "short" })
    .replace(".", "");
}

export function weekdayLong(iso: string): string {
  return parseISODate(iso).toLocaleDateString("de-DE", { weekday: "long" });
}

export function dayNumber(iso: string): string {
  return String(parseISODate(iso).getDate());
}

export function monthShort(iso: string): string {
  return parseISODate(iso)
    .toLocaleDateString("de-DE", { month: "short" })
    .replace(".", "");
}

export function dayMonth(iso: string): string {
  const d = parseISODate(iso);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.`;
}

export function longDate(iso: string): string {
  return parseISODate(iso).toLocaleDateString("de-DE", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

/** „Heute“, „Morgen“, „Übermorgen“ oder Wochentag */
export function relativeDay(iso: string, today = todayISO()): string {
  const diff = diffDays(iso, today);
  if (diff === 0) return "Heute";
  if (diff === 1) return "Morgen";
  if (diff === 2) return "Übermorgen";
  return weekdayLong(iso);
}

export function partOf(time: string): DayPart {
  const hour = Number(time.split(":")[0]);
  return hour < 17 ? "tag" : "abend";
}

export const PART_LABEL: Record<DayPart, string> = {
  tag: "Tagsüber",
  abend: "Abends",
};

export function slotId(date: string, part: DayPart): string {
  return `${date}|${part}`;
}

export function slotOfPlan(p: { date: string; time: string }): string {
  return slotId(p.date, partOf(p.time));
}

export function describeSlot(id: string): string {
  const [date, part] = id.split("|") as [string, DayPart];
  return `${weekdayLong(date)} ${part === "tag" ? "tagsüber" : "abends"}`;
}

export function formatCost(cost: number): string {
  if (!cost) return "Kostenlos";
  const hasCents = Math.round(cost * 100) % 100 !== 0;
  return `${cost.toLocaleString("de-DE", {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  })} €`;
}

export function clockTime(isoStamp: string): string {
  const d = new Date(isoStamp);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
