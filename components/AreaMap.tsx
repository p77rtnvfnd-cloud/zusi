import { AREA_INFO, CITY, DORM, formatKm } from "@/lib/demo";
import type { Plan } from "@/lib/types";

const W = 320;
const H = 200;
const CX = 160;
const CY = 108;
const PX_PER_KM = 17;

function posOf(area: string) {
  const info = AREA_INFO[area] ?? { km: 2, angle: 0 };
  const a = (info.angle * Math.PI) / 180;
  return { x: CX + Math.cos(a) * info.km * PX_PER_KM, y: CY + Math.sin(a) * info.km * PX_PER_KM };
}

interface Props {
  plans: Plan[];
  radius?: number;
  /** nur diesen Plan hervorheben (Terminansicht) */
  focusId?: string;
  caption?: string;
}

/** Stilisierte Umgebungskarte (Demo) – Wohnheim in der Mitte, Umkreis, Event-Pins */
export function AreaMap({ plans, radius, focusId, caption }: Props) {
  const label =
    `Kartenskizze von ${CITY}: ${DORM} in der Mitte` +
    (radius ? `, Umkreis ${radius} km` : "") +
    ". " +
    plans.map((p) => `${p.activity} in ${p.area}, ${formatKm(AREA_INFO[p.area]?.km ?? 2)} entfernt`).join("; ");

  return (
    <figure className="area-map">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
        <defs>
          <clipPath id="map-clip">
            <rect x="0" y="0" width={W} height={H} rx="14" />
          </clipPath>
        </defs>
        <g clipPath="url(#map-clip)">
          <rect x="0" y="0" width={W} height={H} className="map-bg" />
          {/* Park & Fluss */}
          <ellipse cx="70" cy="46" rx="46" ry="26" className="map-park" />
          <path d="M-10 150 C 60 120, 120 175, 190 150 S 290 120, 330 140" className="map-river" />
          {/* Straßen */}
          <path d="M0 108 H320" className="map-road" />
          <path d="M160 0 V200" className="map-road" />
          <path d="M20 200 L 300 10" className="map-road thin" />
          <path d="M40 0 L 250 200" className="map-road thin" />
          {/* Umkreis */}
          {radius ? (
            <circle cx={CX} cy={CY} r={radius * PX_PER_KM} className="map-radius" />
          ) : null}
          {/* Gegend-Beschriftungen */}
          {Object.keys(AREA_INFO)
            .filter((a) => a !== "Rund ums Wohnheim")
            .map((a) => {
              const p = posOf(a);
              return (
                <text key={a} x={p.x} y={p.y + 17} className="map-area" textAnchor="middle">
                  {a}
                </text>
              );
            })}
          {/* Wohnheim */}
          <g transform={`translate(${CX - 9} ${CY - 9})`}>
            <rect width="18" height="18" rx="5" className="map-home" />
            <path d="M4.5 9.5 9 5.5l4.5 4v4h-9z" className="map-home-icon" />
          </g>
          {/* Event-Pins */}
          {plans.map((p, i) => {
            const pos = posOf(p.area);
            const dim = focusId && focusId !== p.id;
            return (
              <g key={p.id} transform={`translate(${pos.x} ${pos.y})`} className={dim ? "pin dim" : "pin"}>
                <path d="M0 0 C -7 -9, -9 -12, -9 -16 A 9 9 0 1 1 9 -16 C 9 -12, 7 -9, 0 0 Z" />
                <text y="-12.5" textAnchor="middle">
                  {focusId ? "★" : i + 1}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
      <figcaption>
        <span className="legend-home" aria-hidden="true" /> {DORM}
        {radius ? (
          <>
            <span className="legend-radius" aria-hidden="true" /> {radius} km Umkreis
          </>
        ) : null}
        {caption ? <span className="map-note">{caption}</span> : null}
      </figcaption>
    </figure>
  );
}
