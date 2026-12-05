// Meine Burg (Belohnungsseite der Burgen): Aussuchen (falls offen), angefangene Burg, Schatztruhe (Schmuck an- und ablegen),
// fertige Burgen, Sammelalbum (12 Burgen, 12 Schmuckstücke). Liest und schreibt den Burgen-Speicher nur über speicher.js
// (geprüft mit zustandPruefen). Texte nur mit textContent. Regeln: docs/burgen.md.
import { lesen, schreiben } from '../gemeinsam/speicher.js';
import { PROBE } from '../gemeinsam/probe.js';
import { SPEICHER, zustandPruefen, FORMEN, MATERIALIEN, SCHMUCK, SCHMUCK_GRUPPEN, SCHMUCK_INFO, ANZAHL_TEILE,
  schmuckAnlegen, nochTeile, gefundeneBurgen } from '../burgen/meine-burg-logik.js';
import { burgBild, schmuckBild, burgName, teileText, aussuchen } from '../burgen/meine-burg.js';

const $ = id => document.getElementById(id);
const el = (tag, klasse, text) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (text != null) e.textContent = text; return e; };
const z = zustandPruefen(lesen('burgen', SPEICHER));
const speichern = () => schreiben('burgen', z);
window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); }); // nie mit veraltetem Stand
if (PROBE) $('b-spiel').href = '../burgen/?probe';

/* ---------- Aussuchen (nur wenn etwas offen ist): direkt auf der Seite ---------- */
function wahlZeigen() {
  const box = $('wahl');
  if (!z.burgWahl.length && !z.schmuckOffen) return;
  box.hidden = false;
  aussuchen(box, z, {
    speichern, titel: z.schmuckOffen ? 'Du darfst dir etwas aussuchen!' : '',
    onAenderung: () => { jetztZeigen(); truheZeigen(); albumZeigen(); },
    ende: () => { const k = el('button', 'btn primary', 'Fertig'); k.type = 'button'; k.addEventListener('click', () => { box.hidden = true; box.replaceChildren(); $('t-jetzt').scrollIntoView({ block: 'nearest' }); }); return [k]; },
  });
}

/* ---------- Angefangene Burg, groß ---------- */
function jetztZeigen() {
  $('jetzt').replaceChildren(burgBild(z.burg));
  $('t-jetzt').textContent = { schloss: 'Dein Märchenschloss', ritter: 'Deine Ritterburg', wasser: 'Deine Wasserburg' }[z.burg.form] || 'Deine Burg';
  $('jetzt-text').textContent = z.burg.teile
    ? `${teileText(nochTeile(z))}, dann ist sie fertig. Jede richtige Burg im Spiel hilft beim Bauen.`
    : 'Zähl Burgen im Spiel. Mit jeder richtigen Burg wächst sie, Bauteil für Bauteil.';
}

/* ---------- Schatztruhe: Antippen setzt ein Stück an die Burg oder nimmt es ab (je Gruppe eins) ---------- */
function truheZeigen() {
  const box = $('truhe');
  $('truhe-hilfe').textContent = z.truhe.length ? 'Tipp etwas an. Es kommt an deine Burg. Nochmal tippen nimmt es ab.' : '';
  if (!z.truhe.length) { box.replaceChildren(el('p', 'leer', 'Nach jeder fertigen Runde suchst du dir hier etwas Schönes für deine Burg aus.')); return; }
  box.replaceChildren(...SCHMUCK.filter(s => z.truhe.includes(s.id)).map(s => {
    const k = el('button', 'karte truhe-knopf'); k.type = 'button'; k.dataset.id = s.id;
    const dran = z.burg.schmuck[s.gruppe] === s.id;
    k.setAttribute('aria-pressed', String(dran));
    k.append(schmuckBild(s.id), el('span', 'name', s.name));
    k.addEventListener('click', () => { schmuckAnlegen(z, s.id); speichern(); jetztZeigen(); truheZeigen(); $('truhe').querySelector(`[data-id="${s.id}"]`)?.focus(); });
    return k;
  }));
}

/* ---------- Fertige Burgen, neueste zuerst ---------- */
function fertigZeigen() {
  const n = z.burgenFertig.length;
  $('anzahl').textContent = n === 0 ? 'Deine erste Burg' : n === 1 ? '1 Burg fertig' : `${n} Burgen fertig`;
  const box = $('fertig');
  if (!n) { box.replaceChildren(el('p', 'leer', 'Hier stehen deine fertigen Burgen.')); return; }
  box.replaceChildren(...[...z.burgenFertig].reverse().map(b => {
    const k = el('figure', 'karte burg-karte');
    k.append(burgBild({ ...b, teile: ANZAHL_TEILE }, { label: burgName(b) }), el('figcaption', null, burgName(b)));
    return k;
  }));
}

/* ---------- Album: 12 Burgen (Form × Material) und 12 Schmuckstücke; fehlende als „?“ ---------- */
const fehlt = () => {
  const k = el('figure', 'karte fehlt'), leer = el('div', 'fehlt-bild', '?');
  leer.setAttribute('aria-hidden', 'true'); k.setAttribute('aria-label', 'Noch nicht gefunden');
  k.append(leer, el('figcaption', null, '?'));
  return k;
};
function albumZeigen() {
  const da = gefundeneBurgen(z), gesamt = FORMEN.length * MATERIALIEN.length + SCHMUCK.length;
  const zahl = da.size + z.truhe.length;
  $('album-zahl').textContent = `${zahl} von ${gesamt} gefunden`;
  $('album-balken').style.width = (zahl / gesamt * 100) + '%';
  const letzte = new Map(z.burgenFertig.map(b => [b.form + ':' + b.material, b]));   // so, wie das Kind sie zuletzt gebaut hat
  // Burgen: eine Zeile je Material (Sandstein, Backstein, Marmor, Kristall), eine Spalte je Form
  const burgen = el('div', 'raster album-teil album-burgen');
  for (const m of MATERIALIEN) for (const f of FORMEN) {
    const b = letzte.get(f.id + ':' + m.id);
    if (!b) { burgen.append(fehlt()); continue; }
    const k = el('figure', 'karte burg-karte');
    k.append(burgBild({ ...b, teile: ANZAHL_TEILE, schmuck: {} }, { label: burgName(b) }), el('figcaption', null, burgName(b)));
    burgen.append(k);
  }
  const teile = [el('h3', 'reihe', 'Burgen'), burgen];
  for (const g of SCHMUCK_GRUPPEN) {
    const reihe = el('div', 'raster album-teil album-schmuck');
    for (const s of SCHMUCK.filter(x => x.gruppe === g.id)) {
      if (!z.truhe.includes(s.id)) { reihe.append(fehlt()); continue; }
      const k = el('figure', 'karte');
      k.append(schmuckBild(s.id), el('figcaption', null, SCHMUCK_INFO[s.id].name));
      reihe.append(k);
    }
    teile.push(el('h3', 'reihe', g.name), reihe);
  }
  $('album').replaceChildren(...teile);
}

wahlZeigen(); jetztZeigen(); truheZeigen(); fertigZeigen(); albumZeigen();
