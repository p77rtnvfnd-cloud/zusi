import { toISODate } from "./dates";
import type { Plan, Tone } from "./types";

export const GROUP = 3;
export const PHOTO_BUCKET = "avatars";

export interface LiveProfile {
  id: string;
  dorm_id: string;
  first_name: string;
  age: number | null;
  hobbies: string[];
  photo_path: string | null;
  photo_after_confirm: boolean;
  show_age: boolean;
}

export interface Dorm {
  id: string;
  name: string;
  city: string;
}

export interface FeedRow {
  id: string;
  activity: string;
  starts_at: string;
  cost_cents: number;
  cost_note: string | null;
  area: string;
  place: string;
  blurb: string | null;
  status: "open" | "full" | "cancelled";
  creator_id: string;
  rematch_of: string | null;
  member_ids: string[];
  member_names: string[];
  confirmed_count: number;
  i_am_member: boolean;
  i_passed: boolean;
}

export interface PlanPerson {
  user_id: string;
  first_name: string;
  age: number | null;
  hobbies: string[];
  photo_path: string | null;
  confirmed: boolean;
  is_me: boolean;
}

export interface LiveMessage {
  id: number;
  plan_id: string;
  user_id: string;
  body: string;
  created_at: string;
}

const TONES: Tone[] = ["apricot", "lilac", "butter", "mint", "sky"];
const COLORS = ["#7B5CC4", "#1F7A63", "#C2462E", "#2F6DB5", "#A0662B", "#9E2F5C", "#56708A"];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function colorFor(id: string): string {
  return COLORS[hash(id) % COLORS.length];
}

export function localTime(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** Datenbank-Zeile → Plan für die vorhandenen Zettel-Komponenten */
export function toPlan(r: FeedRow): Plan {
  return {
    id: r.id,
    activity: r.activity,
    emoji: "",
    tone: TONES[hash(r.id) % TONES.length],
    date: toISODate(new Date(r.starts_at)),
    time: localTime(r.starts_at),
    cost: r.cost_cents / 100,
    costNote: r.cost_note ?? undefined,
    area: r.area,
    place: r.place,
    blurb: r.blurb ?? "",
    interested: r.member_ids,
  };
}

/** Lokales Datum + Uhrzeit → Zeitstempel mit Zeitzone */
export function toTimestamp(date: string, time: string): string {
  return new Date(`${date}T${time}:00`).toISOString();
}

const ERRORS: Record<string, string> = {
  invalid_code: "Dieser Einladungscode passt nicht oder ist abgelaufen.",
  adult_required: "Zusi ist erst ab 18 – bitte bestätige deine Volljährigkeit.",
  terms_required: "Bitte stimme den Nutzungsbedingungen zu.",
  already_joined: "Du bist schon dabei.",
  plan_full: "Zu spät – die Runde ist schon voll.",
  plan_closed: "Dieser Plan nimmt keine Zusagen mehr an.",
  not_full: "Bestätigen geht erst, wenn alle drei Streifen weg sind.",
  group_not_ready: "Das geht erst, wenn alle drei das Treffen bestätigt haben.",
  in_past: "Der Termin liegt in der Vergangenheit.",
  not_found: "Diesen Plan gibt es nicht (mehr).",
  not_signed_in: "Bitte melde dich erneut an.",
};

export function errorText(e: unknown): string {
  const msg = typeof e === "object" && e && "message" in e ? String((e as { message: unknown }).message) : String(e);
  for (const [k, v] of Object.entries(ERRORS)) if (msg.includes(k)) return v;
  if (/age_check/.test(msg)) return "Zusi ist erst ab 18.";
  if (/fetch|network/i.test(msg)) return "Keine Verbindung. Prüfe dein Internet und versuch es nochmal.";
  if (/rate limit|too many/i.test(msg)) return "Zu viele Versuche. Warte kurz und versuch es dann nochmal.";
  if (/expired|invalid.*otp|token/i.test(msg)) return "Der Code stimmt nicht oder ist abgelaufen.";
  return "Das hat nicht geklappt. Versuch es bitte nochmal.";
}
