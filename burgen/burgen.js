// Burgen (Probe-Version): Stufen, Burg zeigen, Frage, Antwort tippen oder schreiben, „Zeig mir's“, automatisch weiter.
// Runde und Lernzeit wie am Leuchttisch; Belohnung „Meine Burg“: richtige Burgen bauen Bauteil für Bauteil eine gezeichnete Burg,
// eine fertige Runde bringt ein Schmuckstück zum Aussuchen.
// Statistik je Stufe für Erwachsene im „?“. Regeln: docs/burgen.md.
import { lesen, schreiben } from '../gemeinsam/speicher.js';
import { platte } from '../leuchttisch/steine.js';
import { alleNeuZeichnen } from '../gemeinsam/schreibfeld.js';
import { infoFeld, seiteUndLicht } from '../gemeinsam/erwachsene.js';
import { eingabeEinrichten } from '../gemeinsam/eingabe.js';
import { Runde, uhrText, PROBE } from '../gemeinsam/runde.js';
import { STUFEN, neueBurg, anordnen, antworten, frageWaehlen, geloestZaehlen } from './burg-logik.js';
import { burgSvg, zaehlPlakette, zaehlRing, funkelStern, lichtAus } from './burg.js';
import { SPEICHER, zustandPruefen, SCHRITTE_WAHL, MIN_RICHTIG, geloestInRunde, rundeBeendenBurg, richtigeBurg, schritteSetzen, nochTeile,
  baustelleSicher, burgDaten, aktuelleStufe, offeneWahl } from './meine-burg-logik.js';
import { burgBild, wahlDialog, teileText } from './meine-burg.js';

const $ = id => document.getElementById(id);
const tisch = $('tisch');
tisch.append(platte());                         // Milchglas-Körnung wie beim Edelstein-Tisch

let zustand = zustandPruefen(lesen('burgen', SPEICHER));
const speichern = () => schreiben('burgen', zustand);
const stufe = () => STUFEN[zustand.stufe];
const stat = () => zustand.stat[stufe().id];

let verlauf = [];                                // letzte Burgen, damit sich Muster nicht wiederholen
let burg = null, lage = null, frage = null, bild = null, dunkelBild = null;
const eingabe = eingabeEinrichten({
  zustand, speichern, optionen: $('optionen'), box: $('schreiben'),
  onZahl: wert => { aktiv(); pruefen(wert, null); },
  onStart: () => info.schliessen(),
  hinweis: (t, art) => zeigeHinweis(t, art), gesperrt: () => geloest,
});
const feld = () => eingabe.feld();
let nr = 0, geloest = false, zeigt = false, fehler = false, hilfe = false, dunkel = false, versucht = false;
const LICHT_AUS_NACH = 1200;                       // so lange sieht man erst die ganze Burg (Stufe „Versteckt“)
const WEITER_NACH = 2800;                          // nach der richtigen Antwort so lange stehen lassen, dann kommt die nächste Burg

/** „grüne“ → „grünen“ (nach „die“), „orange“ bleibt fast gleich */
const mitArtikel = wort => wort === 'orange' ? 'orangen' : wort + 'n';

/* ---------- Neue Burg ---------- */
function neu() {
  if (zeigt) return;
  nr++; geloest = false; fehler = false; hilfe = false; dunkel = false; versucht = false;
  burg = neueBurg(zustand.stufe, Math.random, verlauf); verlauf.push(burg); if (verlauf.length > 10) verlauf.shift();
  lage = anordnen(burg);
  frage = burg.versteckt ? { art: 'versteckt', antwort: burg.total } : frageWaehlen(burg);
  tisch.classList.remove('jubel');
  zeichnen();
  frageZeigen();
  if (rundenNachricht) { zeigeHinweis(rundenNachricht, 'good'); rundenNachricht = ''; }
  else zeigeHinweis(startText());
  if (burg.versteckt) {                            // erst die ganze Burg, dann geht rechts das Licht aus
    const meine = nr;
    setTimeout(() => { if (meine !== nr || geloest) return; dunkel = true; dunkelBild = lichtAus(lage, burg.verstecktAb); bild.append(dunkelBild); frageZeigen(); if (!zeigt) zeigeHinweis(startText()); }, LICHT_AUS_NACH);
  }
  eingabe.neueAufgabe();
  $('optionen').replaceChildren(...antworten(frage.antwort).map(z => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'opt'; b.textContent = String(z); b.dataset.wert = String(z);
    b.addEventListener('click', () => { aktiv(); pruefen(z, b); });
    return b;
  }));
}
function zeichnen() {
  tisch.querySelector('.burg-svg')?.remove();
  bild = burgSvg(lage);
  dunkelBild = null;
  if (dunkel && !geloest) { dunkelBild = lichtAus(lage, burg.verstecktAb, { sofort: true }); bild.append(dunkelBild); }
  tisch.append(bild);
}
function frageZeigen() {
  const f = $('frage');
  f.dataset.art = frage.art; f.dataset.farbe = frage.farbe || '';
  const texte = {
    alle: 'Wie viele Bausteine hat die Burg?',
    turm: 'Wie viele Bausteine hat ein Turm?',
    farbe: `Wie viele ${frage.wort} Bausteine?`,
    versteckt: dunkel ? 'Hier ist das Licht aus. Wie viele Bausteine hat die ganze Burg?' : 'Schau dir die Burg gut an …',
  };
  f.textContent = texte[frage.art];
  if (frage.art === 'farbe') {                     // Farbfleck, weil die Kinder noch nicht sicher lesen
    const fl = document.createElement('span'); fl.className = 'farbfleck'; fl.style.background = frage.farbe; fl.setAttribute('aria-hidden', 'true');
    f.append(fl);
  }
}
function startText() {
  if (!runde.laeuft && !runde.heuteMoeglich) return LERNZEIT_UM;
  if (frage.art === 'turm') return 'Schau nur auf einen Turm. Das Dach zählt mit.';
  if (frage.art === 'farbe') return `Zähl nur die ${mitArtikel(frage.wort)} Bausteine.`;
  if (frage.art === 'versteckt') return dunkel ? 'Im Dunkeln steht dasselbe wie links.' : 'Gleich geht auf einer Seite das Licht aus.';
  if (stufe().id === 'ungleich') return 'Die Türme sind verschieden. Zähl jeden Teil.';
  if (burg.form !== 'TMT') return 'Gleiche Türme, gleiche Mauern. Zähl geschickt!';
  return 'Zähl alle Bausteine. Jedes Teil zählt als 1.';
}

/* ---------- Prüfen ---------- */
function pruefen(wert, knopf) {
  if (geloest || zeigt || !burg) return;
  versucht = true;
  if (wert === frage.antwort) {
    geloest = true; knopf?.classList.add('richtig'); feld()?.el.classList.add('ok');
    geloestZaehlen(stat(), { fehler, hilfe });
    let bau = null;
    if (runde.laeuft) { geloestInRunde(zustand); bau = richtigeBurg(zustand); }   // Bauteile nur während einer Runde
    speichern(); statistikZeigen();
    if (bau?.teil) gebaut(bau); else if (bau) burgZeigen();   // sonst nur ein Punkt mehr
    if (frage.art === 'turm') zeigeHinweis(`Stimmt! Ein Turm hat ${wert} Bausteine.`, 'good');
    else if (frage.art === 'farbe') zeigeHinweis(`Stimmt! Es sind ${wert} ${frage.wort} Bausteine.`, 'good');
    else zeigeRechnung(true, `Stimmt! Zusammen ${burg.total}.`, 'good');
    if (dunkelBild) { const d = dunkelBild; d.classList.remove('sofort'); d.classList.add('an'); setTimeout(() => d.remove(), 750); dunkelBild = null; }   // Licht wieder an
    tisch.classList.remove('jubel'); void tisch.offsetWidth; tisch.classList.add('jubel');
    const meine = nr;                                // automatisch weiter (Entscheidung 05.12.), „Neue Burg“ überspringt
    setTimeout(() => { if (meine !== nr) return; runde.aufgabeFertig(); neu(); }, WEITER_NACH);
  } else {
    fehler = true; stat().fehlversuche++; speichern(); statistikZeigen();
    if (knopf) { knopf.classList.remove('falsch'); void knopf.offsetWidth; knopf.classList.add('falsch'); setTimeout(() => knopf.classList.remove('falsch'), 700); }
    const f = feld();
    if (f && !knopf) {                               // geschriebene Antwort: Feld wackelt und leert sich wieder
      f.el.classList.remove('no'); void f.el.offsetWidth; f.el.classList.add('no');
      const meine = nr;
      setTimeout(() => { if (meine === nr && !geloest) { f.loeschen(); f.el.classList.remove('no'); } }, 1600);
    }
    const tipp = 'Tipp: „Zeig mir\'s“ hilft dir.';
    if (frage.art === 'turm') zeigeHinweis('Schau nur auf einen Turm. Zähl von unten nach oben. ' + tipp, 'bad');
    else if (frage.art === 'farbe') zeigeHinweis(`Zähl nur die ${mitArtikel(frage.wort)} Bausteine. Die roten Dächer zählen nicht. ` + tipp, 'bad');
    else if (frage.art === 'versteckt') zeigeRechnung(false, 'Im Dunkeln steht dasselbe wie links. ' + tipp, 'bad');
    else zeigeRechnung(false, 'Zerlege die Burg in Teile. ' + tipp, 'bad');
  }
}

/* ---------- „Zeig mir's“: den Weg zeigen, nie das Ergebnis ---------- */
function zeigMirs() {
  if (zeigt || geloest || !burg || (burg.versteckt && !dunkel)) return;   // „Versteckt“: erst wenn das Licht aus ist
  zeigt = true; hilfe = true; knoepfeSperren(true); tisch.classList.add('ruhe');
  zeichnen();                                         // frisches Bild, alte Zahlen weg
  const meine = nr, SCHRITT = 400, PAUSE = 420;
  let zeit = 250;
  const spaeter = (f, t) => setTimeout(() => { if (meine === nr) f(); }, t);
  if (frage.art === 'turm' || frage.art === 'farbe') {
    // Nur Ringe, keine Zahlen: das Kind zählt selbst mit
    zeigeHinweis('Zeig mit dem Finger auf jeden Baustein und zähl mit.');
    const teile = frage.art === 'turm' ? lage.teile.filter(t => t.bereich === 0) : lage.teile.filter(t => t.farbe === frage.farbe);
    for (const t of teile) { spaeter(() => bild.append(zaehlRing(t)), zeit); zeit += SCHRITT + 150; }
    spaeter(() => { zeigeHinweis(zustand.eingabe === 'schreiben' ? 'Wie viele waren es? Schreib die Zahl.' : 'Wie viele waren es? Tipp die Zahl.'); zeigt = false; knoepfeSperren(false); }, zeit + 150);
    return;
  }
  zeigeHinweis('Zähl mit: 1, 2, 3 …');
  const sichtbar = dunkel ? burg.verstecktAb : burg.spalten.length;       // im Dunkeln wird nicht gezählt
  const bereiche = burg.spalten.map((_, i) => i).filter(i => i < sichtbar);
  for (const bereich of bereiche) {
    lage.teile.filter(t => t.bereich === bereich).forEach((t, i) => { spaeter(() => bild.append(zaehlPlakette(t, i + 1)), zeit); zeit += SCHRITT; });
    zeit += PAUSE;                                     // kurze Atempause zwischen den Teilen
  }
  const text = dunkel ? 'Im Dunkeln steht dasselbe wie links. Rechne zusammen!'
    : stufe().id === 'ungleich' ? 'Die Türme sind verschieden. Rechne alle drei zusammen!'
    : burg.form === 'TMT' ? 'Zwei gleiche Türme und die Mitte. Rechne zusammen!'
    : 'Gleiche Türme, gleiche Mauern. Rechne geschickt zusammen!';
  spaeter(() => { zeigeRechnung(false, text, ''); zeigt = false; knoepfeSperren(false); }, zeit + 150);
}
function knoepfeSperren(an) {
  if (!an) tisch.classList.remove('ruhe');
  $('b-hilfe').disabled = $('b-neu').disabled = an;
  document.querySelectorAll('#stufen button').forEach(b => { b.disabled = an; });
}

/* ---------- Hinweis, Rechnung, Statistik ---------- */
function zeigeHinweis(text, art = '') {
  const h = $('hinweis'); h.className = 'hinweis' + (art ? ' ' + art : '');
  const p = document.createElement('p'); p.textContent = text;
  h.replaceChildren(p);
}
function chip(text, farbe, klasse = '') {
  const c = document.createElement('span'); c.className = 'chip ' + klasse; c.textContent = text;
  if (farbe) c.style.background = farbe;
  return c;
}
function zeichen(t) { const s = document.createElement('span'); s.className = 'plus'; s.textContent = t; return s; }
/** Alle Spalten von links nach rechts = ?  (das Ergebnis erst nach der richtigen Antwort; im Dunkeln steht ?) */
function zeigeRechnung(mitErgebnis, text, art) {
  zeigeHinweis(text, art);
  const r = document.createElement('div'); r.className = 'rechnung';
  burg.spalten.forEach((sp, i) => {
    if (i) r.append(zeichen('+'));
    r.append(dunkel && !mitErgebnis && i >= burg.verstecktAb ? chip('?', null, 'frage-chip') : chip(String(burg.parts[i]), sp.farbe));
  });
  r.append(zeichen('='), mitErgebnis ? chip(String(burg.total), null, 'ergebnis') : chip('?', null, 'frage-chip'));
  $('hinweis').append(r);
}
function statistikZeigen() {
  const s = stat();
  $('s-geloest').textContent = String(s.geloest);
  $('s-gleich').textContent = String(s.gleichRichtig);
  $('s-hilfe').textContent = String(s.mitHilfe);
  $('s-fehler').textContent = String(s.fehlversuche);
  $('statistik').setAttribute('aria-label', `Statistik für die Stufe ${stufe().name}`);
}

/* ---------- Funkeln: ab und zu, sehr subtil, nie bei „Zeig mir's“, nach der richtigen Antwort oder im Dunkeln ---------- */
const wenigBewegung = window.matchMedia?.('(prefers-reduced-motion: reduce)');
function funkeln() {
  if (bild && !zeigt && !geloest && !document.hidden && !wenigBewegung?.matches) {
    const sichtbar = lage.teile.filter(t => !(dunkelBild && t.bereich >= burg.verstecktAb));
    const t = sichtbar[Math.floor(Math.random() * sichtbar.length)];
    const stern = funkelStern(t);
    if (dunkelBild) bild.insertBefore(stern, dunkelBild); else bild.append(stern);
    setTimeout(() => stern.remove(), 1400);
  }
  setTimeout(funkeln, 4000 + Math.random() * 4000);
}
setTimeout(funkeln, 3000);

/* ---------- Stufen und Knöpfe ---------- */
function stufenZeigen() {
  document.querySelectorAll('#stufen button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.stufe === zustand.stufe)));
}
document.querySelectorAll('#stufen button').forEach(b => b.addEventListener('click', () => {
  const i = +b.dataset.stufe; if (zeigt || !STUFEN[i] || i === zustand.stufe) return;
  zustand.stufe = i; const { neu: ersterBesuch } = baustelleSicher(zustand, i); speichern(); verlauf = [];
  stufenZeigen(); statistikZeigen(); burgZeigen(); neu();       // jede Stufe hat ihre eigene Burg (docs/burgen.md)
  if (ersterBesuch) aussuchen();                                  // erste Burg auf dieser Stufe: Form aussuchen
}));
// „Zeig mir's“ startet keine Runde (das tut nur eine Antwort), setzt aber eine laufende Runde nach einer Pause fort
$('b-hilfe').addEventListener('click', () => { if (runde.laeuft) aktiv(); zeigMirs(); });
$('b-neu').addEventListener('click', () => { if (zustand.runde?.zeitUm) runde.beenden(); neu(); });
document.querySelectorAll('#schritte button').forEach(b => b.addEventListener('click', () => {
  const n = +b.dataset.schritte; if (!SCHRITTE_WAHL.includes(n)) return;
  schritteSetzen(zustand, n); speichern(); schritteZeigen(); burgZeigen();   // angefangene und fertige Burgen bleiben gültig
}));
function schritteZeigen() { document.querySelectorAll('#schritte button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.schritte === zustand.schritteProTeil))); }

/* ---------- Meine Burg: klein unten (wächst mit), Knopf oben, Aussuchen ---------- */
const burgUrl = '../meine-burg/' + (PROBE ? '?probe' : '');   // Probe-Modus bleibt erhalten
$('kiste').href = $('burg-platz').href = burgUrl;
function burgZeigen(neuNr = -1) {
  const platz = $('burg-platz');
  const fertig = !runde.laeuft && !runde.heuteMoeglich;       // Lernzeit für heute um: es kommen keine Bauteile dazu
  platz.classList.toggle('heute-fertig', fertig);
  const text = document.createElement('span'); text.className = 'a-text';
  const b = zustand.baustellen[aktuelleStufe(zustand)];
  text.textContent = fertig ? 'Morgen baust du weiter!' : `${teileText(nochTeile(zustand))}, dann ist deine Burg fertig.`;
  const rechts = document.createElement('span'); rechts.className = 'mb-text';
  rechts.append(text);
  if (!fertig && zustand.schritteProTeil > 1) {             // Punkte: so viele richtige Burgen fehlen noch bis zum nächsten Bauteil
    const punkte = document.createElement('span'); punkte.className = 'mb-punkte'; punkte.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < zustand.schritteProTeil; i++) { const p = document.createElement('i'); if (i < b.fortschritt) p.className = 'voll'; punkte.append(p); }
    rechts.append(punkte);
  }
  platz.replaceChildren(burgBild(burgDaten(zustand, aktuelleStufe(zustand)), { neu: neuNr }), rechts);
  $('kistezahl').textContent = String(zustand.burgenFertig.length);
}
/** Ein Bauteil kam dazu: es fliegt in die kleine Burg; ist die Burg fertig, gibt es das Fenster mit der fertigen Burg. */
function gebaut(bau) {
  if (bau.fertig) {
    burgZeigen();
    const k = $('kiste'); k.classList.remove('pop'); void k.offsetWidth; k.classList.add('pop');
    aussuchen({ fertigeBurg: bau.burg });
  } else burgZeigen(bau.nr);
}
/** Fenster zum Aussuchen (nächste Burg, Schmuck), nie zwei übereinander. */
function aussuchen({ titel = '', nachher = '', fertigeBurg = null } = {}) {
  if (document.querySelector('dialog.mb-dialog')) return;
  if (!fertigeBurg && !offeneWahl(zustand).includes(aktuelleStufe(zustand)) && !zustand.schmuckOffen) return;
  wahlDialog(zustand, { speichern, titel, nachher, burgUrl, fertigeBurg, sid: aktuelleStufe(zustand), onAenderung: () => burgZeigen() });
}

/* ---------- Runde und Lernzeit (wie am Leuchttisch, eigener Rundenstand im Burgen-Speicher) ---------- */
const LERNZEIT_UM = 'Deine Lernzeit für heute ist um. Du kannst frei weiter üben.';
let rundenNachricht = '';
function aktiv() { if (runde.aktivitaet() === 'weiter') zeigeHinweis('Weiter geht’s!'); }
const runde = new Runde({
  speicher: { laden: () => zustand, speichern: () => speichern(), beenden: z => rundeBeendenBurg(z) },
  onTick: (rest, dauer, pause) => {
    $('uhrzeit').textContent = uhrText(rest);
    $('sand').style.width = (rest / dauer * 100) + '%';
    $('uhr').classList.toggle('um', rest <= 0);
    $('uhr').classList.toggle('pause', !!pause);
  },
  onPause: () => zeigeHinweis('Pause. Tipp weiter, dann läuft die Uhr wieder.'),
  onZeitUm: () => {
    // Eine angefangene Burg darf fertig werden; nach einer richtigen Antwort endet die Runde mit dem Weiter
    if (burg && versucht && !geloest) zeigeHinweis('Die Zeit ist um! Mach diese Burg noch fertig.');
    else if (!geloest) runde.beenden();
  },
  onEnde: erg => {
    burgZeigen();
    const lernzeit = erg.lernzeitUm ? ' ' + LERNZEIT_UM : '';
    if (erg.schmuck) {
      rundenNachricht = 'Geschafft! 5 Minuten geübt.' + lernzeit;
      aussuchen({ titel: 'Runde geschafft!', nachher: erg.lernzeitUm ? LERNZEIT_UM : 'Willst du noch eine Runde? Zähl einfach weiter.' });
    } else rundenNachricht = `Gut gemacht! Für ein Schmuckstück brauchst du ${MIN_RICHTIG} richtige Burgen. Das schaffst du beim nächsten Mal!` + lernzeit;
    if (burg && !geloest) { zeigeHinweis(rundenNachricht, 'good'); rundenNachricht = ''; }   // sonst zeigt ihn die nächste Burg
  },
});

/* ---------- Einstellungen für Erwachsene (gemeinsamer Code mit dem Leuchttisch) ---------- */
const info = infoFeld({ knopf: $('b-info'), feld: $('grown') });
seiteUndLicht({ zustand, speichern, app: $('app'), tisch });
new ResizeObserver(() => feld()?.groesseAnpassen()).observe(tisch);
new MutationObserver(alleNeuZeichnen).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

stufenZeigen();
schritteZeigen();
statistikZeigen();
runde.tick();
burgZeigen();
neu();
eingabe.zeigen();
// Offenes Aussuchen (erster Besuch: welche Burg? oder nach der Runde die Seite verlassen)
aussuchen({ titel: zustand.schmuckOffen ? 'Du darfst dir etwas aussuchen!' : '' });
