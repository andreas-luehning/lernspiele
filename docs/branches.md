# Branches

Übersicht, wofür welcher Branch da ist, damit niemand später in alten Branches nachschauen muss.
**Gelöscht werden darf ein Branch, wenn sein Inhalt in `main` ist.** Beim Löschen einen Eintrag unter „Gelöscht“ machen.
Pages läuft normalerweise auf `main`; zum Ausprobieren kurz auf einen Arbeits-Branch umstellen und vor dem Merge zurück.

Stand: 05.12.2026. „Inhalt in `main`“: geprüft, dass der Branch keine Datei enthält, die `main` fehlt, bzw. dass sein Pull Request gemergt ist.
Die Pull Requests wurden „gesquasht“ gemergt; deshalb zeigt GitHub bei alten Branches „Commits voraus“, obwohl der Inhalt in `main` ist.

## Aktiv

| Branch | Wofür |
|---|---|
| `main` | Stand für alle, Pages |
| `claude/loving-lamport-0gk82c` | Zehnerweg bis 100 (bis 20 / bis 100 / beides), Fantasie-Hüte, Schalter „Deutsche Schreibschrift“ (1, 6, 7, 9) (05.12.). Pull Request nach `main` offen; nach dem Merge löschen. |
| `burgen-meine-burg` | Burgen-Belohnung „Meine Burg“: Runde und Lernzeit, automatisch weiter, gezeichnete Burg Bauteil für Bauteil, eine Burg pro Stufe, Schmuck aussuchen (mit besonderen Stücken auf schweren Stufen), Schatztruhe, Seite `meine-burg/` (05.12., von `main`). Zum Ausprobieren in Pages wählen, dann per Pull Request nach `main`. |
| `ccr-5c6798b3-l87ub8` | Alter Name von `burgen-meine-burg` (technischer Name einer Claude-Sitzung), Stand ohne „eine Burg pro Stufe“. Darf gelöscht werden, sobald Pages auf `burgen-meine-burg` steht. |

## Kann gelöscht werden (Inhalt in `main`)

| Branch | Was es war | Wohin |
|---|---|---|
| `ccr-29524a97-75n5t5` | Zehnerweg aus dem Prototyp aufgeteilt, Startseite (06.11.) | PR #1 |
| `fix-eins-sieben` | Zahlenerkennung: deutsche 1 nicht mehr als 7 (06.11.) | in `main` (geprüft 05.12.) |
| `schneckenparade` | Schneckenparade, Garten-Seite mit Reitern (07.11.) | in `main` (geprüft 05.12.) |
| `mockup-sammelalbum` | Entwurf Sammelalbum in Bildern (07.11.) | in `main` (geprüft 05.12.) |
| `belohnung-neu` | Belohnungsmodell: Schnecke pro Runde, Hutschachtel, Lernzeit (08.11.) | in `main` (geprüft 05.12.) |
| `zehnerweg-weiter-knopf` | Runder Weiter-Knopf am Ende der Schneckenstraße (08.11.) | in `main` (geprüft 05.12.) |
| `ccr-845aebde-hjh0o5` | Leuchttisch mit Leiste links/rechts (08.11.), gleicher Stand wie `leuchttisch-mit-belohnung` | in `main` (geprüft 05.12.) |
| `leuchttisch-mit-belohnung` | Leuchttisch, Schatzkammer, Schneckenparade, Offline-App (08.11.) | PR #2 |
| `ehrliche-runde` | Runde nur mit echter Mitarbeit (09.11.) | in `main` (geprüft 05.12.) |
| `entwurf-hausfarben-rosa-lila` | Hausfarben: Rosa und Lila zurück (09.11.) | in `main` (geprüft 05.12.) |
| `fix-start-garten` | Startgarten sofort speichern (09.11.) | in `main` (geprüft 05.12.) |
| `ehrliche-runde-mit-weiter-knopf` | Ehrliche Runde, Weiter-Knopf, Schnecke geht mit, Hausfarben (15.11.) | PR #3 |
| `leuchttisch-effekte` | Leuchttisch realistischer: Steine, Lichtflecken, Milchglas (27.11.) | in `main` (geprüft 05.12.) |
| `burgen-probe` | Burgen (Probe), dazu der Backlog-Nachtrag vom 29.11. | PR #4, Nachtrag PR #6 |
| `burgen-frontend-amulette` | Amulett-Größe, Infofeld ×, Burgen mit Leiste/Licht/Schreiben, neue Bögen (05.12.) | PR #5 |
| `ccr-19136fb2-snrply` | Technischer Branch einer Claude-Sitzung (Backlog-Nachtrag, diese Datei) | PR #6, #7 |
| `claude/loving-lamport-0gk82c` | Zehnerweg bis 100, Deutsche Schreibschrift, Fantasie-Hüte (05.12.) | PR #8 |

## Nicht in `main`

| Branch | Was es ist | Entscheidung |
|---|---|---|
| `numi-einbauen` | Numi als eigene Welt in `numi/` (Regeln in `docs/numi.md`). Teil 1 gebaut (05.12.): Umzug, Tippen, Runde und Lernzeit, Speicher `lernspiele:numi`, Kachel nur im Probe-Modus. | Überholt durch `numi-farbverlauf` (enthält alles hiervon); darf nach dessen Merge weg. |
| `numi-farbverlauf` | Baut auf `numi-einbauen` auf, dazu `main` (Zehnerweg bis 100): Numis Farbverlauf als eigene Welt (hell und Nacht), Knopf „Andere Stufe“ statt Numi-Symbol im Bericht, Untertitel der Startseite passt sich an, nach der Lernzeit nur Übung (05.12.). | Tablet-Test gut (05.12.), per Pull Request nach `main`. Danach darf er weg. Teil 2 (Schreiben) auf eigenem Branch `numi-schreiben`. |
| `zehner-und-einer-entwurf` | Entwurf „Zehner und Einer“ (17.11.): Aufgabe 7 vom Arbeitsblatt, Rechnen bis 100 ohne Zehnerübergang mit Ergänzungsaufgaben (64 − ▢ = 24); eigener Ordner `zehnerundeiner/`, `docs/zehnerundeiner.md`, Test. Nur über die eigene Adresse erreichbar. | Laut Lehrkraft vermutlich ein fehlgeschlagener Versuch (05.12.). Darf gelöscht werden; die Idee steht hier. |

## Gelöscht

| Datum | Branch | Grund |
|---|---|---|
| | | |
