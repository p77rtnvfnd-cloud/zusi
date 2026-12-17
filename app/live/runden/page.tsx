"use client";

import Link from "next/link";
import { RequireProfile } from "@/components/LiveShell";
import { useFeed } from "@/components/useFeed";
import { Icon, Tally } from "@/components/ui";
import { longDate, relativeDay, toISODate } from "@/lib/dates";
import { GROUP, localTime, type FeedRow } from "@/lib/live";

export default function RoundsPage() {
  return (
    <RequireProfile>
      <Rounds />
    </RequireProfile>
  );
}

function stateOf(r: FeedRow): { label: string; done: number; unit: string; tone: "act" | "wait" | "ok" } {
  if (r.status === "open") return { label: "Wartet auf Zusagen", done: r.member_ids.length, unit: "Streifen weg", tone: "wait" };
  if (r.confirmed_count < GROUP) return { label: "Bitte bestätigen", done: r.confirmed_count, unit: "bestätigt", tone: "act" };
  return { label: "Alle sind dabei", done: GROUP, unit: "bestätigt", tone: "ok" };
}

function Rounds() {
  const { rows, error, reload } = useFeed();
  const mine = (rows ?? []).filter((r) => r.i_am_member && r.status !== "cancelled");
  const upcoming = mine.filter((r) => new Date(r.starts_at) > new Date());
  const past = mine.filter((r) => new Date(r.starts_at) <= new Date());

  const item = (r: FeedRow) => {
    const s = stateOf(r);
    const day = toISODate(new Date(r.starts_at));
    return (
      <li key={r.id}>
        <Link href={`/live/runde?id=${r.id}`} className={`round-item tone-${s.tone}`}>
          <span className="round-top">
            <strong className="round-title">{r.activity}</strong>
            {r.rematch_of && <span className="pill pill-wait">Nochmal</span>}
          </span>
          <span className="round-when">
            {relativeDay(day)}, {longDate(day)} · {localTime(r.starts_at)} Uhr · {r.area}
          </span>
          <span className="round-who">{r.member_names.join(", ")}</span>
          <Tally done={s.done} total={GROUP} label={s.unit} />
          <span className={`round-state ${s.tone}`}>{s.label}</span>
        </Link>
      </li>
    );
  };

  return (
    <div className="page">
      <h1 className="h-page">Deine Runden</h1>
      {error && (
        <p className="form-summary" role="alert">
          {error}{" "}
          <button type="button" className="link-btn" onClick={() => void reload()}>
            Nochmal laden
          </button>
        </p>
      )}
      {rows === null ? (
        <p className="loading" aria-busy="true">
          Wird geladen …
        </p>
      ) : mine.length === 0 ? (
        <section className="done-card">
          <span className="tape" aria-hidden="true" />
          <p className="lead">Noch keine Runde. Reiß auf der Pinnwand einen Streifen ab oder häng selbst etwas auf.</p>
          <Link href="/live/entdecken" className="btn btn-primary btn-block">
            <Icon name="cards" size={20} /> Zur Pinnwand
          </Link>
        </section>
      ) : (
        <>
          {upcoming.length > 0 && <ul className="round-list">{upcoming.map(item)}</ul>}
          {past.length > 0 && (
            <>
              <h2 className="h-section">Vorbei</h2>
              <ul className="round-list">{past.map(item)}</ul>
            </>
          )}
        </>
      )}
    </div>
  );
}
