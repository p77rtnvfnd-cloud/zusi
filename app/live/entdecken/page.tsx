"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useFeed } from "@/components/useFeed";
import { useLive } from "@/components/LiveProvider";
import { RequireProfile } from "@/components/LiveShell";
import { PlanCard } from "@/components/PlanCard";
import { SwipeDeck } from "@/components/SwipeDeck";
import { Icon } from "@/components/ui";
import { colorFor, errorText, toPlan } from "@/lib/live";
import { supabase } from "@/lib/supabase";
import type { Decision } from "@/lib/types";

export default function LiveBoardPage() {
  return (
    <RequireProfile>
      <Board />
    </RequireProfile>
  );
}

function Board() {
  const { dorm, showToast } = useLive();
  const { rows, setRows, error, reload } = useFeed();
  const [history, setHistory] = useState<{ id: string; d: Decision }[]>([]);
  // Zettel, die in dieser Sitzung entschieden wurden, bleiben in der Zählung
  const [seen, setSeen] = useState<string[]>([]);

  const open = useMemo(
    () =>
      (rows ?? []).filter(
        (r) => !r.i_am_member && !r.i_passed && r.status === "open" && new Date(r.starts_at) > new Date(),
      ),
    [rows],
  );
  const byId = useMemo(() => new Map((rows ?? []).map((r) => [r.id, r])), [rows]);
  const city = dorm?.city ?? "";

  const decide = async (id: string, d: Decision) => {
    const row = byId.get(id);
    // sofort weiter zum nächsten Zettel
    setRows((rs) => (rs ?? []).map((r) => (r.id === id ? { ...r, i_passed: d === "no", i_am_member: d === "yes" } : r)));
    setSeen((s) => [...s, id]);
    setHistory((h) => [...h, { id, d }]);
    const db = supabase();
    if (d === "yes") {
      const { data, error: err } = await db.rpc("join_plan", { p_plan: id });
      if (err) {
        showToast(errorText(err));
        setHistory((h) => h.filter((x) => x.id !== id));
      } else if (data === 3) {
        showToast(`Runde voll! Bestätigt jetzt euer Treffen „${row?.activity ?? ""}“.`);
      } else {
        showToast(`Streifen abgerissen – ${data} von 3. Wir sagen dir, wenn die Runde voll ist.`);
      }
    } else {
      const { data: auth } = await db.auth.getUser();
      const { error: err } = await db.from("plan_passes").insert({ plan_id: id, user_id: auth.user?.id });
      if (err) showToast(errorText(err));
    }
    void reload();
  };

  const undo = async () => {
    const last = history[history.length - 1];
    if (!last) return;
    setHistory((h) => h.slice(0, -1));
    setSeen((s) => s.filter((x) => x !== last.id));
    const db = supabase();
    const { error: err } =
      last.d === "yes"
        ? await db.rpc("leave_plan", { p_plan: last.id })
        : await db.from("plan_passes").delete().eq("plan_id", last.id);
    if (err) showToast(errorText(err));
    else showToast("Entscheidung zurückgenommen.");
    await reload();
  };

  const myRounds = (rows ?? []).filter((r) => r.i_am_member && r.status !== "cancelled");
  const yesCount = history.filter((h) => h.d === "yes").length;
  const total = open.length + seen.length;

  return (
    <div className="page discover">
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
          Pinnwand wird geladen …
        </p>
      ) : open.length > 0 ? (
        <SwipeDeck
          plans={open.map(toPlan)}
          total={total}
          decidedCount={seen.length}
          yesCount={yesCount}
          matches={() => true}
          onDecide={(id, d) => void decide(id, d)}
          onUndo={history.length ? () => void undo() : undefined}
          renderCard={(p) => {
            const r = byId.get(p.id);
            return (
              <PlanCard
                plan={p}
                live={{ names: r?.member_names ?? [], colors: (r?.member_ids ?? []).map(colorFor), city }}
              />
            );
          }}
        />
      ) : (
        <section className="done-card">
          <span className="tape" aria-hidden="true" />
          <h1 className="h-page">{seen.length ? "Alle Zettel gesehen!" : "Gerade hängt nichts Neues"}</h1>
          <p className="lead">
            {myRounds.length
              ? "Schau in deine Runden – oder häng selbst einen Plan auf."
              : "Häng selbst einen Plan auf. Zwei Bewohnerinnen können mitkommen."}
          </p>
          <Link href="/live/plan-erstellen" className="btn btn-primary btn-block">
            <Icon name="plus" size={20} /> Plan aushängen
          </Link>
          {myRounds.length > 0 && (
            <Link href="/live/runden" className="btn btn-ghost btn-block">
              Deine Runden ({myRounds.length})
            </Link>
          )}
          {history.length > 0 && (
            <button type="button" className="link-btn" onClick={() => void undo()}>
              <Icon name="undo" size={16} /> Letzte Entscheidung zurücknehmen
            </button>
          )}
        </section>
      )}
    </div>
  );
}
