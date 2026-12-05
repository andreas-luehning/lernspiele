# Numi einbauen

Stand: 05.12.2026. Branch: `numi-einbauen`. Aufgabe 4 in `sprint.md`; die dortigen Schritte A/B sind durch die Entscheidungen unten ersetzt. **Noch kein Code.**

## Entscheidungen der Lehrkraft

1. **Ganz hinein:** Numi (Repo `andreas-luehning/numi`) kommt in den Ordner `numi/` dieser App, als eigene Spielwelt. Die alte Numi-Adresse bleibt spielbar, wird nicht mehr weiterentwickelt und bekommt einen Hinweis „umgezogen“.
2. **Spielstand wird nicht übernommen.** Neuer Speicher `lernspiele:numi` über `gemeinsam/speicher.js` (Versionsnummer, Typprüfung gegen ein Standard-Objekt). Der alte Schlüssel `numi-save-v1` wird nie gelesen.
3. **React bleibt**, lokal in `numi/vendor/`. Kein Umschreiben, kein Build-Schritt.
4. **Aussehen wie die anderen Spiele:** Schriften Grandstander und Andika lokal (keine Google Fonts), Farben aus `gemeinsam/theme.css` mit Nachtmodus, Knöpfe mindestens 48 px, Zurück-Knopf zur Startseite. Numi und die Freunde als Figuren bleiben unverändert.
5. **Vorlesen** (speechSynthesis) entfällt.
6. **Numis Minuten-Uhr entfällt.** Stattdessen gemeinsame 5-Minuten-Runde und Lernzeit über `gemeinsam/runde.js` und `gemeinsam/lernzeit.js`, wie am Leuchttisch: Die Runde startet mit der ersten Antwort, Pause bei Inaktivität. Ist die Lernzeit für heute um: freies Üben mit Lob, ohne Sterne. Der Stufen-Fortschritt zählt dabei weiter (**bitte bestätigen**: Soll er das wirklich?).
7. **Belohnungen:**
   - Sterne für richtige Aufgaben (Extra).
   - Freunde für gemeisterte Stufen (Sammlung „Numis Freunde“, getrennt von Schnecken und Amuletten).
   - **Neu:** Konfetti und ein Lob von Numi nach **jeder** fertigen Runde (Grundsatz 7: Durchhalten wird belohnt), nicht nur ab 70 %.
8. **Antwort tippen oder schreiben.** Einstellung im Bereich für Erwachsene, Standard „tippen“ (wie Leuchttisch). Schreiben nutzt `gemeinsam/schreibfeld.js` und `gemeinsam/ziffern.js`; die erkannte Zahl steht unter dem Feld mit ×. Handschrift wird nie gespeichert.
9. **Kachel** auf der Startseite zuerst nur im Probe-Modus sichtbar (wie die Burgen).

## Ablauf

1. **Teil 1 – Umzug mit Tippen:** `numi/` anlegen (`index.html`, `app.js`, `vendor/`, nötige Symbole); Inline-Skript und -Style in eigene Dateien; CSP-, Referrer- und Robots-Meta wie `zehnerweg/index.html`; Numis Service Worker weglassen (`gemeinsam/app.js` und `sw.js` nutzen, Dateien in `DATEIEN`, `VERSION` erhöhen); Vorlesen und Minuten-Uhr ausbauen; Runde, Lernzeit, Speicher, Theme anschließen; Kachel im Probe-Modus.
2. **Tablet-Test** durch die Lehrkraft.
3. **Teil 2 – Schreiben:** Schreibfeld und Zahlenerkennung, Einstellung „tippen / schreiben“.
4. **Kachel für Kinder** freischalten. Im alten Repo den Hinweis „umgezogen“ setzen.

Tests: `node tests/app-browser.js` (Dateiliste), ein Playwright-Test `tests/numi-browser.js` (lädt ohne Fehler, keine fremden Anfragen, keine CSP-Verstöße), Logik-Tests für Sterne, Freunde und Speicher.

## Datenschutz

- **Keine fremden Anfragen mehr:** Google Fonts fallen weg, Schriften und React liegen lokal; kein CDN, kein Tracking, kein Server.
- **Speicher nur auf dem Gerät:** `lernspiele:numi` im `localStorage`, nur über `gemeinsam/speicher.js` (prüft und bereinigt beim Lesen), alle Zugriffe in `try/catch`.
- **Keine Daten aus dem alten Spielstand**, keine Handschrift gespeichert oder übertragen.
- Gespeicherte Werte nur mit `textContent` ausgeben; kein Inline-JavaScript, keine Inline-Styles (CSP). Vor dem Commit die Checkliste in `datenschutz-und-sicherheit.md`.
