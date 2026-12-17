"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { useLive } from "@/components/LiveProvider";
import { RequireProfile } from "@/components/LiveShell";
import { PlanCard } from "@/components/PlanCard";
import { addDays, todayISO } from "@/lib/dates";
import { ACTIVITY_SUGGESTIONS } from "@/lib/demo";
import { colorFor, errorText, toTimestamp } from "@/lib/live";
import { supabase } from "@/lib/supabase";
import type { Plan } from "@/lib/types";

const COST_PRESETS = [0, 5, 10];
const AREA_SUGGESTIONS = ["Rund ums Wohnheim", "Campus", "Innenstadt", "Altstadt"];

type Field = "activity" | "date" | "time" | "cost" | "area" | "place";

export default function LiveCreatePage() {
  return (
    <RequireProfile>
      <CreatePlan />
    </RequireProfile>
  );
}

function CreatePlan() {
  const { dorm, profile, session, showToast } = useLive();
  const router = useRouter();
  const [activity, setActivity] = useState("");
  const [date, setDate] = useState(addDays(todayISO(), 2));
  const [time, setTime] = useState("18:00");
  const [cost, setCost] = useState("");
  const [area, setArea] = useState("");
  const [place, setPlace] = useState("");
  const [blurb, setBlurb] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [busy, setBusy] = useState(false);
  const refs: Record<Field, React.RefObject<HTMLInputElement | null>> = {
    activity: useRef<HTMLInputElement>(null),
    date: useRef<HTMLInputElement>(null),
    time: useRef<HTMLInputElement>(null),
    cost: useRef<HTMLInputElement>(null),
    area: useRef<HTMLInputElement>(null),
    place: useRef<HTMLInputElement>(null),
  };
  const costNum = cost === "" ? 0 : Number(cost.replace(",", "."));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Partial<Record<Field, string>> = {};
    if (activity.trim().length < 2) errs.activity = "Was habt ihr vor?";
    if (!date) errs.date = "Wähle ein Datum.";
    if (!time) errs.time = "Wähle eine Uhrzeit.";
    if (date && time && new Date(`${date}T${time}:00`) <= new Date()) errs.time = "Der Termin liegt in der Vergangenheit.";
    if (Number.isNaN(costNum) || costNum < 0 || costNum > 200) errs.cost = "Bitte einen Betrag zwischen 0 und 200 €.";
    if (area.trim().length < 2) errs.area = "Wo ungefähr?";
    if (place.trim().length < 3) errs.place = "Bitte einen öffentlichen Treffpunkt angeben.";
    setErrors(errs);
    const first = (Object.keys(refs) as Field[]).find((k) => errs[k]);
    if (first) {
      refs[first].current?.focus();
      return;
    }
    setBusy(true);
    const { data, error } = await supabase()
      .from("plans")
      .insert({
        activity: activity.trim(),
        starts_at: toTimestamp(date, time),
        cost_cents: Math.round(costNum * 100),
        area: area.trim(),
        place: place.trim(),
        blurb: blurb.trim() || null,
      })
      .select("id")
      .single();
    setBusy(false);
    if (error) {
      showToast(errorText(error));
      return;
    }
    showToast("Dein Plan hängt! Du hast den ersten Streifen.");
    router.push(`/live/runde?id=${data.id}`);
  };

  const errCount = Object.values(errors).filter(Boolean).length;
  const err = (k: Field) =>
    errors[k] ? (
      <p id={`${k}-error`} className="field-error">
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: Field) => ({
    "aria-invalid": !!errors[k],
    "aria-describedby": errors[k] ? `${k}-error` : undefined,
  });

  const preview: Plan = {
    id: "preview",
    activity: activity.trim() || "Deine Aktivität",
    emoji: "",
    tone: "apricot",
    date: date || todayISO(),
    time: time || "18:00",
    cost: Number.isNaN(costNum) ? 0 : costNum,
    area: area.trim() || "Gegend",
    place: place.trim() || "Öffentlicher Treffpunkt",
    blurb: blurb.trim(),
    interested: [],
  };

  return (
    <div className="page">
      <h1 className="h-page">Plan aushängen</h1>
      <p className="lead">Zwei weitere Bewohnerinnen können mitkommen. Die Runde ist voll, wenn alle Streifen weg sind.</p>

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
            maxLength={60}
            onChange={(e) => setActivity(e.target.value)}
            placeholder="z. B. Kochabend im Gemeinschaftsraum"
            {...aria("activity")}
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
              min={todayISO()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              {...aria("date")}
            />
            {err("date")}
          </div>
          <div className="field">
            <label htmlFor="time">Uhrzeit</label>
            <input ref={refs.time} id="time" type="time" value={time} onChange={(e) => setTime(e.target.value)} {...aria("time")} />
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
              placeholder="0"
              onChange={(e) => setCost(e.target.value.replace(/[^\d.,]/g, ""))}
              {...aria("cost")}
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
          {err("cost")}
        </div>

        <div className="field">
          <label htmlFor="area">Gegend</label>
          <input
            ref={refs.area}
            id="area"
            value={area}
            maxLength={40}
            onChange={(e) => setArea(e.target.value)}
            placeholder={`z. B. Innenstadt${dorm ? `, ${dorm.city}` : ""}`}
            {...aria("area")}
          />
          <div className="chip-row">
            {AREA_SUGGESTIONS.map((a) => (
              <button
                key={a}
                type="button"
                className={`chip${area === a ? " on" : ""}`}
                aria-pressed={area === a}
                onClick={() => setArea(a)}
              >
                {a}
              </button>
            ))}
          </div>
          {err("area")}
        </div>

        <div className="field">
          <label htmlFor="place">Öffentlicher Treffpunkt</label>
          <input
            ref={refs.place}
            id="place"
            value={place}
            maxLength={100}
            onChange={(e) => setPlace(e.target.value)}
            placeholder="z. B. Eingang Mensa, Marktbrunnen"
            {...aria("place")}
          />
          <p className="hint">Bitte einen belebten, öffentlichen Ort – keine Privatadressen.</p>
          {err("place")}
        </div>

        <div className="field">
          <label htmlFor="blurb">
            Kurze Beschreibung <span className="optional">optional</span>
          </label>
          <textarea id="blurb" rows={3} maxLength={300} value={blurb} onChange={(e) => setBlurb(e.target.value)} />
        </div>

        <section className="preview" aria-labelledby="preview-title">
          <h2 id="preview-title" className="h-section">
            So sieht dein Zettel aus
          </h2>
          <PlanCard
            plan={preview}
            headingLevel="h3"
            live={{
              names: [profile?.first_name ?? "Du"],
              colors: [colorFor(session?.user.id ?? "")],
              city: dorm?.city ?? "",
            }}
          />
        </section>

        <div className="action-block sticky-action">
          <button type="submit" className="btn btn-primary btn-block" aria-disabled={busy}>
            {busy ? "Wird ausgehängt …" : "Plan aushängen"}
          </button>
        </div>
      </form>
    </div>
  );
}
