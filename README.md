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

**Online:** https://p77rtnvfnd-cloud.github.io/zusi/ – jeder Push auf `main` wird über
GitHub Actions (`.github/workflows/pages.yml`) automatisch auf GitHub Pages veröffentlicht.
Die App wird dafür als statische Seite exportiert (`out/`) und läuft unter dem Unterpfad `/zusi`
(`NEXT_PUBLIC_BASE_PATH`).

## Ablauf

1. **Einladung** (`/`): Zeitfenster wählen, Volljährigkeit bestätigen.
2. **Entdecken** (`/entdecken`): Stadt und Umkreis (2/5/10 km), Umgebungskarte, vier Demo-Aushänge.
3. **Entscheiden**: Zettel nach rechts/links ziehen, Buttons „Bin dabei“/„Diesmal nicht“ oder Tasten ← / →. Rückgängig möglich.
4. **Runde** (`/runde`): vorgeschlagene Dreiergruppe, „1 → 2 → 3 von 3 Zusagen“.
5. **Treffen** (`/treffen`): Termin, öffentlicher Treffpunkt mit Karte, Demo-Gruppenchat.
6. **„Nochmal mit der Runde?“**: wird aktiv, sobald alle zugesagt haben, und führt zu einem zweiten Treffen.
7. **Plan erstellen** (`/plan-erstellen`): Aktivität, Datum, Uhrzeit, Kosten, Gegend und Treffpunkt, mit Live-Vorschau. Danach erscheint der Plan unter „Deine Aushänge“.
8. **Profil** (`/profil`): Vorname, Foto, Alter und bis zu 5 Hobbys, alles außer dem Namen freiwillig. Fotos erscheinen nie auf Plan-Zetteln und standardmäßig erst, wenn die Runde steht. Das Foto wird verkleinert und nur auf dem Gerät gespeichert.

**Gestaltung „Liebesbrief“:** Instrument Serif (kursiv) und Figtree, Puderrosa und Pflaume. Beim Zusagen reißt ein Streifen vom Zettel ab und fliegt mit einem Herz davon (bei „Bewegung reduzieren“ ohne Animation).

## Echte Version (`/live/`)

Neben der Demo gibt es eine echte Version mit Login per E-Mail-Code, Einladungscode pro Wohnheim, echten Runden zu dritt, Echtzeit-Chat, Fotos im privaten Speicher sowie Melden, Blockieren und Konto löschen. Backend ist Supabase mit Row Level Security. Schema: `supabase/migrations/`. Einrichtung Schritt für Schritt: **[EINRICHTUNG-LIVE.md](EINRICHTUNG-LIVE.md)**. Ohne die GitHub-Variablen `SUPABASE_URL` und `SUPABASE_ANON_KEY` wird nur die Demo gebaut.

## Als App installieren (PWA)

Zusi ist eine installierbare Web-App: eigenes Icon, Vollbild, funktioniert offline.

- **iPhone:** Seite in Safari öffnen → Teilen → „Zum Home-Bildschirm“.
- **Android:** In Chrome erscheint auf der Startseite der Button „Installieren“ (oder Menü → „App installieren“).

Voraussetzung: Die App muss über **HTTPS** erreichbar sein – GitHub Pages erfüllt das.
Der Service Worker (`public/sw.js`) ist nur im Produktions-Build aktiv (`npm run build && npm start`).
Bei Änderungen die `VERSION` in `public/sw.js` erhöhen, damit Geräte die neue Fassung laden.

## Demo-Daten & Reset

- Alle Personen, Orte und die Stadt („Musterstadt“) sind erfunden und mit **Demo** gekennzeichnet.
- Der Fortschritt wird in `localStorage` (`zusi-demo-v1`) gespeichert.
- **„Demo zurücksetzen“** steht oben rechts auf jeder Seite.
- Zusagen und Chat-Antworten der anderen werden mit kurzer Verzögerung simuliert.

## Struktur

- `app/`: Seiten (Einladung, Entdecken, Runde, Treffen, Plan erstellen)
- `components/`: `DemoStore` (Zustand, Speicherung, Simulation), `SwipeDeck`, `PlanCard`, `AreaMap`, `AppShell`
- `lib/`: Demo-Daten, Datumsformatierung, Typen
