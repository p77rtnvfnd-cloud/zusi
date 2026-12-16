"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type { Decision, Plan } from "@/lib/types";
import { PlanCard } from "./PlanCard";
import { Icon } from "./ui";

const THRESHOLD = 90;
const LEAVE_MS = 240;

interface Props {
  plans: Plan[]; // noch offene Karten, oberste zuerst
  total: number;
  decidedCount: number;
  yesCount: number;
  matches: (p: Plan) => boolean;
  onDecide: (planId: string, d: Decision) => void;
  onUndo?: () => void;
}

export function SwipeDeck({ plans, total, decidedCount, yesCount, matches, onDecide, onUndo }: Props) {
  const top = plans[0];
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [leaving, setLeaving] = useState<Decision | null>(null);
  const [announce, setAnnounce] = useState("");
  const drag = useRef<{ x: number; y: number; axis: "h" | "v" | null; id: number } | null>(null);

  const commit = useCallback(
    (d: Decision) => {
      if (!top || leaving) return;
      setLeaving(d);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.setTimeout(
        () => {
          onDecide(top.id, d);
          const next = plans[1];
          setAnnounce(
            `${top.activity}: ${d === "yes" ? "Bin dabei" : "Diesmal nicht"} gespeichert.` +
              (next ? ` Nächster Plan: ${next.activity}.` : ""),
          );
          setLeaving(null);
          setDx(0);
        },
        reduce ? 0 : LEAVE_MS,
      );
    },
    [top, leaving, onDecide, plans],
  );

  // Tastatur: ← Diesmal nicht, → Bin dabei
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.closest("input, textarea, select, [contenteditable='true']") || t.closest("dialog[open]"))) return;
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        commit("yes");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        commit("no");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [commit]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (leaving || (e.pointerType === "mouse" && e.button !== 0)) return;
    drag.current = { x: e.clientX, y: e.clientY, axis: null, id: e.pointerId };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const ddx = e.clientX - d.x;
    const ddy = e.clientY - d.y;
    if (!d.axis) {
      if (Math.abs(ddx) > 8 && Math.abs(ddx) > Math.abs(ddy)) {
        d.axis = "h";
        setDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId);
      } else if (Math.abs(ddy) > 8) {
        d.axis = "v";
      }
    }
    if (d.axis === "h") setDx(ddx);
  };
  const endDrag = () => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.axis !== "h") return;
    setDragging(false);
    if (dx > THRESHOLD) commit("yes");
    else if (dx < -THRESHOLD) commit("no");
    else setDx(0);
  };

  if (!top) return null;

  const offset = leaving ? (leaving === "yes" ? 1 : -1) * 520 : dx;
  const strength = Math.min(Math.abs(dx) / THRESHOLD, 1);

  return (
    <section className="deck-wrap" aria-labelledby="deck-title">
      <div className="deck-meta">
        <h1 id="deck-title" className="h-page">
          Aushänge diese Woche
        </h1>
        <p className="deck-progress">
          Zettel {Math.min(decidedCount + 1, total)} von {total}
          <span aria-hidden="true"> · </span>
          <span className="sr-only">, </span>
          {yesCount} {yesCount === 1 ? "Zusage" : "Zusagen"}
        </p>
      </div>

      <div className="deck">
        {plans.slice(1, 3).map((p, i) => (
          <div key={p.id} className={`deck-card behind b${i + 1}`} aria-hidden="true" inert>
            <PlanCard plan={p} matches={matches(p)} />
          </div>
        ))}
        <div
          key={top.id}
          className={`deck-card top${dragging ? " dragging" : ""}${leaving ? " leaving" : ""}`}
          style={{ transform: `translateX(${offset}px) rotate(${offset / 22}deg)` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <span className="swipe-stamp yes" style={{ opacity: dx > 0 ? strength : leaving === "yes" ? 1 : 0 }} aria-hidden="true">
            Bin dabei
          </span>
          <span className="swipe-stamp no" style={{ opacity: dx < 0 ? strength : leaving === "no" ? 1 : 0 }} aria-hidden="true">
            Diesmal nicht
          </span>
          <PlanCard plan={top} matches={matches(top)} />
        </div>
      </div>

      <div className="deck-actions">
        <button type="button" className="btn btn-no" onClick={() => commit("no")} aria-disabled={!!leaving}>
          <Icon name="x" size={20} />
          Diesmal nicht
        </button>
        <button type="button" className="btn btn-yes" onClick={() => commit("yes")} aria-disabled={!!leaving}>
          <Icon name="check" size={20} />
          Bin dabei
        </button>
      </div>
      <p className="deck-help">
        <span className="touch-only">Zettel nach rechts ziehen = Bin dabei, nach links = Diesmal nicht.</span>
        <span className="kbd-only">
          Tastatur: <kbd>←</kbd> Diesmal nicht · <kbd>→</kbd> Bin dabei
        </span>
        {onUndo && decidedCount > 0 && (
          <button type="button" className="link-btn" onClick={onUndo}>
            <Icon name="undo" size={16} /> Letzte Entscheidung zurücknehmen
          </button>
        )}
      </p>
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </section>
  );
}
