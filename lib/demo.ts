import { addDays, todayISO } from "./dates";
import type {
  Profile, DemoState, Person, Plan, Tone } from "./types";

/** Alle Personen sind erfunden (Demo). */
export const PEOPLE: Record<string, Person> = {
  me: { id: "me", name: "Du", color: "#22172B" },
  aylin: { id: "aylin", name: "Aylin", age: 22, house: "Haus B", study: "Psychologie", hobbies: ["Yoga", "Kochen", "Konzerte"], color: "#7B5CC4" },
  jule: { id: "jule", name: "Jule", age: 24, house: "Haus A", study: "Maschinenbau", hobbies: ["Bouldern", "Brettspiele"], color: "#1F7A63" },
  mira: { id: "mira", name: "Mira", age: 21, house: "Haus B", study: "Lehramt", hobbies: ["Töpfern", "Lesen", "Flohmärkte"], color: "#C2462E" },
  sena: { id: "sena", name: "Sena", age: 23, house: "Haus C", study: "Informatik", hobbies: ["Pubquiz", "Laufen", "Gaming"], color: "#2F6DB5" },
  paula: { id: "paula", name: "Paula", age: 20, house: "Haus A", study: "Medienwissenschaft", hobbies: ["Fotografie", "Flohmärkte", "Konzerte"], color: "#A0662B" },
};

export const DORM = "Wohnheim Lindenhof";
/** Erfundene Demo-Stadt */
export const CITY = "Musterstadt";
export const RADIUS_OPTIONS = [2, 5, 10] as const;
export const DEFAULT_RADIUS = 5;
export const INVITER = PEOPLE.mira;

export const AREAS = [
  "Altstadt",
  "Uni-Viertel",
  "Nordstadt",
  "Am Kanal",
  "Innenstadt",
  "Rund ums Wohnheim",
] as const;

/** Lage der Gegenden relativ zum Wohnheim: Entfernung (km) und Richtung (Grad, 0 = Osten) */
export const AREA_INFO: Record<string, { km: number; angle: number }> = {
  Altstadt: { km: 2.4, angle: 200 },
  "Uni-Viertel": { km: 1.1, angle: 320 },
  Nordstadt: { km: 3.2, angle: 265 },
  "Am Kanal": { km: 4.6, angle: 25 },
  Innenstadt: { km: 1.9, angle: 150 },
  "Rund ums Wohnheim": { km: 0.3, angle: 90 },
};

export function distanceOf(area: string): number {
  return AREA_INFO[area]?.km ?? 2;
}

export function formatKm(km: number): string {
  if (km < 1) return `${Math.round(km * 1000 / 50) * 50} m`;
  return `${km.toLocaleString("de-DE", { maximumFractionDigits: 1 })} km`;
}

/** grobe Fahrrad-Zeit, ca. 15 km/h */
export function bikeMinutes(km: number): number {
  return Math.max(2, Math.round((km / 15) * 60));
}

/** Vier Demo-Pläne – Termine relativ zum Demo-Start. */
export function seedPlans(start: string): Plan[] {
  return [
    {
      id: "bouldern",
      activity: "Bouldern für Einsteigerinnen",
      emoji: "🧗‍♀️",
      tone: "apricot",
      date: addDays(start, 1),
      time: "18:30",
      cost: 11,
      costNote: "Studi-Tarif, Schuhe inklusive",
      area: "Nordstadt",
      place: "Haupteingang Boulderhalle „Griffig“",
      blurb: "Keine Vorkenntnisse nötig – wir starten an den leichten Wänden.",
      interested: ["aylin", "jule"],
    },
    {
      id: "pubquiz",
      activity: "Pubquiz im „Kronkorken“",
      emoji: "🧠",
      tone: "lilac",
      date: addDays(start, 2),
      time: "20:00",
      cost: 3,
      costNote: "Startgeld pro Person, Getränke extra",
      area: "Uni-Viertel",
      place: "Vor der Bar am Campusplatz",
      blurb: "Fünf Runden Allgemeinwissen. Teamname wird vor Ort ausgedacht.",
      interested: ["sena", "mira"],
    },
    {
      id: "flohmarkt",
      activity: "Flohmarkt-Bummel",
      emoji: "🛍️",
      tone: "butter",
      date: addDays(start, 3),
      time: "11:00",
      cost: 0,
      costNote: "Nur was du kaufen willst",
      area: "Altstadt",
      place: "Marktbrunnen am Rathausplatz",
      blurb: "Durch die Stände stöbern, danach optional Kaffee.",
      interested: ["jule", "paula"],
    },
    {
      id: "toepfern",
      activity: "Tassen töpfern",
      emoji: "🏺",
      tone: "mint",
      date: addDays(start, 4),
      time: "15:00",
      cost: 18,
      costNote: "Material und Brennen inklusive",
      area: "Am Kanal",
      place: "Eingang Kulturzentrum Kanalhaus",
      blurb: "Offenes Atelier, zwei Stunden. Die Tassen holt ihr später ab.",
      interested: ["aylin", "sena"],
    },
  ];
}

export const ACTIVITY_SUGGESTIONS = [
  { label: "Kochabend", emoji: "🍝" },
  { label: "Kino", emoji: "🎬" },
  { label: "Brunch", emoji: "🥐" },
  { label: "Laufen am Kanal", emoji: "🏃‍♀️" },
  { label: "Lernsession", emoji: "📚" },
  { label: "Museum", emoji: "🖼️" },
];

const EMOJI_RULES: [RegExp, string][] = [
  [/koch|essen|back|pizza|pasta/i, "🍝"],
  [/kino|film|serie/i, "🎬"],
  [/brunch|frühstück|caf[eé]|kaffee/i, "🥐"],
  [/lauf|jogg|sport|yoga|schwimm/i, "🏃‍♀️"],
  [/lern|bibliothek|bib\b|klausur/i, "📚"],
  [/museum|ausstellung|kunst|galerie/i, "🖼️"],
  [/spiel|brettspiel/i, "🎲"],
  [/spazier|wander|park/i, "🚶‍♀️"],
  [/boulder|kletter/i, "🧗‍♀️"],
  [/quiz/i, "🧠"],
  [/flohmarkt|shopping|einkauf/i, "🛍️"],
  [/töpfer|basteln|malen|stricken/i, "🏺"],
  [/konzert|musik|tanz|karaoke/i, "🎶"],
];

export function guessEmoji(activity: string): string {
  for (const [re, emoji] of EMOJI_RULES) if (re.test(activity)) return emoji;
  return "✨";
}

export function toneFor(index: number): Tone {
  const tones: Tone[] = ["sky", "apricot", "mint", "lilac", "butter"];
  return tones[index % tones.length];
}

export const CHAT_REPLIES: Record<string, string[]> = {
  aylin: [
    "Klingt gut! Ich bin eher fünf Minuten zu früh da 😄",
    "Ich kann auch gern vorher kurz bei euch im Haus vorbeikommen.",
    "Perfekt, freu mich!",
  ],
  jule: [
    "Super, bis dann! Ich komm direkt aus der Vorlesung.",
    "Wer hat Lust, danach noch was essen zu gehen?",
    "Daumen hoch 👍",
  ],
  default: ["Gute Idee!", "Bin dabei 🙂", "Passt für mich."],
};

export function createInitialState(): DemoState {
  return {
    v: 1,
    start: todayISO(),
    inviteAccepted: false,
    slots: [],
    radius: DEFAULT_RADIUS,
    decisions: {},
    history: [],
    ownPlans: [],
    meeting: null,
    chat: [],
    pendingReplies: 0,
    rematch: null,
    profile: createEmptyProfile(),
  };
}

export const MAX_HOBBIES = 5;
export const HOBBY_SUGGESTIONS = [
  "Bouldern",
  "Pubquiz",
  "Töpfern",
  "Flohmärkte",
  "Kochen",
  "Laufen",
  "Yoga",
  "Brettspiele",
  "Konzerte",
  "Lesen",
  "Fotografie",
  "Tanzen",
];

export function createEmptyProfile(): Profile {
  return { name: "", age: null, hobbies: [], photo: null, photoAfterConfirm: true, showAge: true };
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function personName(id: string): string {
  return PEOPLE[id]?.name ?? "Jemand";
}

export function joinNames(names: string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} und ${names[names.length - 1]}`;
}
