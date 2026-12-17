export type Tone = "apricot" | "mint" | "butter" | "lilac" | "sky";
export type DayPart = "tag" | "abend";
export type Decision = "yes" | "no";

export interface Person {
  id: string;
  name: string;
  age?: number;
  house?: string;
  study?: string;
  hobbies?: string[];
  color: string;
}

export interface Plan {
  id: string;
  activity: string;
  emoji: string;
  tone: Tone;
  /** yyyy-mm-dd */
  date: string;
  /** HH:MM */
  time: string;
  /** Euro pro Person, 0 = kostenlos */
  cost: number;
  costNote?: string;
  area: string;
  /** Öffentlicher Treffpunkt */
  place: string;
  blurb: string;
  /** Personen-IDs, die schon Interesse haben */
  interested: string[];
  own?: boolean;
}

export interface ChatMessage {
  id: string;
  from: string; // Personen-ID oder "system"
  text: string;
  at: string; // ISO-Zeitstempel
}

export interface Meeting {
  planId: string;
  memberIds: string[]; // inkl. "me"
  confirmed: string[];
}

export interface Rematch {
  activity: string;
  emoji: string;
  date: string;
  time: string;
  place: string;
  accepted: string[];
}

/** Eigenes Profil – alles außer dem Vornamen ist freiwillig */
export interface Profile {
  name: string;
  age: number | null;
  hobbies: string[];
  /** verkleinertes Foto als Data-URL, nur auf diesem Gerät gespeichert */
  photo: string | null;
  /** Foto erst zeigen, wenn die Runde steht (Standard: an) */
  photoAfterConfirm: boolean;
  showAge: boolean;
}

export interface DemoState {
  v: 1;
  /** Demo-Start (yyyy-mm-dd); Demo-Termine werden davon abgeleitet */
  start: string;
  inviteAccepted: boolean;
  slots: string[];
  /** Umkreis in km um das Wohnheim */
  radius: number;
  decisions: Record<string, Decision>;
  history: string[];
  ownPlans: Plan[];
  meeting: Meeting | null;
  chat: ChatMessage[];
  pendingReplies: number;
  rematch: Rematch | null;
  profile: Profile;
}
