# Backlog

Eine einzige Liste, sortiert nach Priorität. Von oben nach unten abarbeiten.
**Opus** = größere oder knifflige Aufgabe (Regeln, neue Spielmechanik, Zahlenerkennung, Entwurf). **Sonnet** = klar umrissen, kleine Änderung oder Text.
Quellen und Details: `ideen-und-offene-fragen.md`, `leuchttisch.md`, `schneckenparade.md`.
Aktueller Sprint (16.–21.11.): `sprint.md`.
Regel aus `CLAUDE.md`: Vor Änderungen an Regeln erst die passende Datei in `docs/` anpassen, dann den Code.

## Reihenfolge (Plan vom 29.11.2026)

1. ~~**Amulett-Hürde:** Steine pro Amulett einstellbar (1c).~~ Erledigt (PR #5, 05.12.).
2. **Frontend der Burgen fertig:** Leiste links/rechts, Licht ruhig/bewegt, Infofeld mit × schließen, Tippen oder Schreiben (1b): erledigt (PR #5, 05.12.). Offen bleibt die deutsche Schreibweise der Ziffern (Schalter „Deutsche Schreibschrift“ unter 1).
3. ~~**Belohnung für die Burgen** (1b, mit Tempo-Rechnung, einstellbar).~~ Gebaut 05.12.: „Meine Burg“ (siehe 1b), zweite Fassung mit gezeichneter Burg und Schmuck; auf dem Tablet testen.
3b. ~~**Meine Burg: eine Burg pro Stufe**~~ Gebaut 05.12. (Branch `burgen-meine-burg`): eigene angefangene Burg je Stufe, Stein auf den Stufen-Knöpfen, besondere Stücke nur auf „Ungleich“ und „Versteckt“; auf dem Tablet testen.
4. **Burgen in die Kindersicht:** Kachel nicht mehr nur im Probe-Modus, sondern für alle sichtbar (letzter Schritt, wenn 1–3 auf dem Tablet getestet sind).
5. Danach: Elternbereich schützen (1c), **Profile für mehrere Kinder** (1c).

Klein und klar umrissen (geeignet zum Abgeben, z. B. an Codex; dann `AGENTS.md` mit Verweis auf `CLAUDE.md` anlegen): Leiste links/rechts, Licht ruhig/bewegt, Infofeld mit ×, Amulett-Hürde. Nie zwei Werkzeuge gleichzeitig auf demselben Branch; jede Aufgabe auf einem eigenen Branch von `main`, per Pull Request zurück.

## 1. Kleine Fehler (Rückmeldungen vom Tablet-Test, 11.11.2026)

- [x] Ziffer 9: Deutsche 9 (Bogen unten) zuverlässig erkennen, nicht nur die amerikanische. (erledigt 05.12.: Formprüfung „rechts eingeknickt“, auch eingerollter Bogen; auf dem Tablet noch testen) — **Opus**
- [x] Schalter „Deutsche Schreibschrift“ statt „7 mit Querstrich“: stellt 7 mit Querstrich, deutsche 1, 6 und 9 gemeinsam um. (erledigt 05.12., gilt auch für Leuchttisch und Burgen) — **Opus**
- [ ] Zweimal Bommelmütze im Probe-Modus: prüfen, ob Fehler oder Zufall (doppelte Kopfbedeckungen sind erlaubt). — **Sonnet**
- [x] Wachstumsstufen: Babyschnecke, Entdeckerschnecke, Abenteuerschnecke (erledigt 14.11.). — **Sonnet**
- [x] Straße im Zehnerweg: Fahrbahnmarkierung gleichmäßig, Pfeilspitzen mit Abstand (erledigt 14.11.). — **Sonnet**
- [ ] Zehnerweg auf dem Smartphone: eigene Ansicht mit einem großen Feld nach dem anderen. — **Opus**

## 1b. Burgen (Rückmeldung vom Ausprobieren, 29.11.2026)

Regeln und Stand: `burgen.md`. Die Burgen sollen alles können, was der Edelstein-Leuchttisch schon kann.

- [x] Antwort **tippen oder schreiben**, die Erwachsenen stellen es ein (Schreibfeld und Zahlenerkennung wie am Leuchttisch). Gleich mit **deutscher Schreibweise der Ziffern** (1 mit Anstrich, 7 mit Querstrich, 9 mit Bogen), siehe Punkt „Deutsche Schreibschrift“ unter 1. (Tippen/Schreiben erledigt 29.11.; die deutsche Schreibweise der Ziffern kommt mit dem Schalter „Deutsche Schreibschrift“ unter 1, noch offen) — **Opus**
- [x] **Leiste im Querformat links oder rechts** einstellbar (Rechts- und Linkshänder), wie am Leuchttisch. (erledigt 29.11.) — **Sonnet**
- [x] **Licht unter dem Tisch: Ruhig / Bewegt** wie am Leuchttisch; bei „Licht aus“ auf der dunklen Seite kein bewegtes Licht. (erledigt 29.11.) — **Sonnet**
- [x] **Infofeld für Erwachsene (das „?“) leichter schließen:** bisher nur über das „?“. Zusätzlich ein ×-Knopf im Feld und Schließen durch Tippen daneben. Am Edelstein-Leuchttisch prüfen und gleich mitmachen. (erledigt 29.11., Leuchttisch und Burgen: ×-Knopf, Tippen daneben) — **Sonnet**
- [ ] **Torbögen begrenzen, falls es beim Ausprobieren stört:** Bisher gibt es kein Limit (Tor, Fenster und Hochkant-Bögen zusammen: im Schnitt 1–2 pro Burg, selten 7 bis 10; Messung 30.11.). Ein echtes Set hat nur wenige Torbögen; Vorschlag höchstens 4–5 pro Burg, sonst Burg neu würfeln oder Würfel/Quader statt Bogen. Erst nach Rückmeldung vom Ausprobieren. — **Sonnet**
- [x] **Belohnungssystem für die Burgen**, eigene Sammlung wie die Amulette (Grundsatz 7), ersetzt die vorläufige Statistik; dabei Runde und Lernzeit anschließen. (erledigt 05.12.: „Meine Burg“, zweite Fassung: gezeichnete Burg wächst Bauteil für Bauteil mit richtigen Burgen (1/2/3 pro Bauteil einstellbar), fertig mit Licht, nächste Burg aussuchen; Schmuck (Fahnen, Tiere, Fantasie) für jede fertige Runde, Schatztruhe, Album, Seite `meine-burg/`, Statistik im „?“, automatisch weiter; Regeln und Tempo-Rechnung in `burgen.md`. Noch offen: Tablet-Test, weitere Schmuck-Sätze) Ideen in `burgen.md` (z. B. Schatzburg, die wächst). **Von Anfang an mit Tempo-Rechnung planen** (wie viele Aufgaben schafft ein Kind pro Runde, wie oft gibt es etwas Neues; Vorbild: Tempo-Simulation in `schneckenparade.md`) und das **Tempo für Erwachsene einstellbar** machen, damit es nicht zu schnell geht (Erfahrung mit den Amuletten, 29.11.). — **Opus**

## 1d. Numi (Notizen vom 05.12.2026, Details in `numi.md`, „Für später notiert“)

- [x] **Kugeln über Numis Verlauf, Variante B:** weiße, halb durchsichtige Kugeln wie auf den anderen Seiten, nachts deutlich blasser. (erledigt 05.12., Branch `numi-schreiben`) — **Sonnet**
- [x] **Numi-Kachel ohne Verlauf** (wieder weiß wie die anderen). Zusammen mit den Kugeln umsetzen. (erledigt 05.12., Branch `numi-schreiben`) — **Sonnet**
- [x] **Numi Teil 2: Schreiben** mit `gemeinsam/eingabe.js` (wie Leuchttisch/Burgen), Einstellung „tippen / schreiben“ für Erwachsene im „?“ (entschieden 05.12.; gebaut 05.12., Branch `numi-schreiben`, Tablet-Test steht aus). — **Opus**
- [x] **Numi für Kinder freischalten** (nach Teil 2), gleichzeitig im Repo `numi` den Hinweis „umgezogen“ nach `main`. (Kachel erledigt 05.12., Branch `numi-schreiben`; der Hinweis im alten Repo `numi` ist noch nicht veröffentlicht, erst nach dem Merge.) — **Sonnet**
- [x] **Numis Freunde als eigene Ansicht** (Ansicht gibt es; der Kopfzeilen-Knopf wurde am 05.12. wieder gestrichen, Zugang über „Meine Freunde“ auf dem Startbild) — **Sonnet**
- [ ] **Startseite nach Welten ordnen** (Spiel-Kachel mit Sammel-Knopf statt eigener Kacheln für Garten und Schatzkammer). Erst entscheiden, am besten zusammen mit der Burgen-Belohnung. — **Opus**

## 1c. Einstellungen und Elternbereich (Rückmeldung 29.11.2026)

- [x] **Amulette füllen sich zu schnell:** Steine pro Amulett für Erwachsene **einstellbar** (z. B. 10, 15, 20, 30; Vorschlag Standard 20). Bisher 10, das sind in einer 5-Minuten-Runde oft ein bis zwei Amulette. Angefangene und fertige Amulette bleiben gültig; erst `leuchttisch.md` anpassen. (erledigt 29.11.: 10, 15, 20, 30; Standard 20) — **Sonnet**
- [ ] **Burgen in die Kindersicht:** Die Kachel „Burgen“ für alle zeigen (nicht mehr nur im Probe-Modus), wenn Frontend und Belohnung fertig und auf dem Tablet getestet sind. `data-nur-probe` entfernen, Tests anpassen. — **Sonnet**
- [ ] **Profile für mehrere Kinder** auf einem Gerät: jedes Kind mit eigenem Namen und eigenen Sammlungen (Schnecken, Amulette, Burgen) und eigener Lernzeit; Auswahl beim Start. Vorher klären: Speicher pro Profil (`lernspiele:<profil>:…`?), was gemeinsam bleibt (Einstellungen), Namen nur auf dem Gerät, keine echten Namen in Tests. Siehe `ideen-und-offene-fragen.md` („Mehrere Kinder pro Tablet?“). — **Opus**
- [ ] **Elternbereich schützen** (Startseite „Für Erwachsene“ und die „?“-Felder in den Spielen), damit Kinder Einstellungen nicht verstellen: z. B. eine PIN, die die Erwachsenen festlegen, oder eine Eltern-Frage (eine Rechenaufgabe, die ein Kind der 2. Klasse noch nicht kann). Nur auf dem Gerät, kein echter Schutz vor Absicht, aber gegen versehentliches Verstellen. Mit Weg zum Zurücksetzen, falls die PIN vergessen wird; PIN nie im Klartext anzeigen. Vorher entscheiden: PIN oder Eltern-Frage, und was genau geschützt wird (Infotexte lesen, Einstellungen ändern oder beides). — **Opus**

## 2. Fahrplan (Lehrkraft, Stand 08.11.2026)

- [x] **Schnecke geht mit (Zehnerweg):** Die erste Begleitschnecke sitzt neben dem Start und kriecht mit jedem richtigen Feld eine Station weiter bis ins Ziel. Abschaltbar, ruhig bei „Bewegung reduzieren“. Erste Fassung 14.11. — **Opus**
- [ ] Variante „Schnecke läuft den Rechenweg ab“ am Ende der Aufgabe (kurz, überspringbar), nur falls „geht mit“ nicht reicht. — **Opus**

- [ ] Aktuelle Fassung testen und als Pull Request nach `main` übernehmen; danach nur noch kleine Fehler. — **Sonnet**
- [ ] Numi als eigene Welt einbauen (Repo `andreas-luehning/numi`). Entschieden, Plan in `numi.md` (Branch `numi-einbauen`): [x] Plan, [ ] Teil 1 Umzug mit Tippen, [ ] Tablet-Test, [ ] Teil 2 Schreiben, [ ] Kachel für Kinder. — **Opus**
- [x] Burgen: erst als eigene Kachel umgesetzt (Probe, Branch `burgen-probe`, 27.–29.11.): vier Stufen, breite Burgen, „Licht aus“, Statistik statt Belohnung. Die eigene Belohnung und die übrigen Punkte stehen unter „1b. Burgen“. — **Opus**
- [x] Zehnerweg, höhere Stufe: Zehnerübergang bis 100, z. B. 55 + 7, 63 − 7. Schalter „bis 20 / bis 100“ im „?“, kein automatisches Freischalten (erledigt 05.12., Regeln in `zehnerweg.md`). — **Opus**
- [x] Zehnerweg bis 100, Belohnung: Hutschachtel um 8 Fantasie-Hüte erweitert (fünftes Blatt aus einer Aufgabe bis 100), Album-Teil „Fantasie-Hüte“; Erwachsene schalten „Große Zahlen bis 100“ im „?“ frei, das Kind wählt oben „bis 20 / bis 100 / beides“. Ohne Zehnerübergang wird nicht gebraucht (Entscheidung 05.12.). — **Opus**
- [ ] Zahlenmauern auf dem Leuchttisch: Mauer auf dem Tisch, Schreibfelder in den Mauersteinen. — **Opus**
- [ ] Hauptbelohnung für eine fertige Runde am Leuchttisch (bisher nur „Geschafft!“). — **Opus**

## 3. Spielideen Leuchttisch

Richtung für alle: **Steine zum Verschieben** (Kind bewegt die Steine mit Finger oder Stift, nicht nur zählen und schreiben). Zuerst die Verschiebe-Grundlage bauen, dann die Spiele darauf.

- [ ] Steine zum Verschieben: Grundlage (Ziehen mit Finger/Stift, Ablegen in Bereiche, robust wie das Schreibfeld). — **Opus**
- [ ] Zehner voll machen: Steine so ergänzen, dass der Zehner voll wird (Zehnerübergang). Eigenes Spiel; Belohnung: jeder volle Zehner ist ein Baustein, eine Burg wächst (Verbindung zu den Burgen). Entwurf im Sprint. — **Opus**
- [ ] Balkenwaage: Steine auf beide Seiten legen, bis die Waage im Gleichgewicht ist. — **Opus**
- [ ] Spiegel-Amulett: Halbes Amulett, die andere Hälfte gespiegelt ergänzen (Verdoppeln). — **Sonnet**
- [ ] Gerecht teilen: Steine gleichmäßig auf zwei Gruppen verteilen. — **Sonnet**
- [ ] Mehr oder weniger: Zwei Haufen vergleichen. — **Sonnet**
- [ ] Steine sortieren: Nach Sorte oder Menge sortieren. — **Sonnet**
- [ ] Muster-Kette: Muster an der Kette fortsetzen (Fünfergruppen, Bündeln). — **Sonnet**

## 4. Belohnungsideen

Grundsatz 7 beachten: Durchhalten bringt die Hauptbelohnung, Richtigrechnen bringt Extras.

- [ ] **Mehr Kopfbedeckungen in Sets** (Natur & Garten, Klassiker, Berufe, Feste, Kurioses; etwa 70 Arten), umsetzen, wenn die bisherigen knapp werden (etwa Mitte Dezember). Liste und Ausschlüsse: `ideen-und-offene-fragen.md`, „Weitere Kopfbedeckungen“. Vorher Regeln und Tempo in `schneckenparade.md`. — **Opus**

- [ ] Freischalten über Durchhalten (Übungstage, fertige Runden), nicht über Fehlerfreiheit; Erwachsene können alles freigeben. — **Opus**
- [x] Belohnung, wenn der Zehnerweg über 20 geht: Fantasie-Kopfbedeckungen (erledigt 05.12., 8 Fantasie-Hüte, siehe `schneckenparade.md`). — **Sonnet**
- [x] Weitere lustige Kopfbedeckungen: Blaulicht, Satellitenantenne, Bauarbeiterhelm (als Fantasie-Hüte für Aufgaben bis 100, 05.12.). — **Sonnet**
- [ ] Halloween-Kostüme, vielleicht nur im Oktober. — **Sonnet**
- [ ] Besondere Schnecken-Arten als Belohnung (Tigerschnecke, Rennschnecke mit Streifen). — **Sonnet**
- [ ] Malblatt für die Schnecken (Bilder nur auf dem Gerät, nicht oder nur bis zum Schließen speichern). — **Opus**
