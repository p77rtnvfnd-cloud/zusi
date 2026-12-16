# Zusi – „Kommst du mit?“ (Demo-Prototyp)

Klickbarer, mobil optimierter Prototyp (Next.js + TypeScript) für den Pilot im
Studierendenwohnheim: volljährige Bewohnerinnen finden sich zu dritt für kleine
Pläne an öffentlichen Orten zusammen.

## Starten

```bash
npm install
npm run dev
```

Dann http://localhost:3000 öffnen (am besten in der Handy-Ansicht der Browser-Entwicklertools).

## Ablauf

1. **Einladung** (`/`): Zeitfenster wählen, Volljährigkeit bestätigen.
2. **Entdecken** (`/entdecken`): Stadt und Umkreis (2/5/10 km), Umgebungskarte, vier Demo-Aushänge.
3. **Entscheiden**: Zettel nach rechts/links ziehen, Buttons „Bin dabei“/„Diesmal nicht“ oder Tasten ← / →. Rückgängig möglich.
4. **Runde** (`/runde`): vorgeschlagene Dreiergruppe, „1 → 2 → 3 von 3 Zusagen“.
5. **Treffen** (`/treffen`): Termin, öffentlicher Treffpunkt mit Karte, Demo-Gruppenchat.
6. **„Nochmal mit der Runde?“**: wird aktiv, sobald alle zugesagt haben, und führt zu einem zweiten Treffen.
7. **Plan erstellen** (`/plan-erstellen`): Aktivität, Datum, Uhrzeit, Kosten, Gegend und Treffpunkt, mit Live-Vorschau. Danach erscheint der Plan unter „Deine Aushänge“.

## Demo-Daten & Reset

- Alle Personen, Orte und die Stadt („Musterstadt“) sind erfunden und mit **Demo** gekennzeichnet.
- Der Fortschritt wird in `localStorage` (`zusi-demo-v1`) gespeichert.
- **„Demo zurücksetzen“** steht oben rechts auf jeder Seite.
- Zusagen und Chat-Antworten der anderen werden mit kurzer Verzögerung simuliert.

## Struktur

- `app/`: Seiten (Einladung, Entdecken, Runde, Treffen, Plan erstellen)
- `components/`: `DemoStore` (Zustand, Speicherung, Simulation), `SwipeDeck`, `PlanCard`, `AreaMap`, `AppShell`
- `lib/`: Demo-Daten, Datumsformatierung, Typen
