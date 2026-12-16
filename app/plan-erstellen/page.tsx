"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { useDemo } from "@/components/DemoStore";
import { PlanCard } from "@/components/PlanCard";
import { addDays, todayISO } from "@/lib/dates";
import { ACTIVITY_SUGGESTIONS, AREAS, guessEmoji, toneFor, uid } from "@/lib/demo";
import type { Plan } from "@/lib/types";

type Field = "activity" | "date" | "time" | "cost" | "area";
const COST_PRESETS = [0, 5, 10];

export default function CreatePlanPage() {
  const { state, update, showToast } = useDemo();
  const router = useRouter();
  const [activity, setActivity] = useState("");
  const [date, setDate] = useState(() => addDays(todayISO(), 2));
  const [time, setTime] = useState("19:00");
  const [cost, setCost] = useState("");
  const [area, setArea] = useState("");
  const [place, setPlace] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const refs = {
    activity: useRef<HTMLInputElement>(null),
    date: useRef<HTMLInputElement>(null),
    time: useRef<HTMLInputElement>(null),
    cost: useRef<HTMLInputElement>(null),
    area: useRef<HTMLFieldSetElement>(null),
  };

  const costNum = cost === "" ? NaN : Number(cost.replace(",", "."));

  const preview: Plan = {
    id: "preview",
    activity: activity.trim() || "Deine Aktivität",
    emoji: guessEmoji(activity),
    tone: toneFor(state.ownPlans.length),
    date: date || todayISO(),
    time: time || "--:--",
    cost: Number.isFinite(costNum) ? costNum : 0,
    area: area || "Gegend wählen",
    place: place.trim() || "Wird mit der Gruppe abgestimmt",
    blurb: "Ausgehängt von dir.",
    interested: [],
    own: true,
  };

  const validate = () => {
    const e: Partial<Record<Field, string>> = {};
    if (!activity.trim()) e.activity = "Was habt ihr vor? Gib eine Aktivität an.";
    if (!date) e.date = "Wähle ein Datum.";
    else if (date < todayISO()) e.date = "Das Datum liegt in der Vergangenheit.";
    if (!time) e.time = "Wähle eine Uhrzeit.";
    if (cost === "") e.cost = "Gib die Kosten an – 0 € für kostenlos.";
    else if (!Number.isFinite(costNum) || costNum < 0) e.cost = "Bitte eine Zahl ab 0 € eingeben.";
    if (!area) e.area = "Wähle eine Gegend.";
    return e;
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    const first = (Object.keys(refs) as Field[]).find((k) => e[k]);
    if (first) {
      const el = refs[first].current;
      if (el instanceof HTMLFieldSetElement) el.querySelector("input")?.focus();
      else el?.focus();
      return;
    }
    const plan: Plan = {
      ...preview,
      id: `own-${uid()}`,
      activity: activity.trim(),
      cost: Math.round(costNum * 100) / 100,
      blurb: "Ausgehängt von dir – Bewohnerinnen können sich einen Streifen abreißen.",
    };
    update((s) => ({ ...s, ownPlans: [...s.ownPlans, plan] }));
    showToast("Dein Plan hängt jetzt am Brett.");
    router.push(`/entdecken?neu=${plan.id}#eigene`);
  };

  const err = (f: Field) =>
    errors[f] ? (
      <p id={`${f}-error`} className="field-error">
        {errors[f]}
      </p>
    ) : null;
  const errCount = Object.keys(errors).length;

  return (
    <div className="page create">
      <p className="eyebrow">Eigener Aushang</p>
      <h1 className="h-page">Plan aushängen</h1>
      <p className="lead">Zwei weitere Bewohnerinnen können mitkommen. Die Gruppe ist voll, wenn alle Streifen weg sind.</p>

      {errCount > 0 && (
        <p className="form-summary" role="alert">
          {errCount === 1 ? "Ein Feld fehlt noch." : `${errCount} Felder fehlen noch.`}
        </p>
      )}

      <form className="form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="activity">Aktivität</label>
          <input
            ref={refs.activity}
            id="activity"
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            placeholder="z. B. Kochabend im Gemeinschaftsraum"
            maxLength={60}
            aria-invalid={!!errors.activity}
            aria-describedby={errors.activity ? "activity-error" : undefined}
          />
          <div className="chip-row" aria-label="Vorschläge">
            {ACTIVITY_SUGGESTIONS.map((s) => (
              <button
                key={s.label}
                type="button"
                className={`chip${activity === s.label ? " on" : ""}`}
                aria-pressed={activity === s.label}
                onClick={() => setActivity(s.label)}
              >
                {s.label}
              </button>
            ))}
          </div>
          {err("activity")}
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="date">Datum</label>
            <input
              ref={refs.date}
              id="date"
              type="date"
              value={date}
              min={todayISO()}
              onChange={(e) => setDate(e.target.value)}
              aria-invalid={!!errors.date}
              aria-describedby={errors.date ? "date-error" : undefined}
            />
            {err("date")}
          </div>
          <div className="field">
            <label htmlFor="time">Uhrzeit</label>
            <input
              ref={refs.time}
              id="time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              aria-invalid={!!errors.time}
              aria-describedby={errors.time ? "time-error" : undefined}
            />
            {err("time")}
          </div>
        </div>

        <div className="field">
          <label htmlFor="cost">Kosten pro Person</label>
          <div className="input-affix">
            <input
              ref={refs.cost}
              id="cost"
              inputMode="decimal"
              value={cost}
              onChange={(e) => setCost(e.target.value.replace(/[^\d.,]/g, ""))}
              placeholder="0"
              aria-invalid={!!errors.cost}
              aria-describedby={`cost-hint${errors.cost ? " cost-error" : ""}`}
            />
            <span aria-hidden="true">€</span>
          </div>
          <div className="chip-row">
            {COST_PRESETS.map((c) => (
              <button
                key={c}
                type="button"
                className={`chip${cost !== "" && costNum === c ? " on" : ""}`}
                aria-pressed={cost !== "" && costNum === c}
                onClick={() => setCost(String(c))}
              >
                {c === 0 ? "Kostenlos" : `${c} €`}
              </button>
            ))}
          </div>
          <p id="cost-hint" className="hint">
            0 € = kostenlos. Ehrlich schätzen hilft allen.
          </p>
          {err("cost")}
        </div>

        <fieldset
          ref={refs.area}
          className="field"
          aria-invalid={!!errors.area}
          aria-describedby={errors.area ? "area-error" : undefined}
        >
          <legend>Gegend</legend>
          <div className="chip-row">
            {AREAS.map((a) => (
              <label key={a} className={`chip${area === a ? " on" : ""}`}>
                <input type="radio" name="area" value={a} checked={area === a} onChange={() => setArea(a)} />
                {a}
              </label>
            ))}
          </div>
          {err("area")}
        </fieldset>

        <div className="field">
          <label htmlFor="place">
            Öffentlicher Treffpunkt <span className="optional">optional</span>
          </label>
          <input
            id="place"
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            placeholder="z. B. Eingang Mensa, Marktbrunnen"
            maxLength={80}
            aria-describedby="place-hint"
          />
          <p id="place-hint" className="hint">
            Bitte einen belebten, öffentlichen Ort – keine Privatadressen.
          </p>
        </div>

        <section className="preview" aria-labelledby="preview-title">
          <h2 id="preview-title" className="h-section">
            So sieht dein Zettel aus
          </h2>
          <PlanCard plan={preview} headingLevel="h3" />
        </section>

        <div className="action-block sticky-action">
          <button type="submit" className="btn btn-primary btn-block">
            Plan aushängen
          </button>
        </div>
      </form>
    </div>
  );
}
