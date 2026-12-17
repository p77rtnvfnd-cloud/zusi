"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { systemMessage, usePlanById, useDemo } from "@/components/DemoStore";
import { MeAvatar } from "@/components/MeAvatar";
import { Avatar, Icon, Tally } from "@/components/ui";
import {
  addDays,
  clockTime,
  dayNumber,
  formatCost,
  longDate,
  monthShort,
  relativeDay,
  todayISO,
  weekdayShort,
} from "@/lib/dates";
import { AreaMap } from "@/components/AreaMap";
import {
  ACTIVITY_SUGGESTIONS,
  CITY,
  bikeMinutes,
  distanceOf,
  formatKm,
  guessEmoji,
  joinNames,
  personName,
  uid,
} from "@/lib/demo";

export default function MeetingPage() {
  const { state } = useDemo();
  const meeting = state.meeting;
  const plan = usePlanById(meeting?.planId);

  if (!meeting || !plan) {
    return (
      <div className="page">
        <section className="done-card">
          <span className="tape" aria-hidden="true" />
          <h1 className="h-page">Noch kein Treffen</h1>
          <p>Sobald du ein Treffen mit deiner Runde bestätigt hast, findest du hier Termin, Treffpunkt und Chat.</p>
          <Link href="/runde" className="btn btn-primary btn-block">
            Zur vorgeschlagenen Runde
          </Link>
        </section>
      </div>
    );
  }

  const total = meeting.memberIds.length;
  const done = meeting.confirmed.length;
  const complete = done === total;

  return (
    <div className="page meeting">
      <section className={`ticket tone-${plan.tone}`} aria-labelledby="ticket-title">
        <div className="ticket-top">
          <span className="eyebrow">Euer Treffen</span>
          <span className={`pill ${complete ? "pill-yes" : "pill-wait"}`}>
            {complete ? "Steht" : `${done} von ${total} Zusagen`}
          </span>
        </div>
        <h1 id="ticket-title" className="ticket-title">
          {plan.activity}
        </h1>
        <div className="ticket-when">
          <div className="date-stamp big" aria-hidden="true">
            <span className="ds-wd">{weekdayShort(plan.date)}</span>
            <span className="ds-day">{dayNumber(plan.date)}</span>
            <span className="ds-mo">{monthShort(plan.date)}</span>
          </div>
          <p>
            <strong className="ticket-time">{plan.time} Uhr</strong>
            <span>
              {relativeDay(plan.date)}, {longDate(plan.date)}
            </span>
            <span>
              {formatCost(plan.cost)}
              {plan.costNote ? ` · ${plan.costNote}` : ""}
            </span>
          </p>
        </div>
        <div className="ticket-people">
          <span className="avatar-stack" aria-hidden="true">
            {meeting.memberIds.map((id) => (
              id === "me" ? <MeAvatar key={id} size={32} groupStands={done === meeting.memberIds.length} /> : <Avatar key={id} id={id} size={32} />
            ))}
          </span>
          <span>Du, {joinNames(meeting.memberIds.filter((i) => i !== "me").map(personName))}</span>
        </div>
      </section>

      <section className="place-card" aria-labelledby="place-title">
        <h2 id="place-title" className="h-section">
          <Icon name="pin" size={20} /> Öffentlicher Treffpunkt
        </h2>
        <p className="place-name">{plan.place}</p>
        <p className="muted">
          {plan.area}, {CITY} <span className="demo-mini">Demo</span> · {formatKm(distanceOf(plan.area))} vom Wohnheim,
          ca. {bikeMinutes(distanceOf(plan.area))} Min. mit dem Rad
        </p>
        <AreaMap plans={[plan]} focusId={plan.id} caption="Demo-Karte" />
        <p className="safety">
          <Icon name="shield" size={18} />
          <span>Tipp: Sag einer Vertrauensperson, wann und wo ihr euch trefft.</span>
        </p>
      </section>

      <GroupChat />

      <Rematch planActivity={plan.activity} planPlace={plan.place} planTime={plan.time} meetingDate={plan.date} />
    </div>
  );
}

function GroupChat() {
  const { state, update } = useDemo();
  const [text, setText] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const count = state.chat.length;

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [count]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    update((s) => ({
      ...s,
      chat: [...s.chat, { id: uid(), from: "me", text: t, at: new Date().toISOString() }],
      pendingReplies: s.pendingReplies + 1,
    }));
    setText("");
  };

  return (
    <section className="chat" aria-labelledby="chat-title">
      <h2 id="chat-title" className="h-section">
        Gruppenchat <span className="demo-mini">Demo</span>
      </h2>
      <div className="chat-log" ref={logRef} role="log" aria-live="polite" aria-label="Nachrichten" tabIndex={0}>
        {state.chat.map((m) =>
          m.from === "system" ? (
            <p key={m.id} className="msg-system">
              {m.text}
            </p>
          ) : (
            <div key={m.id} className={`msg${m.from === "me" ? " mine" : ""}`}>
              {m.from !== "me" && <Avatar id={m.from} size={28} />}
              <div className="bubble">
                <span className="msg-meta">
                  {m.from === "me" ? "Du" : personName(m.from)} · {clockTime(m.at)}
                </span>
                {m.text}
              </div>
            </div>
          ),
        )}
        {state.pendingReplies > 0 && <p className="msg-typing">schreibt gerade …</p>}
      </div>
      <form className="chat-form" onSubmit={send}>
        <label htmlFor="chat-input" className="sr-only">
          Nachricht an die Gruppe
        </label>
        <input
          id="chat-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Nachricht an die Runde …"
          autoComplete="off"
          maxLength={300}
        />
        <button type="submit" className="btn btn-primary icon-btn" aria-label="Senden" disabled={!text.trim()}>
          <Icon name="send" size={20} />
        </button>
      </form>
    </section>
  );
}

function Rematch({
  planActivity,
  planPlace,
  planTime,
  meetingDate,
}: {
  planActivity: string;
  planPlace: string;
  planTime: string;
  meetingDate: string;
}) {
  const { state, update } = useDemo();
  const meeting = state.meeting!;
  const rematch = state.rematch;
  const total = meeting.memberIds.length;
  const complete = meeting.confirmed.length === total;
  const [open, setOpen] = useState(false);
  const [activity, setActivity] = useState(planActivity);
  const [date, setDate] = useState(() => addDays(meetingDate, 7));
  const [time, setTime] = useState(planTime);
  const [place, setPlace] = useState(planPlace);
  const [error, setError] = useState<string | null>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) firstFieldRef.current?.focus();
  }, [open]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!activity.trim() || !date || !time || !place.trim()) {
      setError("Bitte fülle Aktivität, Datum, Uhrzeit und Treffpunkt aus.");
      return;
    }
    update((s) => ({
      ...s,
      rematch: {
        activity: activity.trim(),
        emoji: guessEmoji(activity),
        date,
        time,
        place: place.trim(),
        accepted: ["me"],
      },
      chat: [...s.chat, systemMessage(`Du hast ein nächstes Treffen vorgeschlagen: ${activity.trim()}.`)],
    }));
    setOpen(false);
  };

  return (
    <section className="rematch" aria-labelledby="rematch-title">
      <h2 id="rematch-title" className="h-section">
        Nochmal mit der Runde?
      </h2>

      {rematch ? (
        <div className="rematch-card">
          <p className="eyebrow">Nächstes Treffen</p>
          <p className="rematch-what">
            {rematch.activity}
          </p>
          <p className="rematch-when">
            {relativeDay(rematch.date)}, {longDate(rematch.date)} · {rematch.time} Uhr
          </p>
          <p className="muted">Treffpunkt: {rematch.place}</p>
          <Tally done={rematch.accepted.length} total={total} label="stimmen zu" />
          <p className="state-line" aria-live="polite">
            {rematch.accepted.length === total
              ? "Alle sind dabei – euer zweites Treffen steht!"
              : `Warte auf ${joinNames(meeting.memberIds.filter((id) => !rematch.accepted.includes(id)).map(personName))} …`}
          </p>
          {rematch.accepted.length === total && (
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                update((s) => ({ ...s, rematch: null }));
                setOpen(true);
              }}
            >
              Noch ein Treffen vorschlagen
            </button>
          )}
        </div>
      ) : open ? (
        <form className="form rematch-form" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="rm-activity">Was wollt ihr machen?</label>
            <input
              ref={firstFieldRef}
              id="rm-activity"
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
              maxLength={60}
            />
            <div className="chip-row">
              {ACTIVITY_SUGGESTIONS.slice(0, 4).map((s) => (
                <button key={s.label} type="button" className="chip" onClick={() => setActivity(s.label)}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="rm-date">Datum</label>
              <input id="rm-date" type="date" value={date} min={todayISO()} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="rm-time">Uhrzeit</label>
              <input id="rm-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="rm-place">Öffentlicher Treffpunkt</label>
            <input id="rm-place" value={place} onChange={(e) => setPlace(e.target.value)} maxLength={80} />
          </div>
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          <div className="field-row">
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
              Abbrechen
            </button>
            <button type="submit" className="btn btn-primary">
              Der Runde vorschlagen
            </button>
          </div>
        </form>
      ) : (
        <div className="action-block">
          <p className="state-line">
            {complete
              ? "Hat’s gepasst? Schlag derselben Runde ein nächstes Treffen vor."
              : `Verfügbar, sobald alle zugesagt haben · ${meeting.confirmed.length} von ${total} Zusagen`}
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-block"
            aria-disabled={!complete}
            onClick={() => complete && setOpen(true)}
          >
            Nochmal mit der Runde?
          </button>
        </div>
      )}
    </section>
  );
}
