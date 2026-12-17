"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { LIVE_CONFIGURED } from "@/lib/supabase";
import { useDemo } from "@/components/DemoStore";
import { InstallHint } from "@/components/InstallHint";
import { LegalLinks } from "@/components/Legal";
import { Icon } from "@/components/ui";
import { addDays, dayMonth, longDate, PART_LABEL, slotId, weekdayShort } from "@/lib/dates";
import { CITY, DORM, INVITER } from "@/lib/demo";
import type { DayPart } from "@/lib/types";

const PARTS: DayPart[] = ["tag", "abend"];

export default function InvitePage() {
  const { state, update } = useDemo();
  const router = useRouter();
  const [adult, setAdult] = useState(state.inviteAccepted);
  const [error, setError] = useState<"slots" | "adult" | null>(null);
  const slotsRef = useRef<HTMLFieldSetElement>(null);
  const adultRef = useRef<HTMLInputElement>(null);

  const days = useMemo(
    () => Array.from({ length: 6 }, (_, i) => addDays(state.start, i + 1)),
    [state.start],
  );
  const count = state.slots.length;

  const toggle = (id: string) => {
    setError(null);
    update((s) => ({
      ...s,
      slots: s.slots.includes(id) ? s.slots.filter((x) => x !== id) : [...s.slots, id],
    }));
  };

  const accept = () => {
    if (count === 0) {
      setError("slots");
      slotsRef.current?.querySelector("button")?.focus();
      return;
    }
    if (!adult) {
      setError("adult");
      adultRef.current?.focus();
      return;
    }
    update((s) => ({ ...s, inviteAccepted: true }));
    router.push("/entdecken");
  };

  return (
    <div className="page invite">
      <InstallHint />
      <section className="invite-note" aria-labelledby="invite-title">
        <span className="tape" aria-hidden="true" />
        <p className="eyebrow">
          Einladung von {INVITER.name} <span className="demo-mini">Demo</span> · {INVITER.house}
        </p>
        <h1 id="invite-title" className="display">
          Kommst du <em>mit?</em>
        </h1>
        <p className="lead">
          Zusi ist das Schwarze Brett vom {DORM} <span className="demo-mini">Demo</span> – nur digital. Kleine Pläne in{" "}
          {CITY} <span className="demo-mini">Demo</span>, immer zu dritt, immer an öffentlichen Orten.
        </p>
        <ul className="promise">
          <li>
            <Icon name="group" size={18} /> Feste Dreiergruppen statt Fremden-Chats
          </li>
          <li>
            <Icon name="pin" size={18} /> Treffpunkte sind immer öffentlich
          </li>
          <li>
            <Icon name="shield" size={18} /> Nur volljährige, verifizierte Bewohnerinnen
          </li>
        </ul>
      </section>

      <fieldset
        ref={slotsRef}
        className="slot-picker"
        aria-describedby="slot-status"
        aria-invalid={error === "slots" || undefined}
      >
        <legend>
          <span className="step-no">1</span> Wann hast du diese Woche Zeit?
        </legend>
        <p className="hint">Tippe alle Zeitfenster an, die für dich passen.</p>
        <div className="slot-grid">
          {days.map((d) => (
            <div key={d} className="slot-row" role="group" aria-label={longDate(d)}>
              <span className="slot-day" aria-hidden="true">
                <b>{weekdayShort(d)}</b>
                <small>{dayMonth(d)}</small>
              </span>
              {PARTS.map((part) => {
                const id = slotId(d, part);
                const on = state.slots.includes(id);
                return (
                  <button
                    key={part}
                    type="button"
                    className={`slot${on ? " on" : ""}`}
                    aria-pressed={on}
                    aria-label={`${longDate(d)}, ${PART_LABEL[part]}`}
                    onClick={() => toggle(id)}
                  >
                    {on && <Icon name="check" size={16} />}
                    {PART_LABEL[part]}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </fieldset>

      <label className={`check-row${error === "adult" ? " invalid" : ""}`}>
        <input
          ref={adultRef}
          type="checkbox"
          checked={adult}
          onChange={(e) => {
            setAdult(e.target.checked);
            setError(null);
          }}
          aria-describedby="adult-hint"
        />
        <span>
          Ich bin mindestens 18 und wohne im {DORM}.
          <small id="adult-hint">Im Pilot über den Wohnheimausweis bestätigt (Demo).</small>
        </span>
      </label>

      <div className="action-block sticky-action">
        <p id="slot-status" className={`state-line${error ? " error" : ""}`} aria-live="polite">
          {error === "slots"
            ? "Wähle mindestens ein Zeitfenster."
            : error === "adult"
              ? "Bitte bestätige, dass du volljährig bist und im Wohnheim wohnst."
              : count === 0
                ? "Noch kein Zeitfenster gewählt"
                : `${count} ${count === 1 ? "Zeitfenster" : "Zeitfenster"} gewählt – passt!`}
        </p>
        <button type="button" className="btn btn-primary btn-block" onClick={accept}>
          {state.inviteAccepted ? "Weiter zu den Plänen" : "Einladung annehmen & Pläne ansehen"}
        </button>
      </div>
      {LIVE_CONFIGURED && (
        <p className="hint center">
          Du hast einen Einladungscode von deinem Wohnheim? <Link href="/live">Zur echten App</Link>
        </p>
      )}
      <LegalLinks />
    </div>
  );
}
