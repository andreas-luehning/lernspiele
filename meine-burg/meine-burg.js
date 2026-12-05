// Meine Burg (Belohnungsseite der Burgen): Bauwerk aussuchen (falls offen), angefangene Burg, fertige Burgen, Sammelalbum.
// Liest und schreibt den Burgen-Speicher nur über speicher.js (geprüft mit zustandPruefen). Regeln: docs/burgen.md.
import { lesen, schreiben } from '../gemeinsam/speicher.js';
import { PROBE } from '../gemeinsam/probe.js';
import { SPEICHER, zustandPruefen, BAUWERKE, GRUPPEN, gefundeneArten, waehlen, nochBauwerke } from '../burgen/meine-burg-logik.js';
import { burgBild, bauwerkBild, wahlKnoepfe, wahlErgebnis, bauwerkeText } from '../burgen/meine-burg.js';

const $ = id => document.getElementById(id);
const el = (tag, klasse, text) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (text != null) e.textContent = text; return e; };
const z = zustandPruefen(lesen('burgen', SPEICHER));
const speichern = () => schreiben('burgen', z);
window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); }); // nie mit veraltetem Stand
if (PROBE) $('b-spiel').href = '../burgen/?probe';

/* ---------- Aussuchen (nur wenn ein Bauwerk offen ist) ---------- */
function wahlZeigen(ergebnis = null) {
  const box = $('wahl'), inhalt = $('wahl-inhalt');
  box.hidden = !z.offen && !ergebnis;
  if (box.hidden) return;
  const teile = [];
  $('t-wahl').hidden = !!ergebnis;                  // nach dem Aussuchen steht oben, was passiert ist
  if (ergebnis) teile.push(wahlErgebnis(ergebnis, z));
  if (z.offen) {
    if (ergebnis) teile.push(el('h2', null, 'Du darfst noch ein Bauwerk aussuchen!'));
    teile.push(el('p', null, 'Tipp ein Bauwerk an. Es kommt an deine Burg.'));
    teile.push(wahlKnoepfe(z.angebot, i => {
      const erg = waehlen(z, i);
      if (!erg) return wahlZeigen();
      speichern(); allesZeigen(erg);
    }));
  }
  inhalt.replaceChildren(...teile);
}

/* ---------- Angefangene Burg ---------- */
function jetztZeigen() {
  $('jetzt').replaceChildren(burgBild(z.meineBurg));
  $('jetzt-text').textContent = z.meineBurg.length
    ? `${bauwerkeText(nochBauwerke(z))}, dann ist sie fertig.`
    : 'Nach jeder fertigen Runde bei den Burgen suchst du dir ein Bauwerk aus. So wächst deine Burg.';
}

/* ---------- Fertige Burgen, neueste zuerst ---------- */
function fertigZeigen() {
  const n = z.burgenFertig.length;
  $('anzahl').textContent = n === 0 ? 'Deine erste Burg' : n === 1 ? '1 Burg fertig' : `${n} Burgen fertig`;
  const box = $('fertig');
  if (!n) { box.replaceChildren(el('p', 'leer', 'Hier stehen deine fertigen Burgen.')); return; }
  box.replaceChildren(...[...z.burgenFertig].reverse().map((b, i) => {
    const k = el('figure', 'karte burg-karte');
    k.append(burgBild(b, { label: `Burg Nummer ${n - i}` }), el('figcaption', null, `Burg ${n - i}`));
    return k;
  }));
}

/* ---------- Album: alle 12 Bauwerke, gefundene in Farbe, fehlende als „?“ ---------- */
function albumZeigen() {
  const da = gefundeneArten(z);
  $('album-zahl').textContent = `${da.size} von ${BAUWERKE.length} gefunden`;
  $('album-balken').style.width = (da.size / BAUWERKE.length * 100) + '%';
  // Die Farbe im Album: wie das Kind das Bauwerk zuletzt gebaut hat
  const farbe = new Map([...z.burgenFertig.flat(), ...z.meineBurg].map(b => [b.art, b.farbe]));
  const teile = [];
  for (const g of GRUPPEN) {
    teile.push(el('h3', 'reihe', g.name));
    for (const b of BAUWERKE.filter(x => x.typ === g.typ)) {
      const hat = da.has(b.art);
      const k = el('figure', 'karte' + (hat ? '' : ' fehlt'));
      if (hat) k.append(bauwerkBild({ art: b.art, farbe: farbe.get(b.art) }), el('figcaption', null, b.name));
      else { const leer = el('div', 'fehlt-bild', '?'); leer.setAttribute('aria-hidden', 'true'); k.append(leer, el('figcaption', null, '?')); k.setAttribute('aria-label', 'Noch nicht gefunden'); }
      teile.push(k);
    }
  }
  $('album').replaceChildren(...teile);
}

function allesZeigen(ergebnis = null) { wahlZeigen(ergebnis); jetztZeigen(); fertigZeigen(); albumZeigen(); }
allesZeigen();
