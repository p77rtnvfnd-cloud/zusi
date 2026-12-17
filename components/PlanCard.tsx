import type { ReactNode } from "react";
import {
  dayNumber,
  formatCost,
  monthShort,
  relativeDay,
  weekdayShort,
} from "@/lib/dates";
import { CITY, PEOPLE, bikeMinutes, distanceOf, formatKm, joinNames } from "@/lib/demo";
import type { Plan } from "@/lib/types";
import { Avatar, Icon } from "./ui";

export const GROUP_SIZE = 3;

/** Abreiß-Streifen wie am Schwarzen Brett: ein Streifen pro Platz der Dreiergruppe */
export function Stubs({ taken, title }: { taken: number; title: string }) {
  const free = GROUP_SIZE - taken;
  return (
    <div className="stubs">
      <p className="stubs-label">
        {free > 0 ? (
          <>
            <strong>{free === 1 ? "Noch 1 Platz frei" : `Noch ${free} Plätze frei`}</strong> · {taken} von {GROUP_SIZE}{" "}
            vergeben
          </>
        ) : (
          <strong>Runde voll · 3 von 3</strong>
        )}
      </p>
      <div className="stub-row" aria-hidden="true">
        {Array.from({ length: GROUP_SIZE }, (_, i) => (
          <span key={i} className={`stub${i < taken ? " torn" : ""}`}>
            <span className="stub-text">{title}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

interface Props {
  plan: Plan;
  /** passt zu den gewählten Zeitfenstern? undefined = nicht anzeigen */
  matches?: boolean;
  compact?: boolean;
  headingLevel?: "h1" | "h2" | "h3";
  footer?: ReactNode;
  id?: string;
  highlight?: boolean;
  /** echte Version: Namen der Personen mit Streifen (statt Demo-Daten), Stadt aus dem Wohnheim */
  live?: { names: string[]; colors: string[]; city: string };
}

export function PlanCard({
  plan,
  matches,
  compact,
  headingLevel = "h2",
  footer,
  id,
  highlight,
  live,
}: Props) {
  const H = headingLevel;
  const when = relativeDay(plan.date);
  const interestedNames = live ? live.names : plan.interested.map((p) => PEOPLE[p]?.name ?? "");
  const taken = live ? Math.min(live.names.length, GROUP_SIZE) : plan.own ? 1 : Math.min(plan.interested.length, GROUP_SIZE);

  return (
    <article
      id={id}
      className={`plan-card tone-${plan.tone}${compact ? " compact" : ""}${highlight ? " highlight" : ""}`}
      aria-label={`${plan.activity}, ${when} um ${plan.time} Uhr`}
    >
      <header className="plan-head">
        <div className="plan-what">
          <H className="plan-title">{plan.activity}</H>
          <p className="plan-when">
            <span className="plan-when-day">{when}</span>
            <span className="plan-when-time">{plan.time} Uhr</span>
          </p>
        </div>
        <div className="date-stamp" aria-hidden="true">
          <span className="ds-wd">{weekdayShort(plan.date)}</span>
          <span className="ds-day">{dayNumber(plan.date)}</span>
          <span className="ds-mo">{monthShort(plan.date)}</span>
        </div>
      </header>

      <div className="plan-body">
        <ul className="facts" aria-label="Eckdaten">
          <li>
            <Icon name="euro" size={16} />
            <span>
              <strong>{formatCost(plan.cost)}</strong>
              {plan.costNote && !compact ? <small> · {plan.costNote}</small> : null}
            </span>
          </li>
          <li>
            <Icon name="pin" size={16} />
            <span>
              <strong>{plan.area}</strong>
              {!live && (
                <small>
                  {" "}
                  · {formatKm(distanceOf(plan.area))}
                  {!compact ? ` · ca. ${bikeMinutes(distanceOf(plan.area))} Min. mit dem Rad` : ""}
                </small>
              )}
            </span>
          </li>
          {matches !== undefined && (
            <li className={matches ? "fact-match" : "fact-nomatch"}>
              <Icon name={matches ? "check" : "clock"} size={16} />
              <span>{matches ? "Passt zu deinen Zeiten" : "Außerhalb deiner Zeiten"}</span>
            </li>
          )}
        </ul>

        {!compact && (
          <>
            <p className="plan-place">
              <span className="eyebrow">Öffentlicher Treffpunkt</span>
              {plan.place}
              <small className="plan-city">
                {plan.area}, {live ? live.city : CITY}
              </small>
            </p>
            {plan.blurb && <p className="plan-blurb">{plan.blurb}</p>}
          </>
        )}

        {live && live.names.length > 0 && !compact && (
          <p className="plan-people">
            <span className="avatar-stack" aria-hidden="true">
              {live.names.map((n, i) => (
                <Avatar key={i} id={`live-${i}`} name={n} color={live.colors[i]} size={26} />
              ))}
            </span>
            <span>
              {joinNames(interestedNames)} {live.names.length > 1 ? "haben" : "hat"} schon einen Streifen
            </span>
          </p>
        )}
        {!live && !plan.own && plan.interested.length > 0 && !compact && (
          <p className="plan-people">
            <span className="avatar-stack" aria-hidden="true">
              {plan.interested.map((p) => (
                <Avatar key={p} id={p} size={26} />
              ))}
            </span>
            <span>
              {joinNames(interestedNames)} {plan.interested.length > 1 ? "haben" : "hat"} schon einen Streifen
              <span className="demo-mini">Demo</span>
            </span>
          </p>
        )}
        {footer}
      </div>

      {!compact && <Stubs taken={taken} title={plan.activity} />}
    </article>
  );
}
