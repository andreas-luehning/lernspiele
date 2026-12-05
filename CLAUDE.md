# Lernspiele

Kleine Tablet-Lernspiele für Mathematik in Klasse 2 (Rechnen bis 20, im Zehnerweg auf Wunsch bis 100). Die Spiele bauen echte Arbeitsblätter und Materialien aus dem Unterricht nach, damit die Kinder zu Hause genauso üben wie in der Schule. Alles läuft als statische Website auf GitHub Pages; jedes Spiel hat einen eigenen Ordner und damit eine eigene Adresse.

## Für wen

- **Kinder** mit etwa 7–8 Jahren, auf einem Tablet, mit Finger oder Stift. Sie lesen noch nicht sicher.
- **Erwachsene** (Eltern, Lehrkraft) stellen ein und schauen sich den Fortschritt an.

## Grundsätze

1. **Kurz üben, Medienzeit begrenzen:** Eine Runde dauert 5 Minuten. Erwachsene stellen eine **gemeinsame Lernzeit pro Tag für alle Spiele** ein (15–30 Minuten, Standard 20). Gezählt wird nur echte Übungszeit; die Uhr pausiert, wenn niemand schreibt. Danach bleibt freies Üben ohne Belohnung möglich; die App erinnert freundlich, die Pause bestimmen die Erwachsenen.
2. **Nah am Arbeitsblatt:** Anordnung, Symbole (Herz, Hand, Straße) und Rechenweg wie auf Papier. Die Fotos liegen lokal in `docs/arbeitsblaetter/` (nicht im Git).
3. **Fehler kosten nichts:** Es gibt Tipps statt Strafen. Nichts Gesammeltes geht verloren.
4. **Hell und freundlich:** Pastellfarben, große Schreibfelder, Knöpfe mindestens 48 px, wenig Text. Hell ist Standard, Nachtmodus ist umschaltbar. Schriften: Grandstander (Überschriften, Zahlen) und Andika (Fließtext, für Leseanfänger gemacht).
5. **Für alle Kinder:** Motive neutral halten (Schnecken, Tiere), keine Klischees wie „Autos für Jungen“. Typische „Mädchen-“ und „Jungensachen“ gibt es bewusst beide (z. B. Schleife und Cowboyhut, Rosa und Dunkelblau). Hausfarben: Rot, Orange, Gelb, Grün, Himmelblau, Dunkelblau, Lila, Rosa; **Name und Farbe passen zusammen:** Rosa und Lila nur bei Mädchennamen, Jungen- und neutrale Namen (Flitzi, Momo, Kiki, Toni) bekommen die anderen Farben (Entscheidung der Lehrkraft, 09.11., `docs/schneckenparade.md`).
   **Eine Runde zählt nur mit echter Mitarbeit:** Sie startet mit der ersten erkannten Zahl (Gekritzel startet nichts), und die Schnecke gibt es erst ab 2 richtigen Aufgaben. Die Lernzeit zählt auch ohne Schnecke.
6. **Datenschutz und Sicherheit:** Alles bleibt auf dem Gerät. Keine Konten, kein Tracking, kein Server, keine Werbung, keine Anfragen an fremde Server (auch keine Schriften oder Bibliotheken von CDNs). Die Zahlenerkennung läuft im Browser. Details und Checkliste: `docs/datenschutz-und-sicherheit.md`.
7. **Belohnung fair trennen:** Durchhalten (eine fertige Runde) bringt die Hauptbelohnung, Richtigrechnen bringt Extras. Jede Spielwelt hat ihre eigene Sammlung (Schnecken, später Amulette am Leuchttisch, Numis Freunde); gekoppelt sind die Spiele nur über die gemeinsame Lernzeit.

## Technik

- Reines HTML, CSS und JavaScript (ES-Module), **kein Build-Schritt**, damit GitHub Pages die Dateien direkt ausliefern kann.
- Ziel-Geräte: iPad (Safari) und Android-Tablets (Chrome), Hoch- und Querformat.
- Speicher: `localStorage` mit dem Präfix `lernspiele:` und einer Versionsnummer im gespeicherten Objekt, immer über `gemeinsam/speicher.js` (prüft und bereinigt beim Lesen). Alle Zugriffe in `try/catch`. Weil alle Spiele unter derselben Adresse laufen, teilen sie sich den Speicher; so gibt es einen gemeinsamen Schneckengarten.
- **Installierbar und offline** (`manifest.webmanifest`, `sw.js`, `gemeinsam/app.js`): Als App startet es im Vollbild und geht ohne Internet. Der Service Worker lädt immer zuerst frisch aus dem Netz und nimmt nur offline den gespeicherten Stand. **Bei jeder Änderung an ausgelieferten Dateien `VERSION` in `sw.js` erhöhen; neue Dateien in `DATEIEN` eintragen** (`tests/app-browser.js` prüft die Liste).

### Struktur

```
index.html              Startseite mit allen Spielen (startseite.css), Bereich „Für Erwachsene“: Installieren, Vollbild, Diagnose
manifest.webmanifest    App-Beschreibung (Name, Symbole, Vollbild)
sw.js                   Service Worker (offline, Updates)
gemeinsam/
  theme.css             Farb-Tokens (hell/dunkel), Schriften, Knöpfe
  thema.js              Tag/Nacht (klassisches Skript im <head>, damit nichts flackert)
  app.js                Service Worker anmelden, Installieren, Vollbild, Diagnose (auf jeder Seite)
  icons/                App-Symbole (SVG-Vorlagen, PNGs per werkzeuge/icons.js)
  schriften/            Andika und Grandstander als woff2, mit OFL-Lizenz
  ziffern.js            Zahlenerkennung (Modell laden, Striche → Zahl)
  ziffern-modell.json   Gewichte, siehe werkzeuge/ziffern-modell/
  schreibfeld.js        Schreibfeld mit robuster Stift-/Finger-Eingabe
  speicher.js           localStorage mit Präfix, Version, try/catch, Bereinigen, Zurücksetzen
  probe.js              Probe-Modus für Erwachsene: eigener Speicher lernspiele:probe:…, bleibt im Tab an
  einstellungen.js      Einstellungen für Erwachsene (Deutsche Schreibschrift, Lernzeit pro Tag)
  lernzeit.js           Gemeinsame Lernzeit pro Tag für alle Spiele (zählt nur echte Übungszeit)
  runde.js              5-Minuten-Runde, Pause bei Inaktivität, meldet Übungszeit an lernzeit.js
  parade-logik.js       Schneckenparade: Regeln, Zustand, Prüfen der Gartendaten (ohne DOM)
  parade-bilder.js      Schnecken, Hüte, Käfer, Deko als SVG
  parade.js, parade.css Paradestreifen, Blatt-Plätze, Rückblick
garten/                 Schneckengarten mit Reitern: Garten (Tiere, Begleiter wählen, Hutschachtel) und Sammelalbum (Sticker in Bildern)
zehnerweg/              Spiel 1: Zehnerübergang nach Arbeitsblatt
  index.html, zehnerweg.css, zehnerweg.js (Seite)
  aufgaben.js           Aufgaben, Tipps, Bewertung (ohne DOM, direkt testbar)
leuchttisch/            Spiel 2 (Entwurf): Edelsteine zählen und zerlegen, Amulette sammeln; später Burg
  index.html, leuchttisch.css, leuchttisch.js (Seite)
  aufgaben.js           Aufgaben, Streuen, Amulett-Regeln (ohne DOM, direkt testbar)
  steine.js             Edelsteine und Amulett als SVG (Amulett: Rahmen in Materialfarbe, ein großer Stein, füllt sich in 10 Schritten)
burgen/                 Spiel 3 (Probe, Kachel nur im Probe-Modus): Burg aus Acryl-Bausteinen zählen, 4 Stufen, Runde und Lernzeit, Belohnung „Meine Burg“
  index.html, burgen.css, burgen.js (Seite; Layout und Tisch aus leuchttisch/leuchttisch.css)
  burg-logik.js         Stufen, Generator (schmal: Turm·Mitte·Turm; breit: mit Mauern), Fragen, Anordnung, Antworten, Statistik (ohne DOM, direkt testbar)
  burg.js               Bauteile als SVG (Formen wie im Prototyp), Lichtschein, Zählplaketten und Ringe, „Licht aus“, Funkeln
  meine-burg-logik.js   Meine Burg: eine Burg pro Stufe (Material der Stufe), 10 Bauteile, 15 Schmuckstücke (3 besondere nur auf schweren Stufen), Aussuchen, Truhe, Runde, ganzer Speicher `lernspiele:burgen` (ohne DOM)
  meine-burg-bild.js    Gezeichnete Burg (Stil wie Amulette/Schnecken) Bauteil für Bauteil, fertig mit Abendhimmel und Licht; Schmuck als SVG
  meine-burg.js, .css   Aussuchen (nächste Burg, Schmuck) Schritt für Schritt, Fenster im Spiel, Burg- und Schmuckbilder
meine-burg/             Belohnungsseite der Burgen: Aussuchen (falls offen), angefangene Burgen je Stufe, Schatztruhe (an-/ablegen), fertige Burgen, Album (12 Burgen, 15 Schmuck)
numi/                   Spiel 4 (Probe, Kachel nur im Probe-Modus): Numi, Plus und Minus bis 20 in 9 Stufen, Sterne und „Numis Freunde“
  index.html, numi.css  Seite (fester Kopf: Zurück, Tag/Nacht, „?“), Aussehen mit Tokens aus theme.css
  app.js                Oberfläche mit React (ES-Modul, React global aus vendor/), Runde und Lernzeit aus gemeinsam/
  logik.js              Aufgaben, Stufen, Tipps, Lernstand, Freunde, Speicher-Prüfung, Sterne (ohne DOM, direkt testbar)
  vendor/               React 18.3.1 (lokal, MIT-Lizenz)
schatzkammer/           Amulette ansehen: angefangenes Amulett, fertige Amulette, Album aller Modelle (Form × Material)
docs/                   Beschreibungen, Regeln, Fotos der Arbeitsblätter
  leuchttisch.md        Leuchttisch: Regeln, Abgleich mit den Prototypen, offene Fragen
  burgen.md             Burgen: Regeln, Statistik, offene Fragen (Schwierigkeit, Belohnung)
  branches.md           Welcher Branch wofür, was gelöscht werden darf, Löschvermerke
  uebergaben/           Gelieferte Aufträge zu den Leuchttisch-Prototypen (nicht verändern)
prototypen/             Die Prototypen aus der Ideenphase (nicht verändern, nur als Vorlage)
werkzeuge/              Trainingsskript für das Ziffern-Modell, icons.js (App-Symbole erzeugen)
tests/                  logik.mjs, parade-logik.mjs (Node); browser.js, parade-browser.js, ziffern-browser.js, app-browser.js, layout-browser.js, leuchttisch-browser.js, burgen-browser.js, meine-burg-browser.js, numi-browser.js (Playwright, Server auf Port 8123)
```

## Stand

- **Schritt 1 erledigt:** Der Zehnerweg ist aus dem Prototyp in `zehnerweg/` und `gemeinsam/` aufgeteilt, mit Startseite. Verhalten wie im Prototyp (noch mit Sternen). Speicher: `lernspiele:zehnerweg` (Sterne, Spiegeln, Rechenart) und `lernspiele:einstellungen` (Tag/Nacht); alte Prototyp-Werte werden einmalig übernommen.
- **Schritt 2 (Branch `schneckenparade`):** Die Schneckenparade ersetzt die Sterne: 5-Minuten-Runde, Salatblätter, neue Schnecken, Rückblick, Garten-Seite mit Begleiter-Wahl und Album. Entscheidungen siehe `docs/schneckenparade.md`.
- **Belohnungsmodell (Branch `belohnung-neu`):** eine fertige 5-Minuten-Runde = eine Schnecke, 5 Salatblätter = eine Kopfbedeckung in der Hutschachtel (14 Arten, frei aufsetzen), Wachsen einmal pro Tag, Deko alle 5 Übungstage, gemeinsame Lernzeit pro Tag (Standard 20 Min). Tempo-Simulation in `docs/schneckenparade.md`.
- **Leuchttisch (Entwurf, Branch `leuchttisch-mit-belohnung`):** Edelsteine zählen und zerlegen (Stufen 2–6, bis 7, bis 10, bis 20), Antwort tippen oder schreiben, Amulette als eigene Sammlung, Licht ruhig/bewegt. Angeschlossen an Runde und Lernzeit (`gemeinsam/runde.js` mit eigenem Speicher, keine Schnecke); Steine nur während einer Runde. Amulette werden automatisch gefüllt; Material nach Stufe (Bronze, Silber, Gold, Kristall), Form wechselt; Schatzkammer mit Album. Offen: Hauptbelohnung für eine fertige Runde, Steine umsetzen. Regeln: `docs/leuchttisch.md`. Vorlagen: `prototypen/burgen.html`, `prototypen/leuchttisch.html` (mit Numi-Thema und Google Fonts, nicht verändern).
- **Burgen (Probe, Branch `burgen-probe`, baut auf `leuchttisch-effekte` auf):** eigene Kachel, vorerst nur im Probe-Modus sichtbar. Burg mit den Formen aus dem Prototyp in klarem Acryl-Look auf dem Leuchttisch (Milchglas, Lichtschein, subtiles Funkeln). Vier Stufen: Klein (6–10, Turm · Mitte · Turm), Groß (10–20, breit mit gleichen Türmen und Mauern), Ungleich (8–15, Türme verschieden), Versteckt (8–18, breit, auf der rechten Hälfte geht nach 1 s das Licht aus). In Klein und Groß ab und zu andere Fragen (ein Turm, eine Farbe). Abwechslung: kein Muster aus den letzten Burgen, keine „Raketen“. Vier Antworten, „Zeig mir's“; Statistik je Stufe (`lernspiele:burgen`) statt Belohnung, noch ohne Runde und Lernzeit. Regeln: `docs/burgen.md`.
- **Zehnerweg bis 100 und Deutsche Schreibschrift (05.12., Branch `claude/loving-lamport-0gk82c`):** Im „?“ des Zehnerwegs schalten Erwachsene „Große Zahlen bis 100“ frei, dann wählt das Kind oben neben Plus/Minus/Gemischt „bis 20 / bis 100 / beides“ (über den nächsten Zehner, z. B. 55 + 7, Ergebnisse bis 99; Erkennung liest dann 10–99). Schalter „Deutsche Schreibschrift“ auf der Startseite statt „7 mit Querstrich“ (Paket aus 1, 6, 7 und 9: 1 mit Anstrich, 6 mit großer Schlaufe, 7 mit Querstrich, 9 mit Bogen unten, auch eingerollt). Infofeld im Zehnerweg mit × und Tippen daneben. Fantasie-Hüte (8, in derselben Hutschachtel): kommt das fünfte Salatblatt aus einer Aufgabe bis 100; Album-Teil „Fantasie-Hüte“ erscheint mit dem ersten Fund. Regeln: `docs/zehnerweg.md`.
- **Numi einbauen (Branch `numi-einbauen`, Teil 1 gebaut 05.12.):** Numi liegt ganz in `numi/` (React lokal, kein Build, `app.js` als ES-Modul), eigener Speicher `lernspiele:numi` ohne Übernahme des alten Standes, gemeinsame Runde und Lernzeit statt Minuten-Uhr (Runde startet mit der ersten Antwort), Sterne nur während einer Runde, „Numis Freunde" (Sammlung), Konfetti und Lob nach jeder fertigen Runde, Antwort tippen, kein Vorlesen. Kachel nur im Probe-Modus. Nach der Lernzeit nur Übung (kein Lernstand, keine Freunde, keine Sterne). Tablet-Test gut (05.12.). Offen: Teil 2 (Schreiben, Einstellung im „?“), danach Kachel für Kinder. Regeln: `docs/numi.md`.
- **Numi mit Farbverlauf (Branch `numi-farbverlauf`, 05.12., enthält `numi-einbauen` und `main`):** Numis Himmel (Pfirsich → Rosa → Himmelblau, nachts Abendhimmel) als eigene Welt, Kopfzeile und Knöpfe wie überall; im Bericht „Andere Stufe“ statt Numi-Gesicht; Untertitel der Startseite „Rechnen bis 100“, sobald große Zahlen freigeschaltet sind.
- **Burgen-Belohnung „Meine Burg“ (05.12., Branch `burgen-meine-burg`, vorher `ccr-5c6798b3-l87ub8`):** Burgen an Runde und Lernzeit angeschlossen (Uhr, erste Antwort startet), automatisch weiter nach der richtigen Antwort. Gezeichnete Burg im Amulett-Stil, die während der Runde **Bauteil für Bauteil** wächst (2 richtige Burgen pro Bauteil, einstellbar 1/2/3; 10 Bauteile). **Jede Stufe hat ihre eigene Burg** im Material der Stufe (Sandstein, Backstein, Marmor, Kristall; Stein auf dem Stufen-Knopf), beim ersten Besuch einer Stufe sucht das Kind die Form aus (Märchenschloss, Ritterburg, Wasserburg). Fertig: Abendhimmel, Licht, Funkeln, nächste aussuchen. Eine fertige Runde mit mindestens 2 richtigen = ein Schmuckstück zum Aussuchen (Fahne, Tier, Fantasie) für die gemeinsame Schatztruhe; **besondere Stücke** (Kronenfahne, Einhorn, Leuchtpilze) nur mit 2 richtigen auf „Ungleich“ oder „Versteckt“. Seite `meine-burg/` (Kachel nur im Probe-Modus) mit allen Burgen im Bau, Truhe und Album (12 Burgen + 15 Schmuck). Statistik im „?“. Regeln: `docs/burgen.md`.
- **Danach:** Rundenbelohnung am Leuchttisch, Extras für die Burgen, später Profile für mehrere Kinder, Numi als eigene Welt.
- `prototypen/zehnerweg.html` ist ein funktionierender Prototyp in einer Datei (Modell eingebettet). `prototypen/zehnerweg.quelle.html` ist dieselbe Datei mit dem Platzhalter `__MODEL__` statt der Gewichte; die Gewichte liegen in `werkzeuge/ziffern-modell/model.json`.
- `prototypen/schneckenparade.html` ist eine Probe der Belohnung. Die Aufgaben werden dort per Knopf simuliert.
- Genaue Regeln: `docs/zehnerweg.md`, `docs/schneckenparade.md`. Ideen und offene Fragen: `docs/ideen-und-offene-fragen.md`.

## Was wir aus dem Prototyp gelernt haben

- **Schreibfelder groß machen.** Die ersten Felder waren für Kinderhände zu klein. Der Rechenweg soll den Bildschirm füllen; im Querformat stehen Aufgabe, Knöpfe und Sterne in einer Seitenleiste.
- **Erkannte Zahl nicht über die Schrift legen.** Der Hinweis „erkannt: 7“ steht unter dem Feld, zusammen mit dem Knopf × zum Löschen.
- **Eingabe robust machen.** Schreiben hing manchmal, bis die Seite neu geladen wurde. Ursachen: Nach einmaliger Stiftbenutzung wurden Finger dauerhaft ignoriert; Handballen oder ein zweiter Finger störten; Loslassen außerhalb des Feldes. Lösung im Prototyp: genau ein Zeiger pro Feld, Handflächen-Sperre nur 1,5 s nach einem Stift-Ereignis, `lostpointercapture` und `pointerup` am Fenster als Sicherheitsnetz, `touch-action: none` auf der Spielfläche, Kontextmenü und Zoom-Gesten aus. **Auf einem echten Tablet noch nicht bestätigt.**
- **Automatisch prüfen**, sobald alle Felder erkannt sind. Der Knopf „Prüfen“ bleibt zusätzlich.
- **Zweistellige Zahlen** gelingen am besten, wenn die Ziffern nebeneinander stehen und sich nicht berühren.
- **Deutsche 9 (Bogen unten) wurde oft als 3 oder 8 gelesen** (8 bei eingerolltem Bogen wie ein g). Formprüfung: Schlaufe oben und rechts ein durchgehender Stamm → 9; 8 und 3 knicken rechts in der Mitte ein (`obenUmlauf`, `rechtsEinknick` in `gemeinsam/ziffern.js`).
- **Seitenleiste im Querformat** passt bei Tablet-Höhen unter etwa 800 px nicht immer; die App prüft das und nimmt dann das Layout oben/unten (`tests/layout-browser.js` prüft 50 Größen).
- **Deutsche 1 wurde oft als 7 gelesen.** Das Modell kennt nur die amerikanische 1. Lösung: Regel „7 nur mit Querstrich“ wie in der Grundschule (abschaltbar), dazu eine Formprüfung (`gemeinsam/ziffern.js`, `gemeinsam/einstellungen.js`, Test `tests/ziffern-browser.js`).

## Was nicht ins Git darf

- **Fotos der Arbeitsblätter** (`docs/arbeitsblaetter/`) und andere Fotos/Scans aus dem Unterricht. Sie sind per `.gitignore` ausgeschlossen und liegen nur lokal. Für die Umsetzung reicht die Beschreibung in `docs/`.
- **Keine persönlichen Daten:** keine Namen von Kindern, Lehrkräften oder Schule, keine E-Mail-Adressen, keine Fotos von Personen, keine Kinderschrift-Proben. Testdaten und Beispiele immer erfunden.
- Vor jedem Commit kurz `git status` prüfen; Bilddateien nur, wenn sie selbst erstellt sind (z. B. SVG-Grafiken der Spiele).

## Sicherheit und Datenschutz (bei jeder Änderung mitdenken)

Die Nutzer sind Kinder. Bei jeder neuen Funktion kurz prüfen und in der Antwort erwähnen, was sie für Datenschutz und Sicherheit bedeutet. Feste Regeln:

- Jede HTML-Seite bekommt die Meta-Tags für CSP, Referrer und Robots (Vorlage: `zehnerweg/index.html`). Kein Inline-JavaScript, keine Inline-Styles im HTML.
- Gespeicherte Daten und Eingaben nie per `innerHTML` einfügen, sondern mit `textContent`.
- Gespeicherte Daten nur über `gemeinsam/speicher.js` lesen (Typprüfung gegen ein Standard-Objekt).
- Keine fremden Server: keine CDNs, keine Analyse, keine Online-Stimmen beim Vorlesen.
- Handschrift nie speichern oder übertragen.
- Playwright-Tests prüfen bei jeder Seite: keine Anfragen an fremde Server, keine CSP-Verstöße.
- Vor jedem Commit die Checkliste in `docs/datenschutz-und-sicherheit.md`.

## Arbeitsweise

- In kleinen Schritten bauen, die man sofort auf dem Tablet ausprobieren kann. Nach jedem Schritt kurz sagen, was getestet werden soll.
- Texte für Kinder: Deutsch, Du-Form, kurze Sätze, freundlich, keine Ironie.
- Vor Änderungen an Regeln erst die passende Datei in `docs/` anpassen, dann den Code.
- Die Prototypen nicht verändern; Teile daraus in `gemeinsam/` und die Spielordner übernehmen.
- Mit Playwright (Chromium) im Hoch- und Querformat Tablet-Größen prüfen, z. B. iPad 820×1180 und Android 800×1280.
- **Branches in `docs/branches.md` eintragen** (Zweck, Stand); beim Löschen dort einen Vermerk machen. Gemergte Branches dürfen weg.
- **Branch-Namen sprechend und eindeutig** (z. B. `leuchttisch-mit-belohnung`), damit die Lehrkraft in GitHub Pages den richtigen Branch auswählen kann. In der Antwort immer nennen, welcher Branch was enthält und welcher deployt werden soll.
