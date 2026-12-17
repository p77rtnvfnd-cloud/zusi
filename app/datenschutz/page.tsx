import type { Metadata } from "next";
import { LegalLinks, Ph } from "@/components/Legal";
import { LEGAL_DATE } from "@/lib/legal";

export const metadata: Metadata = { title: "Datenschutzerklärung – Zusi" };

export default function PrivacyPage() {
  return (
    <article className="page legal">
      <p className="legal-draft">
        <Ph>Entwurf – vor dem Start rechtlich prüfen lassen und diese Zeile entfernen</Ph>
      </p>
      <h1 className="h-page">Datenschutzerklärung</h1>
      <p className="lead">
        Kurz gesagt: Zusi speichert nur, was für gemeinsame Treffen nötig ist. Es gibt keine Werbung, kein Tracking,
        keine Analyse-Tools und keinen Verkauf von Daten. Alter, Hobbys und Foto sind freiwillig und nur für deine Runde
        sichtbar.
      </p>

      <section>
        <h2>1. Wer ist verantwortlich?</h2>
        <p>
          <Ph>Vorname Nachname</Ph>
          <br />
          <Ph>Straße Hausnummer</Ph>
          <br />
          <Ph>PLZ Ort</Ph>
          <br />
          E-Mail: <Ph>datenschutz@…</Ph>
        </p>
        <p>
          Bei Fragen zum Datenschutz oder um deine Rechte geltend zu machen, schreib an die E-Mail-Adresse oben. Eine
            Datenschutzbeauftragte ist gesetzlich nicht vorgeschrieben.{" "}
          <Ph>prüfen, sobald mehr als 20 Personen ständig mit Daten arbeiten</Ph>
        </p>
      </section>

      <section>
        <h2>2. Besuch der Website und der App</h2>
        <p>
          Zusi wird über <strong>GitHub Pages</strong> ausgeliefert (GitHub Inc., 88 Colin P. Kelly Jr. Street, San
          Francisco, CA 94107, USA). Beim Aufruf verarbeitet GitHub technisch notwendige Daten: IP-Adresse, Datum und
          Uhrzeit, aufgerufene Seite und Browser-Kennung. Das ist nötig, damit die Seite ausgeliefert und vor Angriffen
          geschützt werden kann (Art. 6 Abs. 1 lit. f DSGVO). Für die Übermittlung in die USA gilt{" "}
          <Ph>EU-US Data Privacy Framework bzw. Standardvertragsklauseln – vor Veröffentlichung prüfen</Ph>.
        </p>
        <p>
          Schriften werden direkt von unserer Seite geladen. Es gibt keine Verbindung zu Google oder anderen
          Schrift-Anbietern.
        </p>
      </section>

      <section>
        <h2>3. Speicherung auf deinem Gerät</h2>
        <p>
          Zusi nutzt keine Tracking-Cookies. Im Speicher deines Browsers (Local Storage) legen wir nur ab, was für die
          Funktion unbedingt nötig ist: deine Anmeldung, damit du angemeldet bleibst, und bei der Demo deinen
          Demo-Fortschritt. Damit die App auch bei schlechtem Empfang startet, speichert sie ihre Programmdateien
          zwischen (Service Worker). Rechtsgrundlage ist § 25 Abs. 2 Nr. 2 TDDDG. Löschen kannst du das jederzeit über
          „Abmelden“, „Demo zurücksetzen“ oder die Einstellungen deines Browsers.
        </p>
      </section>

      <section>
        <h2>4. Anmeldung</h2>
        <p>
          Du meldest dich mit deiner <strong>E-Mail-Adresse</strong> an. Wir schicken dir einen einmaligen Code. Es gibt
          kein Passwort. Wir verarbeiten die E-Mail-Adresse, um dein Konto zu führen und dir Codes zu senden (Art. 6 Abs. 1
          lit. b DSGVO). Für die Sicherheit des Logins werden Anmeldevorgänge mit Zeitpunkt und IP-Adresse protokolliert
          (Art. 6 Abs. 1 lit. f DSGVO). <Ph>Speicherdauer der Anmeldeprotokolle bei Supabase prüfen</Ph>. Den Versand der
          E-Mails übernimmt <Ph>Name und Sitz des Mail-Dienstes</Ph>.
        </p>
      </section>

      <section>
        <h2>5. Beitritt zu deinem Wohnheim</h2>
        <p>
          Beim Beitritt speichern wir dein Wohnheim (über den Einladungscode), deinen <strong>Vornamen</strong>, deine
          Bestätigung, dass du mindestens 18 bist und dort wohnst, und wann du den Nutzungsbedingungen zugestimmt hast.
          Das ist für die Nutzung nötig (Art. 6 Abs. 1 lit. b DSGVO). Andere Bewohnerinnen sehen auf der Pinnwand nur
          deinen Vornamen, und auch nur bei Plänen, bei denen du dabei bist.
        </p>
      </section>

      <section>
        <h2>6. Freiwillige Angaben: Alter, Hobbys, Foto</h2>
        <p>
          Alter, Hobbys und Foto musst du nicht angeben. Wenn du sie angibst, verarbeiten wir sie auf Grundlage deiner
          Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Du kannst sie jederzeit im Profil ändern oder löschen. Damit
          widerrufst du die Einwilligung für die Zukunft.
        </p>
        <ul>
          <li>Alter und Hobbys sehen nur die Mitglieder deiner Runde. Das Alter kannst du ausblenden.</li>
          <li>
            Dein <strong>Foto</strong> liegt in einem nicht öffentlichen Speicher. Es erscheint nie auf der Pinnwand.
            Standardmäßig sehen es die anderen erst, wenn alle drei das Treffen bestätigt haben.
          </li>
          <li>
            Bitte trag bei den Hobbys keine besonders sensiblen Angaben ein, etwa zu Gesundheit, Religion oder politischer
            Meinung.
          </li>
        </ul>
      </section>

      <section>
        <h2>7. Pläne, Runden und Chat</h2>
        <p>
          Wenn du einen Plan aushängst, sehen ihn die Bewohnerinnen deines Wohnheims mit Aktivität, Termin, Kosten, Gegend
          und Treffpunkt. Wenn du bei einem Plan „Bin dabei“ sagst, sehen die anderen deinen Vornamen. Nachrichten im
          Gruppenchat sehen nur die drei Mitglieder der Runde. Wir speichern außerdem, bei welchen Plänen du „Diesmal
          nicht“ gesagt hast, damit sie dir nicht erneut angezeigt werden (Art. 6 Abs. 1 lit. b DSGVO).
        </p>
        <p>
          Runden entstehen in der Reihenfolge, in der Personen „Bin dabei“ sagen. Es gibt kein Profiling, keine
          Bewertung von Personen und keine automatisierte Entscheidung im Sinne von Art. 22 DSGVO.
        </p>
      </section>

      <section>
        <h2>8. Melden und Blockieren</h2>
        <p>
          Wenn du jemanden meldest, speichern wir deine Meldung, die gemeldete Person und den betroffenen Plan. So können
          wir Hinweisen nachgehen und alle schützen (Art. 6 Abs. 1 lit. b und f DSGVO). Meldungen sind nur für{" "}
          <Ph>verantwortliche Person / Team</Ph> einsehbar. Die gemeldete Person erfährt nicht, wer gemeldet hat.
          Blockierungen speichern wir, damit ihr euch gegenseitig nicht mehr seht.
        </p>
      </section>

      <section>
        <h2>9. Wer deine Daten verarbeitet</h2>
        <ul>
          <li>
            <strong>Supabase</strong> (Supabase Inc., USA) stellt Datenbank, Anmeldung und Fotospeicher bereit. Die
            Server stehen in Frankfurt am Main (EU). Mit Supabase besteht ein Vertrag zur Auftragsverarbeitung nach Art.
            28 DSGVO. <Ph>abschließen und Absicherung für mögliche Zugriffe aus den USA prüfen</Ph>
          </li>
          <li>
            <strong>
              <Ph>Mail-Dienst</Ph>
            </strong>{" "}
            versendet die Anmelde-Codes. Mit ihm besteht ebenfalls ein Vertrag zur Auftragsverarbeitung.
          </li>
          <li>
            <strong>GitHub</strong> liefert die Website aus (siehe Abschnitt 2).
          </li>
        </ul>
        <p>
          Dein Wohnheim bekommt keine personenbezogenen Daten von uns, höchstens zusammengefasste Zahlen ohne Namen, etwa
          „12 Treffen im März“. Wir verkaufen keine Daten und nutzen sie nicht für Werbung.
        </p>
      </section>

      <section>
        <h2>10. Wie lange wir Daten speichern</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Daten</th>
                <th scope="col">Gelöscht</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Chat-Nachrichten</td>
                <td>30 Tage nach dem Treffen</td>
              </tr>
              <tr>
                <td>Pläne und Runden</td>
                <td>90 Tage nach dem Termin; abgesagte nach 7 Tagen</td>
              </tr>
              <tr>
                <td>„Diesmal nicht“</td>
                <td>sobald der Termin vorbei ist</td>
              </tr>
              <tr>
                <td>Erledigte Meldungen</td>
                <td>12 Monate nach Abschluss</td>
              </tr>
              <tr>
                <td>Konto, Profil, Foto</td>
                <td>sofort, wenn du dein Konto löschst; nach <Ph>12</Ph> Monaten ohne Anmeldung</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>11. Deine Rechte</h2>
        <ul>
          <li>
            <strong>Auskunft und Datenübertragbarkeit</strong> (Art. 15 und 20 DSGVO): Im Profil unter „Meine Daten
            herunterladen“ bekommst du alles, was über dich gespeichert ist, als Datei.
          </li>
          <li>
            <strong>Berichtigung und Löschung</strong> (Art. 16 und 17): Angaben änderst du im Profil. Mit „Konto
            löschen“ entfernst du alles.
          </li>
          <li>
            <strong>Einschränkung</strong> (Art. 18), <strong>Widerspruch</strong> (Art. 21) und{" "}
            <strong>Widerruf</strong> einer Einwilligung (Art. 7 Abs. 3): per E-Mail an die Adresse oben.
          </li>
          <li>
            <strong>Beschwerde bei einer Aufsichtsbehörde</strong> (Art. 77), zum Beispiel beim Landesbeauftragten für
            den Datenschutz und die Informationsfreiheit Baden-Württemberg. <Ph>an den eigenen Sitz anpassen</Ph>
          </li>
        </ul>
      </section>

      <section>
        <h2>12. Pflichtangaben und Alter</h2>
        <p>
          Für die Nutzung brauchst du nur E-Mail-Adresse, Vornamen und Einladungscode. Alles andere ist freiwillig. Zusi
          ist nur für Personen ab 18 Jahren.
        </p>
      </section>

      <p className="hint">
        Stand: <Ph>{LEGAL_DATE}</Ph>
      </p>
      <LegalLinks />
    </article>
  );
}
