# Zusi – Datenschutz-Paket (intern)

> Arbeitsgrundlage, keine Rechtsberatung. Vor dem Start mit echten Nutzerinnen von einer
> fachkundigen Stelle prüfen lassen (z. B. Gründungsberatung der Hochschule, IHK oder Fachanwältin für IT-Recht).
> Gelb markierte `[Platzhalter]` in den Rechtstexten der App müssen ersetzt werden.

## 1. Was schon umgesetzt ist

| Anforderung | Umsetzung in Zusi |
|---|---|
| Datenminimierung (Art. 5) | Pflicht sind nur E-Mail, Vorname und Einladungscode. Alter, Hobbys und Foto sind freiwillig. Kein Nachname, keine Telefonnummer, kein Standort. |
| Kein Tracking | Keine Analyse-Tools, keine Werbung, keine Cookies außer technisch nötigem Speicher. Schriften liegen auf dem eigenen Server (keine Google-Verbindung). |
| Zugriffsschutz | Row Level Security in der Datenbank: Jede sieht nur ihr Wohnheim, Mitglieder nur ihre Runde. Fotos liegen in einem privaten Speicher und werden nur per kurzlebigem Link an Berechtigte ausgeliefert. 60 automatische Tests prüfen das. |
| Privacy by Default (Art. 25) | Foto standardmäßig erst sichtbar, wenn alle bestätigt haben. Alter nur für die Runde sichtbar und ausblendbar. Fotos nie auf der Pinnwand. |
| Auskunft und Übertragbarkeit (Art. 15, 20) | Profil → „Meine Daten herunterladen“ (JSON-Datei mit allen eigenen Daten). |
| Löschung (Art. 17) | Profil → „Konto löschen“ entfernt Konto, Profil, Foto, Streifen und Nachrichten. |
| Speicherbegrenzung | Automatisches Löschen nach festen Fristen (Abschnitt 4), täglich per GitHub Action. |
| Nachweis der Zustimmung | Fassung und Zeitpunkt der akzeptierten Nutzungsbedingungen werden gespeichert (`terms_version`, `terms_accepted_at`). |
| Altersgrenze | Bestätigung „mindestens 18“ beim Beitritt. Eine Altersangabe unter 18 wird abgelehnt. |
| Sicherheit für Nutzerinnen | Öffentliche Treffpunkte, Melden, Blockieren, Streifen zurückgeben. |

## 2. Verzeichnis von Verarbeitungstätigkeiten (Art. 30 DSGVO)

Verantwortlich: Leokadia Durach, Elsaweg 19, 70597 Stuttgart, lelia.kooperation@yahoo.com · Stand: Dezember 2026

| Nr. | Verarbeitung | Betroffene | Daten | Zweck und Rechtsgrundlage | Empfänger | Löschung |
|---|---|---|---|---|---|---|
| 1 | Auslieferung der Website | Besucherinnen | IP-Adresse, Zeitpunkt, URL, Browser | Betrieb und Sicherheit · Art. 6 (1) f | GitHub (Hosting, USA) | nach GitHub-Vorgaben `[prüfen]` |
| 2 | Konto und Anmeldung | Nutzerinnen | E-Mail, Anmeldezeitpunkte, IP in Anmeldeprotokollen | Vertrag · Art. 6 (1) b; Sicherheit · Art. 6 (1) f | Supabase (Frankfurt), Mail-Dienst | mit dem Konto; Protokolle `[Frist prüfen]` |
| 3 | Beitritt zum Wohnheim | Nutzerinnen | Wohnheim, Vorname, Bestätigung 18+, Zustimmung zu den Nutzungsbedingungen | Vertrag · Art. 6 (1) b | Supabase | mit dem Konto |
| 4 | Freiwilliges Profil | Nutzerinnen | Alter, Hobbys, Foto, Sichtbarkeits-Einstellungen | Einwilligung · Art. 6 (1) a | Supabase; sichtbar nur für die eigene Runde | bei Widerruf oder mit dem Konto |
| 5 | Pläne und Runden | Nutzerinnen | Plan-Inhalte, Mitgliedschaft, Bestätigungen, „Diesmal nicht“ | Vertrag · Art. 6 (1) b | Supabase; sichtbar für das Wohnheim bzw. die Runde | 90 Tage nach dem Termin |
| 6 | Gruppenchat | Mitglieder einer Runde | Nachrichten mit Zeitpunkt | Vertrag · Art. 6 (1) b | Supabase; sichtbar nur für die Runde | 30 Tage nach dem Treffen |
| 7 | Melden und Blockieren | Meldende, Gemeldete | Meldetext, Beteiligte, Plan, Blockierungen | Schutz der Nutzerinnen · Art. 6 (1) b, f | nur Leokadia Durach | erledigte Meldungen nach 12 Monaten |
| 8 | Inaktive Konten | Nutzerinnen | alle Daten des Kontos | Speicherbegrenzung | – | nach 12 Monaten ohne Anmeldung |

Besondere Kategorien (Art. 9): Werden nicht abgefragt. Bei den Hobbys gibt es einen Hinweis, keine sensiblen Angaben einzutragen.

## 3. Auftragsverarbeiter (Art. 28) – Verträge abschließen

| Dienst | Aufgabe | Ort | AVV | Hinweis |
|---|---|---|---|---|
| Supabase Inc. | Datenbank, Anmeldung, Fotos | Frankfurt (EU), Firma in den USA | `[ ]` im Dashboard unter Organization → Legal Documents | Absicherung für mögliche US-Zugriffe prüfen (Standardvertragsklauseln / Data Privacy Framework) |
| `[Mail-Dienst]` | Versand der Anmelde-Codes | `[EU bevorzugen]` | `[ ]` | Absender-Domain mit SPF/DKIM einrichten |
| GitHub Inc. | Auslieferung der Website | USA | `[prüfen]` | Für den Regelbetrieb langfristig einen Hoster in der EU erwägen. Die App ist eine statische Seite und lässt sich leicht umziehen. |

Das **Wohnheim** ist kein Auftragsverarbeiter: Es bekommt keine personenbezogenen Daten, höchstens zusammengefasste Zahlen. Das sollte so auch im Pilotvertrag stehen.

## 4. Löschkonzept

| Daten | Frist | Umsetzung |
|---|---|---|
| Chat-Nachrichten | 30 Tage nach dem Treffen | `cleanup_old_data()` |
| Pläne, Runden, Bestätigungen | 90 Tage nach dem Termin, abgesagte nach 7 Tagen | `cleanup_old_data()` |
| „Diesmal nicht“ | sobald der Termin vorbei ist | `cleanup_old_data()` |
| Erledigte Meldungen | 12 Monate nach Abschluss | `cleanup_old_data()` |
| Konto mit Profil und Foto | sofort auf Wunsch; nach 12 Monaten ohne Anmeldung | „Konto löschen“ in der App bzw. `scripts/aufraeumen.mjs` |
| Datensicherungen bei Supabase | laut Supabase-Tarif `[prüfen]` | automatisch |

Einrichtung: GitHub → Settings → Secrets and variables → Actions
- Secret `SUPABASE_SERVICE_KEY` = Secret Key aus Supabase (**geheim**, nur hier eintragen)
- Variable `SUPABASE_URL`

Der Workflow „Daten nach Löschfristen aufräumen“ läuft dann täglich. Ohne diese Werte tut er nichts.

## 5. Technische und organisatorische Maßnahmen (Art. 32)

**Technisch**
- Verschlüsselte Übertragung (HTTPS) und Verschlüsselung der gespeicherten Daten bei Supabase.
- Rechte in der Datenbank selbst (Row Level Security), nicht nur in der App.
- Geprüfte Datenbankfunktionen für Beitritt, Zusagen, Bestätigen und Löschen.
- Fotos privat, Freigabe nur über Links, die eine Stunde gültig sind. Bilder werden vor dem Hochladen auf 320 px verkleinert.
- Login ohne Passwort, Codes sind nur einmal gültig.
- Der geheime Server-Schlüssel liegt nur als GitHub-Secret vor und nie in der App.

**Organisatorisch**
- `[ ]` Zwei-Faktor-Anmeldung für Supabase, GitHub und das Mail-Konto.
- `[ ]` Nur Leokadia Durach hat Zugang zum Supabase-Dashboard. Bei Mitgründerinnen: eigene Zugänge und eine Vertraulichkeitsverpflichtung.
- `[ ]` Meldungen werden innerhalb von `[24]` Stunden gelesen, mit Vertretung im Urlaub.
- `[ ]` Keine Daten aus dem Dashboard auf private Geräte kopieren oder exportieren.

## 6. Abläufe

- **Auskunft, Löschung, Widerspruch per E-Mail:** innerhalb eines Monats beantworten (Art. 12). Vorher die Identität prüfen: Die Anfrage muss von der hinterlegten E-Mail kommen. Meist reicht der Hinweis auf „Meine Daten herunterladen“ bzw. „Konto löschen“.
- **Datenpanne** (z. B. Schlüssel geleakt, falscher Zugriff): Schlüssel sofort in Supabase erneuern, Vorgang dokumentieren und innerhalb von **72 Stunden** der Aufsichtsbehörde melden, wenn ein Risiko für Personen besteht (Art. 33). Bei hohem Risiko auch die Betroffenen informieren (Art. 34).
- **Meldungen bearbeiten:** SQL in `EINRICHTUNG-LIVE.md`. Bei Gefahr für Leib und Leben auf die Polizei verweisen. Sperren über Supabase → Authentication → Users.

## 7. Datenschutz-Folgenabschätzung (Art. 35)

Einschätzung: Zusi verarbeitet keine Gesundheits- oder Standortdaten, bewertet keine Personen und macht keine Überwachung. Eine DSFA ist daher **wahrscheinlich nicht verpflichtend**. Es gibt aber Fotos und Treffen mit Fremden. Deshalb ist eine **kurze, freiwillige Risikoabwägung empfehlenswert** und macht bei Wohnheimen und Firmen einen guten Eindruck:

1. **Risiko:** Jemand nutzt Zusi, um gezielt Frauen zu treffen. **Maßnahmen:** Einladungscode pro Wohnheim, öffentliche Treffpunkte, Melden und Blockieren, Fotos erst nach Bestätigung.
2. **Risiko:** Fotos oder Chats werden weitergegeben. **Maßnahmen:** Nur die Runde sieht sie, Weitergabe ist laut Nutzungsbedingungen verboten, Sperre bei Verstoß.
3. **Risiko:** Der Einladungscode gelangt nach außen. **Maßnahmen:** Codes mit Ablaufdatum und Nutzungsgrenze, sofort sperrbar.
4. **Risiko:** Unbefugter Zugriff auf die Datenbank. **Maßnahmen:** Abschnitt 5.

## 8. Offene rechtliche Fragen für die Beratung

- **AGG:** Ist ein Angebot nur für Frauen zulässig, und wie formuliert man die Zielgruppe? Mögliche Begründung: Schutz und Sicherheit bei Treffen (§ 20 AGG). Alternative: offen für alle Bewohnenden, mit Runden nur für Frauen.
- **Altersnachweis:** Reicht die eigene Bestätigung, oder soll das Wohnheim beim Ausgeben der Codes mitprüfen?
- **Impressum:** Muss die Privatadresse rein? Alternativen sind eine Geschäfts- oder Firmenadresse, eine UG oder ein Coworking-Space.
- **Nutzungsbedingungen:** AGB-Prüfung, vor allem Haftung und Kündigung.
- **Hosting in den USA (GitHub Pages):** Für den Pilot akzeptabel, oder gleich zu einem Hoster in der EU umziehen?
- **Pilotvertrag mit dem Wohnheim:** Rollen klären (keine Datenweitergabe), Aushang der Codes, Ansprechperson bei Vorfällen.

## 9. Checkliste bis zum Start

- [x] Name, Anschrift und Kontakt in Datenschutzerklärung, Impressum und Nutzungsbedingungen eingetragen
- [ ] Mail-Dienst wählen und in der Datenschutzerklärung eintragen (Empfehlung: Brevo, EU)
- [ ] Restliche gelbe Prüfhinweise mit der Beratung klären (GitHub/USA, Supabase-AVV, Anmeldeprotokolle, Zielgruppe/AGG)
- [ ] Texte prüfen lassen und die Zeile „Entwurf“ entfernen
- [ ] AVV mit Supabase und dem Mail-Dienst abschließen
- [ ] Zwei-Faktor-Anmeldung überall aktivieren
- [ ] GitHub-Secret `SUPABASE_SERVICE_KEY` setzen (Aufräumen läuft)
- [ ] Dieses Verzeichnis mit echten Namen und Daten ausfüllen und intern ablegen (nicht im öffentlichen Repo)
- [ ] Bei Änderung der Nutzungsbedingungen: `TERMS_VERSION` in `lib/legal.ts` erhöhen
