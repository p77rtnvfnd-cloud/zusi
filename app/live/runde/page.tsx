"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useLive, usePhotoUrls } from "@/components/LiveProvider";
import { RequireProfile } from "@/components/LiveShell";
import { PlanCard } from "@/components/PlanCard";
import { Avatar, Icon, Tally } from "@/components/ui";
import { addDays, clockTime, todayISO } from "@/lib/dates";
import {
  GROUP,
  colorFor,
  errorText,
  toPlan,
  toTimestamp,
  type FeedRow,
  type LiveMessage,
  type PlanPerson,
} from "@/lib/live";
import { supabase } from "@/lib/supabase";

export default function RoundPage() {
  return (
    <RequireProfile>
      <Suspense fallback={null}>
        <RoundById />
      </Suspense>
    </RequireProfile>
  );
}

function RoundById() {
  const id = useSearchParams().get("id") ?? "";
  return <Round key={id} id={id} />;
}

function Round({ id }: { id: string }) {
  const { dorm, showToast, session } = useLive();
  const router = useRouter();
  const [row, setRow] = useState<FeedRow | null | undefined>(undefined);
  const [people, setPeople] = useState<PlanPerson[]>([]);
  const [busy, setBusy] = useState(false);
  const me = session?.user.id;

  const load = useCallback(async () => {
    const db = supabase();
    const [{ data: feed }, { data: ppl }] = await Promise.all([
      db.rpc("feed"),
      db.rpc("plan_people", { p_plan: id }),
    ]);
    const r = ((feed as FeedRow[]) ?? []).find((x) => x.id === id) ?? null;
    setRow(r);
    setPeople((ppl as PlanPerson[]) ?? []);
  }, [id]);

  useEffect(() => {
    void load();
    const t = window.setInterval(() => void load(), 15000);
    const onFocus = () => void load();
    window.addEventListener("focus", onFocus);
    // Echtzeit: neue Streifen und Bestätigungen
    const ch = supabase()
      .channel(`members-${id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "plan_members", filter: `plan_id=eq.${id}` }, () =>
        void load(),
      )
      .subscribe();
    return () => {
      window.clearInterval(t);
      window.removeEventListener("focus", onFocus);
      void supabase().removeChannel(ch);
    };
  }, [id, load]);

  const photos = usePhotoUrls(people.map((p) => p.photo_path));

  if (row === undefined)
    return (
      <p className="loading" aria-busy="true">
        Runde wird geladen …
      </p>
    );
  if (!row || !row.i_am_member)
    return (
      <div className="page">
        <h1 className="h-page">Runde nicht gefunden</h1>
        <p className="lead">Vielleicht wurde der Plan abgesagt oder du bist nicht mehr dabei.</p>
        <Link href="/live/runden" className="btn btn-primary btn-block">
          Zu deinen Runden
        </Link>
      </div>
    );

  const full = row.status === "full";
  const stands = full && row.confirmed_count === GROUP;
  const iConfirmed = people.find((p) => p.is_me)?.confirmed ?? false;
  const upcoming = new Date(row.starts_at) > new Date();

  const confirm = async () => {
    setBusy(true);
    const { data, error } = await supabase().rpc("confirm_plan", { p_plan: id });
    setBusy(false);
    if (error) showToast(errorText(error));
    else showToast(data === GROUP ? "Alle sind dabei – bis bald!" : `Bestätigt – ${data} von 3.`);
    await load();
  };

  const leave = async () => {
    if (!window.confirm("Streifen zurückgeben? Dein Platz wird wieder frei.")) return;
    const { error } = await supabase().rpc("leave_plan", { p_plan: id });
    if (error) showToast(errorText(error));
    else {
      showToast("Du bist nicht mehr dabei.");
      router.push("/live/runden");
    }
  };

  return (
    <div className="page group">
      <p className="eyebrow">{row.rematch_of ? "Nochmal mit der Runde" : "Deine Runde"}</p>
      <PlanCard
        plan={toPlan(row)}
        headingLevel="h1"
        live={{ names: row.member_names, colors: row.member_ids.map(colorFor), city: dorm?.city ?? "" }}
      />

      <section className="status-box" aria-labelledby="status-title">
        <h2 id="status-title" className="h-section">
          {!full ? "Wartet auf Zusagen" : stands ? "Alle sind dabei" : "Treffen bestätigen"}
        </h2>
        {!full ? (
          <>
            <Tally done={row.member_ids.length} total={GROUP} label="Streifen weg" />
            <p className="hint">
              Noch {GROUP - row.member_ids.length} {GROUP - row.member_ids.length === 1 ? "Platz" : "Plätze"} frei. Wir
              zeigen es hier, sobald die Runde voll ist – dann geht auch der Chat auf.
            </p>
          </>
        ) : (
          <>
            <Tally done={row.confirmed_count} total={GROUP} label="bestätigt" />
            {!iConfirmed && upcoming && (
              <button type="button" className="btn btn-yes btn-block" onClick={() => void confirm()} aria-disabled={busy}>
                <Icon name="check" size={20} /> Treffen bestätigen
              </button>
            )}
            {iConfirmed && !stands && <p className="hint">Du hast bestätigt. Wir warten auf die anderen.</p>}
          </>
        )}
      </section>

      <section className="members" aria-labelledby="members-title">
        <h2 id="members-title" className="h-section">
          Wer mitkommt
        </h2>
        <ul className="member-list">
          {people.map((p) => (
            <Member
              key={p.user_id}
              person={p}
              photo={p.photo_path ? photos[p.photo_path] : undefined}
              planId={id}
              full={full}
              onChanged={load}
            />
          ))}
          {Array.from({ length: GROUP - people.length }, (_, i) => (
            <li key={`free-${i}`} className="member-free">
              <span className="avatar avatar-free" style={{ width: 44, height: 44 }} aria-hidden="true" />
              <span className="member-info">
                <strong>Freier Platz</strong>
              </span>
            </li>
          ))}
        </ul>
        {full && !stands && (
          <p className="hint">Fotos erscheinen je nach Einstellung erst, wenn alle drei bestätigt haben.</p>
        )}
      </section>

      <section className="safety live-safety" aria-labelledby="safety-title">
        <h2 id="safety-title" className="h-section">
          <Icon name="shield" size={18} /> Sicher treffen
        </h2>
        <p className="hint">
          Trefft euch am öffentlichen Treffpunkt. Sag einer Freundin, wo du bist. Wenn sich etwas nicht gut anfühlt,
          kannst du jederzeit absagen, jemanden melden oder blockieren.
        </p>
      </section>

      {full ? (
        <Chat planId={id} people={people} me={me} />
      ) : (
        <p className="hint center">Der Gruppenchat öffnet sich, sobald die Runde voll ist.</p>
      )}

      {stands && <Rematch planId={id} activity={row.activity} />}

      {upcoming && (
        <button type="button" className="link-btn center" onClick={() => void leave()}>
          Streifen zurückgeben
        </button>
      )}
    </div>
  );
}

function Member({
  person,
  photo,
  planId,
  full,
  onChanged,
}: {
  person: PlanPerson;
  photo?: string;
  planId: string;
  full: boolean;
  onChanged: () => Promise<void>;
}) {
  const { showToast } = useLive();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reasonRef = useRef<HTMLTextAreaElement>(null);
  const [reason, setReason] = useState("");
  const [err, setErr] = useState("");

  const block = async () => {
    if (!window.confirm(`${person.first_name} blockieren? Ihr seht danach keine Pläne mehr voneinander.`)) return;
    const { error } = await supabase().from("blocks").insert({ blocked: person.user_id });
    if (error && !/duplicate/i.test(error.message)) showToast(errorText(error));
    else showToast(`${person.first_name} ist blockiert. Du kannst unten deinen Streifen zurückgeben.`);
    await onChanged();
  };

  const report = async (e: FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 3) {
      setErr("Beschreib kurz, was passiert ist.");
      reasonRef.current?.focus();
      return;
    }
    const { error } = await supabase()
      .from("reports")
      .insert({ reported_user: person.user_id, plan_id: planId, reason: reason.trim() });
    if (error) {
      setErr(errorText(error));
      return;
    }
    dialogRef.current?.close();
    setReason("");
    setErr("");
    showToast("Danke. Wir schauen uns die Meldung vertraulich an.");
  };

  const details = [person.age ? String(person.age) : null].filter(Boolean).join(" · ");
  return (
    <li>
      <Avatar id={person.user_id} name={person.first_name} color={colorFor(person.user_id)} photo={photo} size={44} />
      <span className="member-info">
        <strong>{person.is_me ? `Du (${person.first_name})` : person.first_name}</strong>
        <small>
          {details}
          {person.hobbies.length > 0 && <span className="member-hobbies">{person.hobbies.join(" · ")}</span>}
        </small>
      </span>
      <span className={`pill ${person.confirmed ? "pill-yes" : "pill-wait"}`}>
        {person.confirmed ? "Bestätigt" : full ? "Wartet" : "Dabei"}
      </span>
      {!person.is_me && (
        <details className="member-menu">
          <summary aria-label={`Optionen für ${person.first_name}`}>…</summary>
          <div className="member-menu-pop">
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                dialogRef.current?.showModal();
                reasonRef.current?.focus();
              }}
            >
              Melden
            </button>
            <button type="button" className="link-btn" onClick={() => void block()}>
              Blockieren
            </button>
          </div>
        </details>
      )}
      <dialog ref={dialogRef} className="dialog" aria-labelledby={`report-${person.user_id}`}>
        <form onSubmit={report} className="form">
          <h2 id={`report-${person.user_id}`}>{person.first_name} melden</h2>
          <div className="field">
            <label htmlFor={`reason-${person.user_id}`}>Was ist passiert?</label>
            <textarea
              ref={reasonRef}
              id={`reason-${person.user_id}`}
              rows={4}
              maxLength={1000}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              aria-invalid={!!err}
              aria-describedby={err ? `reason-err-${person.user_id}` : undefined}
            />
            {err && (
              <p id={`reason-err-${person.user_id}`} className="field-error">
                {err}
              </p>
            )}
          </div>
          <p className="hint">Die Meldung ist vertraulich. In einem Notfall ruf bitte 110.</p>
          <div className="dialog-actions">
            <button type="button" className="btn btn-ghost" onClick={() => dialogRef.current?.close()}>
              Abbrechen
            </button>
            <button type="submit" className="btn btn-danger">
              Meldung senden
            </button>
          </div>
        </form>
      </dialog>
    </li>
  );
}

function Chat({ planId, people, me }: { planId: string; people: PlanPerson[]; me?: string }) {
  const { showToast } = useLive();
  const [messages, setMessages] = useState<LiveMessage[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const names = useMemo(() => new Map(people.map((p) => [p.user_id, p.first_name])), [people]);

  const load = useCallback(async () => {
    const { data } = await supabase()
      .from("messages")
      .select("*")
      .eq("plan_id", planId)
      .order("id", { ascending: true })
      .limit(300);
    if (data) setMessages(data as LiveMessage[]);
  }, [planId]);

  useEffect(() => {
    void load();
    const ch = supabase()
      .channel(`chat-${planId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `plan_id=eq.${planId}` },
        (payload) => {
          const m = payload.new as LiveMessage;
          setMessages((ms) => (ms.some((x) => x.id === m.id) ? ms : [...ms, m]));
        },
      )
      .subscribe();
    // Rückfall, falls die Echtzeit-Verbindung hakt
    const t = window.setInterval(() => void load(), 10000);
    return () => {
      window.clearInterval(t);
      void supabase().removeChannel(ch);
    };
  }, [planId, load]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    const { data, error } = await supabase().from("messages").insert({ plan_id: planId, body }).select().single();
    setSending(false);
    if (error) {
      showToast(errorText(error));
      return;
    }
    setText("");
    setMessages((ms) => (ms.some((x) => x.id === data.id) ? ms : [...ms, data as LiveMessage]));
  };

  return (
    <section className="chat" aria-labelledby="chat-title">
      <h2 id="chat-title" className="h-section">
        Gruppenchat
      </h2>
      <div ref={logRef} className="chat-log" role="log" aria-live="polite" aria-label="Nachrichten" tabIndex={0}>
        {messages.length === 0 && <p className="hint">Noch keine Nachrichten. Sag Hallo!</p>}
        {messages.map((m) => {
          const mine = m.user_id === me;
          return (
            <div key={m.id} className={`msg${mine ? " mine" : ""}`}>
              {!mine && (
                <Avatar id={m.user_id} name={names.get(m.user_id) ?? "?"} color={colorFor(m.user_id)} size={28} />
              )}
              <div className="bubble">
                <span className="msg-meta">
                  {mine ? "Du" : (names.get(m.user_id) ?? "Ehemaliges Mitglied")} ·{" "}
                  <time dateTime={m.created_at}>{clockTime(m.created_at)}</time>
                </span>
                {m.body}
              </div>
            </div>
          );
        })}
      </div>
      <form className="chat-form" onSubmit={send}>
        <label htmlFor="chat-input" className="sr-only">
          Nachricht
        </label>
        <input
          id="chat-input"
          value={text}
          maxLength={1000}
          onChange={(e) => setText(e.target.value)}
          placeholder="Nachricht schreiben …"
          autoComplete="off"
        />
        <button type="submit" className="btn btn-primary icon-btn" aria-label="Senden" aria-disabled={sending}>
          <Icon name="send" size={20} />
        </button>
      </form>
    </section>
  );
}

function Rematch({ planId, activity }: { planId: string; activity: string }) {
  const { showToast } = useLive();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [act, setAct] = useState(activity);
  const [date, setDate] = useState(addDays(todayISO(), 7));
  const [time, setTime] = useState("18:00");
  const [place, setPlace] = useState("");
  const [err, setErr] = useState("");
  const firstRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) firstRef.current?.focus();
  }, [open]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (act.trim().length < 2 || place.trim().length < 3 || !date || !time) {
      setErr("Bitte fülle Aktivität, Datum, Uhrzeit und Treffpunkt aus.");
      return;
    }
    const at = toTimestamp(date, time);
    if (new Date(at) <= new Date()) {
      setErr("Der Termin liegt in der Vergangenheit.");
      return;
    }
    const { data, error } = await supabase().rpc("propose_rematch", {
      p_plan: planId,
      p_activity: act.trim(),
      p_starts_at: at,
      p_place: place.trim(),
    });
    if (error) {
      setErr(errorText(error));
      return;
    }
    showToast("Vorschlag verschickt – 1 von 3 stimmen zu.");
    router.push(`/live/runde?id=${data}`);
  };

  if (!open)
    return (
      <section className="rematch">
        <h2 className="h-section">Nochmal mit der Runde?</h2>
        <p className="hint">Schlag ein zweites Treffen vor – nur ihr drei seht es.</p>
        <button type="button" className="btn btn-secondary btn-block" onClick={() => setOpen(true)}>
          Zweites Treffen vorschlagen
        </button>
      </section>
    );

  return (
    <section className="rematch" aria-labelledby="rm-title">
      <h2 id="rm-title" className="h-section">
        Nochmal mit der Runde?
      </h2>
      <form className="form rematch-form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="rm-activity">Aktivität</label>
          <input ref={firstRef} id="rm-activity" value={act} maxLength={60} onChange={(e) => setAct(e.target.value)} />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="rm-date">Datum</label>
            <input id="rm-date" type="date" min={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="rm-time">Uhrzeit</label>
            <input id="rm-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="rm-place">Öffentlicher Treffpunkt</label>
          <input id="rm-place" value={place} maxLength={100} onChange={(e) => setPlace(e.target.value)} />
        </div>
        {err && (
          <p className="field-error" role="alert">
            {err}
          </p>
        )}
        <button type="submit" className="btn btn-primary btn-block">
          Vorschlag senden
        </button>
      </form>
    </section>
  );
}
