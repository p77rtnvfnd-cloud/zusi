"use client";

import Link from "next/link";
import { useState } from "react";
import { systemMessage, useDemo } from "@/components/DemoStore";
import { PlanCard } from "@/components/PlanCard";
import { MeAvatar } from "@/components/MeAvatar";
import { Avatar, DemoName, Icon, Tally } from "@/components/ui";
import { describeSlot, slotOfPlan } from "@/lib/dates";
import { DORM, PEOPLE, personName } from "@/lib/demo";

export default function GroupPage() {
  const { state, plans, update } = useDemo();
  const meeting = state.meeting;

  const yesPlans = plans
    .filter((p) => state.decisions[p.id] === "yes")
    .sort((a, b) => Number(state.slots.includes(slotOfPlan(b))) - Number(state.slots.includes(slotOfPlan(a))));
  const [chosen, setChosen] = useState<string | undefined>(meeting?.planId ?? yesPlans[0]?.id);

  const plan = plans.find((p) => p.id === (meeting?.planId ?? chosen)) ?? yesPlans[0];

  if (!plan) {
    return (
      <div className="page">
        <section className="done-card">
          <span className="tape" aria-hidden="true" />
          <h1 className="h-page">Noch keine Runde</h1>
          <p>Sag bei mindestens einem Zettel „Bin dabei“ – dann schlagen wir dir eine Dreiergruppe vor.</p>
          <Link href="/entdecken" className="btn btn-primary btn-block">
            Zettel ansehen
          </Link>
        </section>
      </div>
    );
  }

  const others = plan.interested.slice(0, 2);
  const memberIds = ["me", ...others];
  // Vor deiner Bestätigung hat die erste Person schon zugesagt
  const confirmed = meeting ? meeting.confirmed : [others[0]];
  const confirmedCount = confirmed.length;
  const complete = confirmedCount === memberIds.length;
  const me = state.profile;
  const groupStands = complete;
  const waitingFor = memberIds.filter((id) => !confirmed.includes(id) && id !== "me");
  const slotMatch = state.slots.includes(slotOfPlan(plan));

  const confirm = () => {
    update((s) => ({
      ...s,
      meeting: { planId: plan.id, memberIds, confirmed: [others[0], "me"] },
      chat: [
        systemMessage(`Gruppe für „${plan.activity}“ erstellt. Dieser Chat ist eine Demo – nur lokal gespeichert.`),
        {
          id: "seed-1",
          from: others[0],
          text: `Hi ihr zwei! Freu mich auf ${plan.activity.split(" ")[0]} 🙂`,
          at: new Date().toISOString(),
        },
        systemMessage("Du hast zugesagt."),
      ],
    }));
  };

  return (
    <div className="page group">
      <p className="eyebrow">Dein Vorschlag</p>
      <h1 className="h-page">Eure Dreierrunde</h1>

      {!meeting && yesPlans.length > 1 && (
        <fieldset className="plan-switch">
          <legend>Für welchen Plan?</legend>
          <div className="chip-row">
            {yesPlans.map((p) => (
              <label key={p.id} className={`chip${p.id === plan.id ? " on" : ""}`}>
                <input
                  type="radio"
                  name="plan"
                  value={p.id}
                  checked={p.id === plan.id}
                  onChange={() => setChosen(p.id)}
                />
                {p.activity}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <PlanCard plan={plan} compact matches={slotMatch} />

      <section className="members" aria-labelledby="members-title">
        <h2 id="members-title" className="h-section">
          Wer mitkommt
        </h2>
        <ul className="member-list">
          {memberIds.map((id) => {
            const p = PEOPLE[id];
            const yes = confirmed.includes(id);
            return (
              <li key={id}>
                {id === "me" ? (
                  <MeAvatar size={44} groupStands={groupStands} />
                ) : (
                  <Avatar id={id} size={44} />
                )}
                <span className="member-info">
                  <strong>
                    {id === "me" ? `Du${me.name.trim() ? ` (${me.name.trim()})` : ""}` : <DemoName id={id} />}
                  </strong>
                  <small>
                    {id === "me"
                      ? [me.showAge && me.age ? String(me.age) : null, `Bewohnerin · ${DORM}`].filter(Boolean).join(" · ")
                      : `${p.age} · ${p.house} · ${p.study}`}
                    <span className="member-hobbies">
                      {id === "me" ? (me.hobbies.length ? me.hobbies.join(" · ") : <Link href="/profil">Hobbys im Profil ergänzen</Link>) : p.hobbies?.join(" · ")}
                    </span>
                  </small>
                </span>
                <span className={`pill ${yes ? "pill-yes" : "pill-wait"}`}>
                  {yes ? "Zugesagt" : id === "me" ? "Du entscheidest" : "Wartet"}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="why" aria-labelledby="why-title">
        <h2 id="why-title" className="h-section">
          Warum diese Runde?
        </h2>
        <ul className="why-list">
          <li>
            <Icon name="check" size={18} /> Alle drei wollen zu „{plan.activity}“.
          </li>
          <li>
            <Icon name="clock" size={18} />
            {slotMatch
              ? `Passt zu deinem Zeitfenster: ${describeSlot(slotOfPlan(plan))}.`
              : "Liegt außerhalb deiner gewählten Zeitfenster – prüf kurz, ob es trotzdem passt."}
          </li>
          <li>
            <Icon name="pin" size={18} /> Öffentlicher Treffpunkt: {plan.place}.
          </li>
          <li>
            <Icon name="shield" size={18} /> Alle sind verifizierte Bewohnerinnen <span className="demo-mini">Demo</span>
          </li>
        </ul>
      </section>

      <div className="action-block sticky-action">
        <Tally done={confirmedCount} total={memberIds.length} />
        <p className="state-line" aria-live="polite">
          {!meeting
            ? `${personName(others[0])} hat schon zugesagt – fehlt noch deine Bestätigung.`
            : complete
              ? "Das Treffen steht! Alle haben zugesagt."
              : `Du bist dabei. Warte auf ${waitingFor.map(personName).join(", ")} …`}
        </p>
        {!meeting ? (
          <button type="button" className="btn btn-primary btn-block" onClick={confirm}>
            Treffen bestätigen
          </button>
        ) : (
          <Link href="/treffen" className={`btn btn-block ${complete ? "btn-primary" : "btn-ghost"}`}>
            {complete ? "Termin & Gruppenchat öffnen" : "Schon mal zum Termin"}
          </Link>
        )}
      </div>
    </div>
  );
}
