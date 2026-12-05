# Numi einbauen

Stand: 05.12.2026. Branch: `numi-einbauen`; Teil 2 (Schreiben) auf `numi-schreiben`. Aufgabe 4 in `sprint.md`; die dortigen Schritte A/B sind durch die Entscheidungen unten ersetzt. **Teil 1 (Umzug mit Tippen) und Teil 2 (Schreiben) sind gebaut**, siehe „Regeln im Spiel“ und „Teil 2 – Schreiben“.

## Entscheidungen der Lehrkraft

1. **Ganz hinein:** Numi (Repo `andreas-luehning/numi`) kommt in den Ordner `numi/` dieser App, als eigene Spielwelt. Die alte Numi-Adresse bleibt spielbar, wird nicht mehr weiterentwickelt und bekommt einen Hinweis „umgezogen“.
2. **Spielstand wird nicht übernommen.** Neuer Speicher `lernspiele:numi` über `gemeinsam/speicher.js` (Versionsnummer, Typprüfung gegen ein Standard-Objekt). Der alte Schlüssel `numi-save-v1` wird nie gelesen.
3. **React bleibt**, lokal in `numi/vendor/`. Kein Umschreiben, kein Build-Schritt.
4. **Aussehen wie die anderen Spiele:** Schriften Grandstander und Andika lokal (keine Google Fonts), Farben aus `gemeinsam/theme.css` mit Nachtmodus, Knöpfe mindestens 48 px, Zurück-Knopf zur Startseite. Numi und die Freunde als Figuren bleiben unverändert.
   **Nachtrag 05.12. (Lehrkraft): Numis Farbverlauf zurück.** Der Verlauf der ursprünglichen App (oben Pfirsich, Mitte Rosa, unten Himmelblau) hat viel ausgemacht. Er wird Numis **eigene Welt**, so wie der Leuchttisch seinen dunklen Tisch und der Garten sein Gras hat. Nahtlos heißt: Kopfzeile, Schriften, runde Knöpfe und Karten bleiben genau wie in den anderen Spielen; nur der Hintergrund ist Numis Himmel, ohne die Farbkreise der anderen Seiten. Kartenschatten in Numis Lavendel (statt Blaugrau), Sanduhr-Balken im Verlauf Gelb → Rosa wie früher. Im Nachtmodus derselbe Verlauf als Abendhimmel (dunkles Violett → Pflaume → Nachtblau), damit nichts blendet. Die Statusleiste des Tablets (theme-color) nimmt die oberste Farbe des hellen Verlaufs (wie bei den anderen Seiten fest, nicht für den Nachtmodus). Die Kachel auf der Startseite bekommt denselben Verlauf als kleinen Himmel hinter Numi, so kündigt sich die Welt schon an.
5. **Vorlesen** (speechSynthesis) entfällt.
6. **Numis Minuten-Uhr entfällt.** Stattdessen gemeinsame 5-Minuten-Runde und Lernzeit über `gemeinsam/runde.js` und `gemeinsam/lernzeit.js`, wie am Leuchttisch: Die Runde startet mit der ersten Antwort, Pause bei Inaktivität. Ist die Lernzeit für heute um: freies Üben mit Lob, ohne Sterne. **Entschieden (Lehrkraft, 05.12.): Danach ist es wirklich nur Übung.** Kein Stufen-Fortschritt, keine neuen Freunde, kein Eintrag bei „Letzte Übungen“ und kein Bestwert.
7. **Belohnungen:**
   - Sterne für richtige Aufgaben (Extra).
   - Freunde für gemeisterte Stufen (Sammlung „Numis Freunde“, getrennt von Schnecken und Amuletten).
   - **Neu:** Konfetti und ein Lob von Numi nach **jeder** fertigen Runde (Grundsatz 7: Durchhalten wird belohnt), nicht nur ab 70 %.
8. **Antwort tippen oder schreiben.** Einstellung im Bereich für Erwachsene, Standard „tippen“ (wie Leuchttisch). Schreiben nutzt `gemeinsam/schreibfeld.js` und `gemeinsam/ziffern.js`; die erkannte Zahl steht unter dem Feld mit ×. Handschrift wird nie gespeichert.
9. **Kachel** auf der Startseite zuerst nur im Probe-Modus sichtbar (wie die Burgen).

## Regeln im Spiel (Teil 1, so gebaut)

- **Übung und Runde:** Eine *Übung* ist Numis Spielbildschirm für eine Stufe, von „Los!“ bis „‹ Fertig“. Die *Runde* ist die gemeinsame 5-Minuten-Runde aus `gemeinsam/runde.js`. Eine Runde kann über mehrere Übungen gehen.
- **Rundenstart:** erst mit der ersten Antwort (Tippen auf eine Zahl, egal ob richtig). „Los!“, „Zeig mir's“ und das Öffnen der Seite starten nichts.
- **Pause:** Eine Minute ohne Antwort, „‹ Fertig“, „?“, der Zurück-Knopf oder das Verlassen der App halten die Uhr an. Die nächste Antwort lässt sie weiterlaufen. Auf Startbild, Sammlung, Bericht und Erwachsenen-Seite läuft die Uhr nie.
- **Zeit um:** Ist eine Aufgabe schon angefangen (ein Fehlversuch), darf sie noch fertig werden; sonst endet die Runde sofort. Danach kommt der Bericht mit **Konfetti und Lob von Numi** („Runde geschafft!“ und die Sterne dieser Runde) – nach **jeder** fertigen Runde, unabhängig von der Trefferquote.
- **Knöpfe im Bericht:** „Nochmal ▶“ (gleiche Stufe) und **„Andere Stufe“** mit einem kleinen Stufen-Raster als Bild; führt zu Numis Startbild mit allen Stufen. (Vorher stand dort nur ein Numi-Gesicht, und es war unklar, was es macht.)
- **„‹ Fertig“ mitten in der Runde:** Bericht der Übung wie bisher (Punkte, Vergleich mit dem letzten Mal), **ohne** Konfetti; die Runde macht Pause und geht mit „Nochmal ▶“ und der nächsten Antwort weiter. Numis frühere Regel „Konfetti ab 70 % richtig“ entfällt.
- **Sterne nur während einer Runde:** 1 Stern pro richtiger Aufgabe, bei jeder 5. Aufgabe in Folge ohne Fehler und ohne Hilfe 5 Extra-Sterne. Ist die Lernzeit für heute um, gibt es freies Üben: Numi lobt weiter (Gesicht, Ton, kleines Konfetti bei jeder richtigen Aufgabe), aber ohne Sterne; der Sternzähler ist blass, ein Satz sagt „Deine Lernzeit für heute ist um. Du kannst frei weiter üben.“
- **Freies Üben ist nur Übung** (Entscheidung 6): Ist die Lernzeit um, ändert eine Antwort nichts am Gespeicherten: keine Sterne, kein Lernstand je Stufe (Versuche, Serie, sicher, Gold), also auch keine neuen Freunde und keine neue Empfehlung; die Übung kommt nicht in „Letzte Übungen“ und nicht in Bestwert oder „letztes Mal“. Numi lobt trotzdem (Gesicht, Ton, kleines Konfetti), „Zeig mir's“ geht wie immer, und der Bericht zeigt die Übung mit dem Satz zur Lernzeit. Maßgeblich ist jede einzelne Antwort: Zählt sie nur, solange eine Runde läuft.
- **Kopfzeile wie bei den anderen Spielen:** Zurück zur Startseite, Titel, Uhr mit Sanduhr-Balken, Sterne, Ton an/aus, Tag/Nacht, „?“. Das „?“ öffnet Numis Seite „Für Erwachsene“ (Lernstand, Letzte Übungen, Ton, Zurücksetzen); im Spiel beendet es vorher die Übung wie „‹ Fertig“. Nochmal „?“ führt zurück zum Startbild.
- **Zurücksetzen** auf Numis Erwachsenen-Seite löscht Sterne, Lernstand, Freunde und Übungen von Numi (im Probe-Modus nur die Probe-Daten), nicht die Lernzeit und nichts aus anderen Spielen.
- **Gespeichert** (`lernspiele:numi`): Antwort-Art (tippen/schreiben), Sterne, Lernstand je Stufe (Versuche, richtig, letzte 20 Ergebnisse als richtig/falsch, beste Serie, sicher, Gold), letzte Übung (Anzahl, richtig), Bestwert, die letzten 10 Übungen (Zeitpunkt, Stufe, Anzahl, richtig, Dauer), Ton an/aus, laufende Runde. Freunde werden aus dem Lernstand berechnet, nicht gespeichert.

## Teil 2 – Schreiben (so gebaut)

- **Einstellung:** Auf Numis „Für Erwachsene“-Seite (Block „Antwort“) wählen Erwachsene „Tippen“ oder „Schreiben“. Standard „Tippen“. Gespeichert in `lernspiele:numi` als `eingabe`; `numiPruefen` lässt nur `'tippen'` und `'schreiben'` zu, alles andere wird `'tippen'`. „Numi zurücksetzen“ lässt die Einstellung wie den Ton stehen.
- **Im Spiel:** Beim Schreiben ersetzt ein großes Schreibfeld die vier Zahlenknöpfe (Baustein `gemeinsam/eingabe.js`, wie Leuchttisch und Burgen; dort ändert sich nichts). Erkennung 0–20, „Deutsche Schreibschrift“ von der Startseite gilt automatisch. Die erkannte Zahl steht unter dem Feld mit ×.
- **Größe:** Das Feld ist so breit wie die Aufgaben-Karte und füllt den freien Platz unter „Zeig mir’s“ (Hochformat bis etwa 520 px hoch, Querformat mit wenig Höhe kompakter, mindestens 120 px). Zwei Ziffern nebeneinander passen bequem. Nichts wird verdeckt und es gibt kein Scrollen beim Schreiben, auch nicht mit aufgeklapptem Zwanzigerfeld (geprüft auf 820×1180, 1180×820, 800×1280, 1280×800).
- **Prüfung:** Die erkannte Zahl geht in dieselbe Prüfung wie ein getippter Knopf (`handlePick`): Sterne, Lernstand, Serie, Freunde, Hilfe und Lernzeit-Regeln gelten gleich. Die Runde startet erst mit der ersten **erkannten** Zahl (richtig oder falsch); Gekritzel, „Zeig mir’s“ und Löschen starten nichts.
- **Falsche Antwort:** Das Feld wackelt kurz und wird geleert; „Zeig mir’s“ bleibt wie bisher. Richtig: Feld grün, nach kurzer Zeit kommt die nächste Aufgabe mit leerem Feld.
- **Technik:** React zeichnet nur einen leeren Container (mit `ref`); `eingabeEinrichten` läuft einmal in `useEffect`, React zeichnet nie in den Container. Neue Aufgabe: Feld freigeben.
- **Datenschutz:** Handschrift wird nie gespeichert oder gesendet; die Erkennung läuft im Browser. Gespeichert wird nur das Wort „tippen“ oder „schreiben“. Kein Inline-Skript, keine Inline-Styles (Schreibfeld-Aussehen in `numi/numi.css`).

## Technik (Teil 1)

- **`numi/app.js` ist ein ES-Modul**, keine Brücke: Es importiert `speicher.js`, `runde.js` und `lernzeit.js` direkt und nimmt React/ReactDOM als globale Objekte aus `vendor/` (klassische Skripte mit `defer`, die vor dem Modul laufen). So braucht es keine globalen Hilfsobjekte, und der Code läuft wie alle anderen Spiele im Strict Mode. Die reine Logik steht in `numi/logik.js` (ohne DOM, in `tests/logik.mjs` geprüft).
- **CSP:** Numis `Styles`-Komponente (React-`<style>` und Google Fonts) ist aufgelöst in `numi/numi.css`. Die übrigen `style`-Props (Konfetti-Positionen, Punkte im Zwanzigerfeld, Balkenhöhen im Bericht, Sanduhr) setzt React per CSSOM (`element.style`); das erlaubt `style-src 'self'` ohne `'unsafe-inline'`. Farben stehen nur noch in `numi.css`.
- **Kopfzeile** fest in `index.html` (Zurück, Tag/Nacht mit `thema.js`, „?“), Uhr, Sterne und Ton zeichnet React per Portal hinein. So bleibt das Tag/Nacht-Symbol stehen, auch wenn React neu zeichnet.
- **Zustand:** ein Objekt, das nur verändert wird (`gemeinsam/runde.js` hält es fest und schreibt die Runde hinein); React zeichnet danach neu.
- Behoben nebenbei aus Numis `BUGS.md`: B-24 (Header bei jedem Zeichnen neu), B-25 (Styles in jedem Bildschirm), B-26 (Serie mit `aria-live`); B-12, B-18, B-28, B-29 sind mit Vorlesen und Minuten-Uhr entfallen.

## Für später notiert (Lehrkraft, 05.12.)

- **Kugeln über dem Verlauf (Variante B, gebaut 05.12. auf `numi-schreiben`):** Numis Himmel bleibt, darüber die drei Kugeln an denselben Stellen wie auf den anderen Seiten (links oben, rechts oben, rechts unten), aber **weiß und halb durchsichtig** (hell etwa 30–45 % Deckkraft). Im Nachtmodus deutlich blasser (etwa 5–8 %), sonst stechen sie heraus (Skizze vom 05.12. war nachts zu hell). Variante A (die farbigen Kugeln der anderen Seiten) wurde nicht gewählt. Technisch (so gebaut, Token `--n-kugel`: hell 38 %, nachts 6 % Weiß): `.app`-Hintergrund in `numi/numi.css` = drei `radial-gradient` + `var(--n-himmel)`, Kugelfarben als Tokens hell/dunkel.
- **Numi-Kachel auf der Startseite ohne Verlauf (gebaut 05.12.):** wieder weiß wie die anderen Kacheln (den kleinen Himmel `k-himmel` in `index.html`/`startseite.css` entfernen). Die Kugeln schlagen die Brücke, die Kachel muss nichts ankündigen.
- **Teil 2 – Schreiben (gebaut, 05.12., Branch `numi-schreiben`; Beschreibung unten):** statt der vier Knöpfe ein großes Schreibfeld, Baustein `gemeinsam/eingabe.js` wie am Leuchttisch und bei den Burgen; Erkennung 0–20, „Deutsche Schreibschrift“ gilt mit; Runde startet erst mit der ersten erkannten Zahl; falsche Antwort: kurz wackeln, Feld leeren. **Entschieden (05.12.):** Die Erwachsenen stellen „tippen / schreiben“ in Numis „?“ ein, Standard „tippen“.
- **Numis Freunde wie Garten und Schatzkammer (Knopf gebaut 05.12. auf `numi-schreiben`):** eigene Ansicht, erreichbar über einen Bild-Knopf in Numis Kopfzeile (an der Stelle des Garten-Knopfs im Zehnerweg). Der Knopf (rund, 48 px, kleiner Freund „Kringel“ als SVG, `aria-label` „Numis Freunde“) öffnet die Ansicht „Deine Freunde“; im Spiel beendet er vorher die Übung wie „‹ Fertig“, nochmal drücken führt zurück zum Startbild. „Meine Freunde (x/12)“ auf dem Startbild bleibt. Vorerst **keine eigene Kachel** auf der Startseite (noch zu bestätigen), siehe nächster Punkt.
- **Startseite später nach Welten ordnen (alle Spiele):** Heute stehen Spiele und Sammlungen gleichberechtigt als Kacheln da; die Schatzkammer wirkt wie ein eigenes Spiel. Idee: Jede Kachel ist ein Spiel mit einem kleinen runden Sammel-Knopf darauf (Schnecke am Zehnerweg, Truhe am Leuchttisch, Freund bei Numi, später Burgen). Alternative: Reihe „Spielen“ und Reihe „Sammeln“. Guter Zeitpunkt: wenn die Burgen ihre Belohnung bekommen. Noch zu entscheiden.

## Ablauf

1. **Teil 1 – Umzug mit Tippen (erledigt, 05.12.):** `numi/` anlegen (`index.html`, `app.js`, `vendor/`, nötige Symbole); Inline-Skript und -Style in eigene Dateien; CSP-, Referrer- und Robots-Meta wie `zehnerweg/index.html`; Numis Service Worker weglassen (`gemeinsam/app.js` und `sw.js` nutzen, Dateien in `DATEIEN`, `VERSION` erhöhen); Vorlesen und Minuten-Uhr ausbauen; Runde, Lernzeit, Speicher, Theme anschließen; Kachel im Probe-Modus.
2. **Tablet-Test** durch die Lehrkraft.
3. **Teil 2 – Schreiben (gebaut, 05.12.):** Schreibfeld und Zahlenerkennung, Einstellung „tippen / schreiben“ im „?“. Tablet-Test steht aus.
4. **Kachel für Kinder** freischalten, **erst nach Teil 2** (Entscheidung 05.12.). Gleichzeitig im alten Repo den Hinweis „umgezogen“ veröffentlichen (Branch `numi-umgezogen-hinweis` im Repo `numi`), vorher nicht, sonst führt der Link ins Leere.

Tests: `node tests/app-browser.js` (Dateiliste), ein Playwright-Test `tests/numi-browser.js` (lädt ohne Fehler, keine fremden Anfragen, keine CSP-Verstöße), Logik-Tests für Sterne, Freunde und Speicher.

## Datenschutz

- **Keine fremden Anfragen mehr:** Google Fonts fallen weg, Schriften und React liegen lokal; kein CDN, kein Tracking, kein Server.
- **Speicher nur auf dem Gerät:** `lernspiele:numi` im `localStorage`, nur über `gemeinsam/speicher.js` (prüft und bereinigt beim Lesen), alle Zugriffe in `try/catch`.
- **Keine Daten aus dem alten Spielstand**, keine Handschrift gespeichert oder übertragen.
- Gespeicherte Werte nur mit `textContent` ausgeben; kein Inline-JavaScript, keine Inline-Styles (CSP). Vor dem Commit die Checkliste in `datenschutz-und-sicherheit.md`.
