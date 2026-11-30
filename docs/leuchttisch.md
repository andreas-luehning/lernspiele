# Leuchttisch-Spiele: Unterlagen und Abgleich

Stand: 08.11.2026, ergänzt 27.11.2026 (realistischer Leuchttisch). **Noch nichts gebaut.** Diese Datei sammelt die Unterlagen, gleicht sie mit den Grundsätzen in `CLAUDE.md` ab und hält die neue Richtung fest.

## Unterlagen

| Datei | Inhalt |
|---|---|
| `prototypen/burgen.html` | Burgen-Testversion: Turm · Mitte · Turm aus Acryl-Bausteinen, 8–13 Teile, 4 Antworten, „Zeig mir's“ |
| `prototypen/leuchttisch.html` | Wurftisch auf dem Leuchttisch: Teile werden gestreut, 3 Stufen (Zählen 2–6, Zerlegen bis 7, bis 10), Schieber „Zwei Farben“ |
| `docs/uebergaben/burgen-auftrag.md` | Ursprünglicher Auftrag zur Burgen-Datei (aus dem Numi-Umfeld) |
| `docs/uebergaben/leuchttisch-uebergabe.md` | Übergabe zum Wurftisch: Entscheidungen, Parkliste, offene Fragen |

Die Prototypen und Übergaben bleiben unverändert, so wie sie geliefert wurden. Sie sind die Vorlage. Die beiden Spiele entsprechen den Ideen „Burgen“ und „Gegenstände“ in `ideen-und-offene-fragen.md`.

## Neue Richtung (Stand 08.11.2026)

### Was feststeht

- **Das Numi-Thema fällt weg.** Keine Numi-Figuren, keine Namen wie Numi, Blubbi, Wuschel; kein Bezug zur Numi-App und ihrem Speicher.
- **Ein Spiel „Leuchttisch“** (Ordner `leuchttisch/`) mit mehreren Varianten statt zwei getrennter Spiele. Reihenfolge: **erst Steine zählen und zerlegen, dann die Burg**, später weitere (z. B. Zahlenmauer).
- **Edelsteine statt Kringel, Blasen, Fussel.** Sechs Sorten, jede mit eigener Farbe **und** eigener Form. Es gibt kein Vorbild aus dem Unterricht; wir zeichnen sie selbst.
- **Amulette sind die Belohnung des Leuchttischs, ein eigenes System.** Die Schnecken bleiben beim Zehnerweg.
- **Steine pro Amulett: einstellbar** im „?“-Feld für Erwachsene: 10, 15, 20 oder 30, **Standard 20** (anfangs 5, dann 10; auch das war zu schnell: 10 Steine sind in einer 5-Minuten-Runde oft ein bis zwei Amulette, Rückmeldung 29.11.). Jede richtige Aufgabe bringt einen Stein. Gespeichert als `fassungen` im Leuchttisch-Speicher. **Angefangene und fertige Amulette bleiben gültig:** Ändert sich die Zahl, behält das angefangene Amulett seine Steine (hat es schon mehr als die neue Zahl, ist es mit dem nächsten Stein fertig); fertige Amulette behalten ihre Steine, auch die frühere Größe von 5 oder 10. Der große Stein im Amulett füllt sich in so vielen Schritten, wie eingestellt sind.
- **Antwort: tippen oder schreiben, die Eltern stellen es ein** (im Bereich für Erwachsene). Schreiben nutzt dieselbe Zahlenerkennung wie der Zehnerweg.
- **Medienzeit:** Eine Runde dauert 5 Minuten. Zusammen etwa **20 Minuten am Tag für alle Spiele**.
- **Vorbild Amulett** ist nur die Stimmung (ein magisches Amulett, das Steine sammelt). Keine Figuren, Namen oder Bilder aus Filmen und Serien. Motiv neutral halten (Schatz, Zauber, Forschen), nicht als „Prinzessinnen-Thema“ (Grundsatz 5).

### Edelsteine

| Stein | Farbe | Schliff |
|---|---|---|
| Rubin | Rot | rund (Brillant) |
| Saphir | Blau | spitzes Oval (Navette) |
| Smaragd | Grün | Rechteck mit abgeschrägten Ecken (Smaragdschliff) |
| Amethyst | Lila | Sechseck |
| Citrin | Orange | Kissen (Quadrat mit runden Ecken) |
| Topas | Gelb | Dreieck |

Gezeichnet mit Facetten (Licht von links oben), Tafel, Funkeln und einem farbigen Lichtschein auf dem Tisch. Die erste Fassung (durchscheinendes Acryl, Rubin als Tropfen) wirkte nicht edel genug.

### Realistischer Leuchttisch (Stand 27.11.2026)

Ziel: Steine und Tisch sollen wie echt wirken, **ohne das Zählen zu stören**. Die Steine bewegen sich nicht; nur das Licht darf leben (wie bisher). Alles nur mit SVG und CSS, keine Bilddateien.

- **Plastische Steine** (im Entwurf wirkten sie noch flach und blass): kräftige Farbe statt weißlich verwaschen, zum Rand hin dunkler (wie bei echten Edelsteinen), deutlichere helle und dunkle Facetten, in der Mitte durchscheinend in einem hellen Ton der Steinfarbe (Licht kommt von unten), ein weiches Glanzlicht links oben und ein kleiner harter Lichtpunkt, eine feine helle Innenkante für die Dicke. Die dunkle Randlinie bleibt, damit jeder Stein klar abgegrenzt ist.
- **Gleich groß, gleiche Grundform:** Größe, Umriss und Drehung (höchstens ±25°) bleiben wie bisher. Kleine Unterschiede im Glanz sind erlaubt, unterschiedliche Größen nicht.
- **Farbiges Licht unter jedem Stein:** ein weicher Lichtfleck in der Steinfarbe, stark verwischt, ohne Kante, leicht nach rechts unten versetzt (Licht von links oben). Er liegt **unter allen Steinen** (nie über einem Nachbarn) und bleibt im Abstand zum nächsten Stein (Abstand mindestens 1,05 Steingrößen). Er darf nie wie ein zusätzlicher Stein aussehen: keine Randlinie, kein Glanz, deutlich blasser als der Stein. Im Code ein eigenes Element (`lichtfleck`), kein `.stein`, damit Zählen und Tests die Steine nicht doppelt zählen.
- **Milchglas-Platte:** feine Körnung (SVG-Rauschen `feTurbulence`, sehr schwach, ohne Bewegung) und ein sanfter Lichtverlauf: in der Mitte etwas heller, zu den Rändern etwas dunkler, dazu ein schwacher schräger Schimmer und eine helle Glaskante. Die Körnung liegt über dem bewegten Licht, aber unter den Steinen.
- Tag und Nacht: Der Tisch hat in beiden dieselben Farben (wie bisher).
- „Bewegung reduzieren“: Nichts davon bewegt sich; die bestehenden Regeln für Funkeln und bewegtes Licht bleiben.
- Kein Wurf: Die Steine liegen sofort da (Entscheidung 27.11.).

**Vorgabe für die Burg** (umgesetzt als eigene Kachel, siehe `docs/burgen.md`): Die Burg-Bausteine liegen auf derselben Platte (Rahmen, Milchglas, Aufleuchten bei richtiger Antwort, bewegtes Licht). Sie bekommen denselben Lichtschein von unten in ihrer Farbe und ab und zu ein **sehr subtiles** Funkeln, das nicht wie das Aufleuchten bei einer richtigen Antwort wirkt und nicht gleichzeitig damit kommt. Die Form der Bauteile aus `prototypen/burgen.html` bleibt unverändert, auch die Umrisse (Ausnahme: Zylinder mit flachem Deckel, siehe `docs/burgen.md`).

### Regeln für den ersten Entwurf (Steine zählen und zerlegen)

| Wann | Was passiert |
|---|---|
| Stufe 1: Zählen | 2–6 Steine einer Sorte liegen verstreut. „Wie viele Steine sind es?“ |
| Stufe 2 bis 4: Zerlegen | Zwei lockere Gruppen (links/rechts), 5–7, 7–10 bzw. 11–20 Steine (bis 20: höchstens 10 pro Gruppe, oft mit Zehnerübergang wie 8 + 5; die Steine sind etwas kleiner). „Wie viele sind es zusammen?“ Standard: zwei Sorten; die Eltern können auf eine Sorte umstellen. |
| Richtig | Der Tisch leuchtet einmal auf, alle Steine funkeln nacheinander. Ein Stein der Aufgabe wandert in die nächste freie Fassung des Amuletts. Kurz stehen lassen, dann kommen von selbst neue Steine. |
| Amulett voll | Es kommt in die Schatzkammer, ein neues leeres Amulett mit einem **anderen Modell** erscheint (bevorzugt eines, das noch fehlt). Die Steine werden weiter automatisch eingesetzt (Entscheidung 08.11.: kein eigenes Einsetzen, später evtl. Steine umsetzen). |
| Falsch | Sanftes Wackeln, ein Tipp, beliebig oft probieren. Beim Zerlegen erscheint „a + b = ?“. Nichts geht verloren. |
| „Zeig mir's“ | Zählen: Die Steine werden nacheinander nummeriert. Zerlegen: Beide Gruppen werden umrandet, mit ihrer Anzahl, dann „a + b = ?“. Das Ergebnis wird nie verraten. |
| Licht | Standard „Ruhig“: Licht scheint gleichmäßig durch die Steine. Erwachsene können „Bewegt“ einschalten: weiche Lichtflecken wandern sehr langsam unter dem Tisch, etwa alle 2–3 Sekunden funkelt ein Stein. Bei „Zeig mir's“ und nach der richtigen Antwort steht das Licht still. Bei „Bewegung reduzieren“ am Gerät keine Bewegung. |
| Runde und Lernzeit | Dieselbe 5-Minuten-Runde und gemeinsame Lernzeit wie beim Zehnerweg (`gemeinsam/runde.js`, eigener Speicher in `lernspiele:leuchttisch`, keine Schnecke). Die erste Antwort startet die Uhr; eine Minute ohne Antippen oder Schreiben ist Pause. Ist die Zeit um, darf die angefangene Aufgabe fertig werden. Steine gibt es nur während einer Runde. Ist die Lernzeit für heute um: freies Üben mit Lob, ohne Steine. Am Ende: „Geschafft! 5 Minuten geübt. N Steine für dein Amulett.“ |
| Leiste im Querformat | Einstellung für Erwachsene: rechts (Standard, Rechtshänder) oder links (Linkshänder). Im Hochformat stehen Antworten unter dem Tisch. Der Code ist mit den Burgen geteilt (`gemeinsam/erwachsene.js`). |
| Infofeld („?“) | Schließt mit dem **×** im Feld, mit dem „?“, durch Tippen außerhalb des Feldes und sobald das Kind zu schreiben beginnt. Gilt ebenso bei den Burgen. |
| Lernzeit für heute um | Freies Üben: Das Amulett wird blass und grau (passiv), darunter steht „Morgen sammelst du weiter!“, damit man sieht, dass keine Steine dazukommen (Rückmeldung 15.11.). |
| Angefangenes Amulett | Bleibt gespeichert, auch über Nacht (wie die Salatblätter). |

Gespeichert unter `lernspiele:leuchttisch`: `{ version: 1, stufe, eingabe: "tippen" | "schreiben", zweiSorten, licht: "ruhig" | "bewegt", fassung: [Steine], amulette: [[Steine], …] }`. Beim Lesen werden nur bekannte Steine übernommen.

### Amulett-Modelle und Schatzkammer

- **Modell = Form × Material:** Formen rund, Sechseck, Sonne, Blüte, Schild, Kissen. Das **Material zeigt die Stufe**: Zählen = Bronze, Zerlegen bis 7 = Silber, bis 10 = Gold, bis 20 = Kristall (24 Modelle). Ton wurde verworfen (sah nach Lebkuchen aus); frühere Ton-Amulette werden als Bronze übernommen. Erweiterbar für neue Stufen oder Varianten (z. B. Perlmutt, Roségold, Obsidian; Platin nicht, sieht aus wie Silber).
- **Aussehen (Entscheidung 08.11., Variante B):** gezeichnet wie die Schnecken: schmaler Rahmen in einer flachen Materialfarbe, dicke Kontur, **ein großer Stein**. Jede richtige Antwort füllt ihn ein Stück von unten mit Farbe; nach 10 ist er voll und funkelt (Kristall: zwei Funkelsterne). Jedes Amulett hat eine Steinsorte (nicht dieselbe wie beim letzten). Frühere Fassungen (Metallverläufe, Perlen, Krallen, fünf bunte Steine) wirkten zu erwachsen bzw. wie Smarties und wurden klein krümelig.
- Das angefangene Amulett nimmt das Material der Stufe, auf der gerade geübt wird (wechselt die Stufe, wechselt das Material mit). Fertig ist es mit dem Material der Stufe, auf der der letzte Stein kam. Die Form wechselt bei jedem neuen Amulett, bevorzugt eine, die in diesem Material noch fehlt.
- **Schatzkammer** (`schatzkammer/`, eigene Kachel auf der Startseite, weil sie später vielleicht auch anderen Spielen dient): zeigt das angefangene Amulett, alle fertigen Amulette (neueste zuerst) und ein Album mit allen Modellen; noch nicht gefundene sind als graue Umrisse zu sehen.
- Gespeichert: `modell: { form, material }` für das angefangene Amulett, `amulette: [{ steine, form, material }]`. Ältere Amulette (nur eine Liste von Steinen) werden als rundes Gold-Amulett übernommen.

Noch nicht im Entwurf: Hauptbelohnung für eine fertige Runde (vorerst nur die Meldung „Geschafft!“), Steine umsetzen, Burg, Schatzburg.

### Ideen zum Weiterdenken (noch nicht entschieden)

**Edelsteine:** 6 Sorten, jede mit eigener Form und Farbe, damit man sie auch ohne Farbsehen unterscheidet (siehe Tabelle oben).

**Varianten im Spiel Leuchttisch:**

| Variante | Was das Kind tut | Kompetenz |
|---|---|---|
| Steine zählen | Gestreute Steine zählen (2–10) | Menge erfassen |
| Steine zerlegen | Zwei Sorten, zwei lockere Gruppen: „Wie viele zusammen?“ | Teil-Teil-Ganzes |
| Burg | Bausteine der Burg zählen (Turm · Mitte · Turm) | Strukturiert zählen, Verdoppeln |
| Zahlenmauer | Unten zwei Steinhaufen, oben die Summe; später fehlt ein Teil | Addieren, Ergänzen |
| Kette | Steine an einer Kette in Fünfergruppen | Bündeln, Zehnerübergang |
| Spiegel | Ein halbes Amulett, die andere Hälfte ist gespiegelt | Verdoppeln |

**Amulette sammeln (Vorschlag, angelehnt an die Schneckenparade):**
- Ein Amulett hat zum Beispiel 3 leere Fassungen. Jede richtige Aufgabe bringt einen Stein in eine Fassung.
- Ist das Amulett voll, kommt es in die Schatzkiste. Wie es aussieht, hängt von den Steinen ab.
- Bei einem Fehler geht nichts verloren. Der Stein kommt einfach bei der nächsten richtigen Aufgabe.
- Ab und zu ein seltenes Amulett (z. B. mit Regenbogenstein).
- Die Burg könnte zur **Schatzburg** werden, in der die Amulette ausgestellt sind.

**Wo die Antwort steht:** Auf dem Tablet mit Stift schreibt das Kind die Zahl in ein Feld direkt auf dem Leuchttisch, ohne Stift tippt es auf die Zahlenknöpfe. Ob das automatisch erkannt wird oder die Eltern es einstellen, ist offen.

## Was gut zu den Lernspielen passt

- Fehler kosten nichts, die Hilfe zeigt den Weg und verrät nie das Ergebnis, Sterne gehen nie verloren. Das stimmt mit Grundsatz 3 überein.
- Reines HTML/CSS/JS ohne Build, ohne Abhängigkeiten.
- Der Acryl-Look (SVG-Filter `#glow`) und die Generatoren (`makeCastle`, `renderCastle`, `addPoints`) sind erprobt und können übernommen werden.
- „Kein Blitzblick“ (Übergabe, Entscheidung 7) widerspricht der alten Idee in `ideen-und-offene-fragen.md` („Burg blitzt kurz auf“). Die Entscheidung aus der Übergabe gilt; die Idee wird entsprechend angepasst.

## Unverträglichkeiten (vor dem Bauen klären)

| Thema | Unterlagen | Lernspiele (`CLAUDE.md`) | Vorschlag |
|---|---|---|---|
| Ort | Eigenes Repo bzw. eigene App, getrennt | Ein Repo, jedes Spiel ein Ordner (`burgen/`, `gegenstaende/`) | In dieses Repo als eigene Ordner |
| Schriften | Baloo 2 und Nunito von Google Fonts | Grandstander und Andika, lokal; keine fremden Server | Lokale Schriften aus `gemeinsam/schriften/` |
| Farben/Stil | Eigene Farbwerte, `zh-`-Klassen | Farb-Tokens in `gemeinsam/theme.css`, Hell/Nacht | Leuchttisch-Farben behalten, Rahmen und Knöpfe aus `theme.css` |
| Speicher | `numi-burgen-stars`, `numi-wurf-test-stars` | `lernspiele:…` über `gemeinsam/speicher.js` | `lernspiele:burgen`, `lernspiele:gegenstaende`; kein Numi-Wert übernehmen |
| Sicherheit | Inline-Skript und -Styles, `innerHTML` | CSP, kein Inline-JS/-CSS, `textContent` | In Dateien aufteilen wie beim Zehnerweg |
| Antworten | 4 Zahlenknöpfe | Zahlenerkennung (Schreibfeld) war geplant | Offen, siehe Fragen |
| Runde | Freies Üben, endlos | 5-Minuten-Runde, eine pro Tag | Offen, siehe Fragen |
| Belohnung | +1 Stern pro Aufgabe | Schneckenparade für alle Spiele | Offen: Amulette, siehe Fragen |
| Service Worker | Eigener pro Modul | Später einer für die ganze Seite | Einer für alle Spiele, später |

## Offene Fragen an die Lehrkraft

1. **Medienzeit:** Geklärt mit dem Belohnungsmodell (`belohnung-neu`): gemeinsame Lernzeit pro Tag für alle Spiele (Standard 20 Minuten, `gemeinsam/lernzeit.js`), Runden zu 5 Minuten. Offen: Der Leuchttisch ist noch nicht an Runde und Lernzeit angeschlossen; bringt eine fertige Leuchttisch-Runde dann ein Amulett (wie beim Zehnerweg eine Schnecke)?
2. **Amulett:** Passen 5 Fassungen nach dem Ausprobieren?
3. **Aussehen:** Gefallen die Steine und das Amulett im Entwurf?
