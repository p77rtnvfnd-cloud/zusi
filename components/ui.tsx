import type { ReactNode } from "react";
import { PEOPLE } from "@/lib/demo";

type IconName =
  | "cards"
  | "group"
  | "plus"
  | "reset"
  | "pin"
  | "check"
  | "x"
  | "undo"
  | "shield"
  | "send"
  | "euro"
  | "clock"
  | "user"
  | "camera";

const PATHS: Record<IconName, ReactNode> = {
  cards: (
    <>
      <rect x="4" y="6" width="12" height="15" rx="2.5" />
      <path d="M8 3h9.5A2.5 2.5 0 0 1 20 5.5V17" />
    </>
  ),
  group: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <circle cx="17" cy="9.5" r="2.6" />
      <path d="M3.5 19.5c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5M14.5 14.6c.8-.4 1.6-.6 2.5-.6 2.2 0 3.9 1.4 4.4 4.3" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  reset: (
    <>
      <path d="M4 12a8 8 0 1 0 2.4-5.7" />
      <path d="M4 4v4.5h4.5" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  x: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  undo: (
    <>
      <path d="M9 7 4.5 11.5 9 16" />
      <path d="M5 11.5h9a5 5 0 0 1 0 10h-2" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 5 6v5.5c0 4.3 3 7.8 7 9.5 4-1.7 7-5.2 7-9.5V6l-7-3Z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </>
  ),
  send: <path d="M4 12 20 4l-6 16-2.5-6.5L4 12Z" />,
  euro: (
    <>
      <path d="M17 6.5A6.5 6.5 0 1 0 17 17.5" />
      <path d="M4.5 10.5h9M4.5 13.5h9" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.8" />
      <path d="M4.5 20c.9-3.8 3.9-6 7.5-6s6.6 2.2 7.5 6" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2L9.2 5h5.6l1.5 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5Z" />
      <circle cx="12" cy="12.8" r="3.3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
};

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}

export function Avatar({
  id,
  size = 40,
  photo,
  initial,
  name,
  color,
}: {
  id: string;
  size?: number;
  /** Foto-URL; nur übergeben, wenn es gezeigt werden darf */
  photo?: string | null;
  /** eigene Initiale statt „Du“ */
  initial?: string;
  /** echte Personen (nicht aus den Demo-Daten) */
  name?: string;
  color?: string;
}) {
  const p = name ? { name, color: color ?? "#9e2f5c" } : PEOPLE[id];
  const label = p ? p.name : "?";
  if (photo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="avatar avatar-photo" src={photo} alt="" width={size} height={size} style={{ width: size, height: size }} />;
  }
  return (
    <span
      className="avatar"
      style={{ width: size, height: size, background: p?.color ?? "#888", fontSize: size * 0.4 }}
      aria-hidden="true"
    >
      {id === "me" ? initial || "Du" : label.charAt(0).toUpperCase()}
    </span>
  );
}

export function DemoName({ id }: { id: string }) {
  if (id === "me") return <>Du</>;
  return (
    <>
      {PEOPLE[id]?.name ?? "Jemand"} <span className="demo-mini">Demo</span>
    </>
  );
}

/** Fortschrittsanzeige „2 von 3 Zusagen“ – Segmente + Text */
export function Tally({
  done,
  total,
  label = "Zusagen",
}: {
  done: number;
  total: number;
  label?: string;
}) {
  return (
    <div className="tally">
      <span className="tally-bar" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={i < done ? "on" : ""} />
        ))}
      </span>
      <span className="tally-text">
        <strong>
          {done} von {total}
        </strong>{" "}
        {label}
      </span>
    </div>
  );
}
