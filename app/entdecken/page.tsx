"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDemo } from "@/components/DemoStore";
import { PlanCard } from "@/components/PlanCard";
import { SwipeDeck } from "@/components/SwipeDeck";
import { Icon } from "@/components/ui";
import { slotOfPlan } from "@/lib/dates";
import { AreaMap } from "@/components/AreaMap";
import { CITY, DORM, RADIUS_OPTIONS, distanceOf, formatKm } from "@/lib/demo";
import type { Decision, Plan } from "@/lib/types";

export default function DiscoverPage() {
  const { state, plans, update } = useDemo();
  const [newId, setNewId] = useState<string | null>(null);
  const [showMap, setShowMap] = useState(false);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const wasOpen = useRef(false);

  const radius = state.radius ?? 5;
  const nearby = plans.filter((p) => distanceOf(p.area) <= radius);
  const hiddenCount = plans.length - nearby.length;
  const open = nearby.filter((p) => !state.decisions[p.id]);
  const decided = nearby.length - open.length;
  const yesPlans = plans.filter((p) => state.decisions[p.id] === "yes");
  const matches = useCallback((p: Plan) => state.slots.includes(slotOfPlan(p)), [state.slots]);

  const decide = useCallback(
    (id: string, d: Decision) =>
      update((s) => ({
        ...s,
        decisions: { ...s.decisions, [id]: d },
        history: [...s.history.filter((h) => h !== id), id],
      })),
    [update],
  );

  const undo = () =>
    update((s) => {
      const last = s.history[s.history.length - 1];
      if (!last) return s;
      const decisions = { ...s.decisions };
      delete decisions[last];
      return { ...s, decisions, history: s.history.slice(0, -1) };
    });

  // Neu erstellten Plan hervorheben (?neu=ID)
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("neu");
    if (!id) return;
    setNewId(id);
    requestAnimationFrame(() => {
      const el = document.getElementById(`plan-${id}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus({ preventScroll: true });
    });
  }, []);

  // Fokus auf die Zusammenfassung, sobald der letzte Zettel entschieden ist
  useEffect(() => {
    if (open.length > 0) wasOpen.current = true;
    else if (wasOpen.current) doneRef.current?.focus();
  }, [open.length]);

  return (
    <div className="page discover">
      {!state.inviteAccepted && (
        <p className="notice">
          Tipp: Starte mit der <Link href="/">Einladung</Link> und wähle deine Zeitfenster – dann zeigen die Zettel, was
          zu dir passt.
        </p>
      )}

      <section className="locbar" aria-labelledby="loc-title">
        <div className="locbar-top">
          <p id="loc-title" className="loc-where">
            <Icon name="pin" size={18} />
            <span>
              <strong>{CITY}</strong> <span className="demo-mini">Demo</span>
              <small>rund um den {DORM}</small>
            </span>
          </p>
          <button
            type="button"
            className="link-btn"
            aria-expanded={showMap}
            aria-controls="area-map-panel"
            onClick={() => setShowMap((v) => !v)}
          >
            {showMap ? "Karte ausblenden" : "Auf Karte zeigen"}
          </button>
        </div>
        <fieldset className="radius-pick">
          <legend>Umkreis</legend>
          <div className="seg">
            {RADIUS_OPTIONS.map((r) => (
              <label key={r} className={radius === r ? "on" : ""}>
                <input
                  type="radio"
                  name="radius"
                  value={r}
                  checked={radius === r}
                  onChange={() => update((s) => ({ ...s, radius: r }))}
                />
                {r} km
              </label>
            ))}
          </div>
        </fieldset>
        <p className="loc-count" aria-live="polite">
          {nearby.length} von {plans.length} Aushängen im Umkreis
          {hiddenCount > 0 ? ` · ${hiddenCount} weiter weg ausgeblendet` : ""}
        </p>
        {showMap && (
          <div id="area-map-panel" className="map-panel">
            <AreaMap plans={nearby} radius={radius} />
            <ol className="map-legend">
              {nearby.map((p) => (
                <li key={p.id}>
                  <strong>{p.activity}</strong> · {p.area} · {formatKm(distanceOf(p.area))}
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>

      {open.length > 0 ? (
        <SwipeDeck
          plans={open}
          total={nearby.length}
          decidedCount={decided}
          yesCount={yesPlans.length}
          matches={matches}
          onDecide={decide}
          onUndo={undo}
        />
      ) : (
        <section className="done-card" aria-labelledby="done-title">
          <span className="tape" aria-hidden="true" />
          <h1 id="done-title" ref={doneRef} tabIndex={-1} className="h-page">
            {yesPlans.length > 0 ? "Alle Zettel gesehen!" : "Diesmal war nichts dabei"}
          </h1>
          <p className="state-line">
            Du bist bei <strong>{yesPlans.length} von {nearby.length}</strong> Plänen im Umkreis dabei.
          </p>
          <ul className="decision-list">
            {nearby.map((p) => {
              const d = state.decisions[p.id];
              return (
                <li key={p.id}>
                  <span className="dl-name">{p.activity}</span>
                  <span className={`pill ${d === "yes" ? "pill-yes" : "pill-no"}`}>
                    {d === "yes" ? "Bin dabei" : "Diesmal nicht"}
                  </span>
                  <button
                    type="button"
                    className="link-btn small"
                    onClick={() => decide(p.id, d === "yes" ? "no" : "yes")}
                    aria-label={`${p.activity}: ändern zu ${d === "yes" ? "Diesmal nicht" : "Bin dabei"}`}
                  >
                    ändern
                  </button>
                </li>
              );
            })}
          </ul>
          {yesPlans.length > 0 ? (
            <div className="action-block">
              <p className="state-line">
                {state.meeting ? "Deine Runde steht schon." : "Wir haben eine Dreiergruppe für dich gefunden."}
              </p>
              <Link href={state.meeting ? "/treffen" : "/runde"} className="btn btn-primary btn-block">
                {state.meeting ? "Zum Treffen" : "Vorgeschlagene Runde ansehen"}
              </Link>
            </div>
          ) : (
            <div className="action-block">
              <Link href="/plan-erstellen" className="btn btn-primary btn-block">
                Eigenen Plan aushängen
              </Link>
              <button
                type="button"
                className="btn btn-ghost btn-block"
                onClick={() => update((s) => ({ ...s, decisions: {}, history: [] }))}
              >
                Zettel nochmal ansehen
              </button>
            </div>
          )}
        </section>
      )}

      <section className="own-plans" id="eigene" aria-labelledby="own-title">
        <div className="section-head">
          <h2 id="own-title" className="h-section">
            Deine Aushänge
          </h2>
          <Link href="/plan-erstellen" className="link-btn">
            <Icon name="plus" size={16} /> Neuer Plan
          </Link>
        </div>
        {state.ownPlans.length === 0 ? (
          <p className="empty">
            Noch nichts ausgehängt. Hast du selbst eine Idee? Häng sie für den {DORM} aus.
          </p>
        ) : (
          <div className="own-list">
            {[...state.ownPlans].reverse().map((p) => (
              <div key={p.id} id={`plan-${p.id}`} tabIndex={-1} className="own-item">
                {newId === p.id && <p className="new-flag">Neu ausgehängt</p>}
                <PlanCard
                  plan={p}
                  headingLevel="h3"
                  matches={matches(p)}
                  highlight={newId === p.id}
                  footer={
                    <p className="own-status">
                      Sichtbar für Bewohnerinnen im {DORM} <span className="demo-mini">Demo</span>
                    </p>
                  }
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
