// „Meine Burg“ zeichnen: gezeichnete Burg im Stil der Amulette und Schnecken (kräftige Flächen, dicke Kontur, Glanz),
// Bauteil für Bauteil, dazu Schmuck (Fahnen, Tiere, Fantasie). Nur SVG aus dem Code, alles mit createElementNS.
// Vorlage: Vorschaubild vom 05.12. (docs/burgen.md). Koordinaten: viewBox -10 -30 260 254, Boden bei y = 188.
import { svg } from '../leuchttisch/steine.js';
import { FORM, MATERIAL, SCHMUCK_INFO, ANZAHL_TEILE } from './meine-burg-logik.js';

const K = '#3a4675';                                   // Kontur wie bei Schnecken und Amuletten
const FARBE = {
  sandstein: { f: '#f3d79e', d: '#e2bd78' },
  backstein: { f: '#f19a78', d: '#d97758' },
  marmor:    { f: '#eef1f8', d: '#cdd5e6' },
  kristall:  { f: '#cdeaff', d: '#9fd2f7', glitzer: true },
};
export const DACH = { rosa: '#ff8fb8', blau: '#5aa8ff', lila: '#a98bff', gruen: '#4cc26a', rot: '#ff6b6b', orange: '#ffa25e' };
export const DACHNAME = { rosa: 'rosa', blau: 'blau', lila: 'lila', gruen: 'grün', rot: 'rot', orange: 'orange' };
export const VIEWBOX = '-10 -30 260 254';

const e = (tag, a = {}, kinder = []) => svg(tag, a, kinder);
const kont = (a = {}) => ({ stroke: K, 'stroke-width': 3, 'stroke-linejoin': 'round', ...a });
const g = (kinder, a = {}) => e('g', a, kinder);

/* ---------- Bauteile ---------- */
function fugen(x, y, w, h, m) {
  const o = [];
  for (let yy = y + 16; yy < y + h - 4; yy += 16) {
    o.push(e('line', { x1: x + 4, y1: yy, x2: x + w - 4, y2: yy, stroke: m.d, 'stroke-width': 2 }));
    const v = ((yy - y) / 16) % 2 ? x + w / 3 : x + 2 * w / 3;
    o.push(e('line', { x1: v, y1: yy, x2: v, y2: Math.min(yy + 16, y + h - 2), stroke: m.d, 'stroke-width': 2 }));
  }
  return o;
}
const block = (x, y, w, h, m) => g([
  e('rect', { x, y, width: w, height: h, rx: 4, fill: m.f, ...kont() }), ...fugen(x, y, w, h, m),
  e('rect', { x: x + 5, y: y + 6, width: 5, height: Math.max(8, h * 0.45), rx: 2.5, fill: '#fff', 'fill-opacity': 0.55 }),   // Glanz
  e('rect', { x, y, width: w, height: h, rx: 4, fill: 'none', ...kont() }),
]);
const zinnen = (x, y, w, m, n) => { const b = w / (2 * n - 1); return g(Array.from({ length: n }, (_, i) => e('rect', { x: x + i * 2 * b, y: y - 11, width: b, height: 13, rx: 2, fill: m.f, ...kont({ 'stroke-width': 2.5 }) }))); };
const fenster = (x, y, licht) => g([
  ...(licht ? [e('circle', { class: 'mb-schein', cx: x, cy: y + 8, r: 12, fill: '#ffe9a3', 'fill-opacity': 0.45 })] : []),
  e('path', { d: `M${x - 6} ${y + 14} V${y + 5} A6 6 0 0 1 ${x + 6} ${y + 5} V${y + 14} Z`, fill: licht ? '#ffd45e' : '#4b5683', ...kont({ 'stroke-width': 2.5 }) }),
]);
const kegel = (cx, y, w, h, farbe) => g([
  e('path', { d: `M${cx} ${y - h} Q${cx + w * 0.18} ${y - h * 0.35} ${cx + w / 2 + 4} ${y} Q${cx} ${y + 7} ${cx - w / 2 - 4} ${y} Q${cx - w * 0.18} ${y - h * 0.35} ${cx} ${y - h} Z`, fill: farbe, ...kont() }),
  e('path', { d: `M${cx - 4} ${y - h * 0.62} Q${cx - w * 0.2} ${y - h * 0.3} ${cx - w * 0.3} ${y - 4}`, stroke: '#fff', 'stroke-opacity': 0.6, 'stroke-width': 3.5, fill: 'none', 'stroke-linecap': 'round' }),
]);
const kugel = (cx, y) => g([e('line', { x1: cx, y1: y, x2: cx, y2: y - 9, stroke: K, 'stroke-width': 2.5 }), e('circle', { cx, cy: y - 13, r: 5.5, fill: '#ffd45e', ...kont({ 'stroke-width': 2.5 }) })]);
const sternPfad = (x, y, s = 1) => `M${x} ${y - 9 * s} L${x + 2.5 * s} ${y - 2.5 * s} L${x + 9 * s} ${y} L${x + 2.5 * s} ${y + 2.5 * s} L${x} ${y + 9 * s} L${x - 2.5 * s} ${y + 2.5 * s} L${x - 9 * s} ${y} L${x - 2.5 * s} ${y - 2.5 * s} Z`;
const stern = (x, y, s = 1, klasse = 'mb-funkeln') => e('path', { class: klasse, d: sternPfad(x, y, s), fill: '#fff', ...kont({ 'stroke-width': 1.6 }) });
const tor = () => g([
  e('path', { d: 'M104 188 V160 A16 16 0 0 1 136 160 V188 Z', fill: '#b7794a', ...kont() }),
  e('line', { x1: 115, y1: 150, x2: 115, y2: 188, stroke: '#8d5530', 'stroke-width': 2 }), e('line', { x1: 125, y1: 150, x2: 125, y2: 188, stroke: '#8d5530', 'stroke-width': 2 }),
  e('circle', { cx: 130, cy: 172, r: 2, fill: K }),
]);
const grund = wasser => wasser ? g([
  e('path', { d: 'M0 214 V196 Q120 188 240 196 V214 Z', fill: '#8fd3ff', ...kont() }),
  e('path', { d: 'M20 203 q8 -4 16 0 M180 205 q8 -4 16 0', stroke: '#fff', 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round' }),
  e('rect', { x: 100, y: 186, width: 40, height: 9, rx: 3, fill: '#c98c5a', ...kont({ 'stroke-width': 2.5 }) }),
]) : g([
  e('path', { d: 'M0 214 V198 Q60 182 120 186 Q180 182 240 198 V214 Z', fill: '#a7e08f', ...kont() }),
  e('path', { d: 'M106 188 Q102 202 92 211 H148 Q138 202 134 188 Z', fill: '#f1dfb8', ...kont({ 'stroke-width': 2.5 }) }),
]);

/** Bauteile in Bau-Reihenfolge, jedes mit Ebene z (der Bergfried steht hinter der Mauer). */
function bauteile(b, m, licht, mitFahne) {
  const rund = b.form === 'schloss', dach = DACH[b.dach] || DACH.rosa;
  return [
    { z: 0, bild: () => grund(b.form === 'wasser') },
    { z: 3, bild: () => block(64, 128, 112, 60, m) },
    { z: 4, bild: () => block(26, 92, 42, 96, m) },
    { z: 4, bild: () => block(172, 92, 42, 96, m) },
    { z: 5, bild: () => tor() },
    { z: 3.5, bild: () => zinnen(64, 128, 112, m, 7) },
    { z: 1, bild: () => g([block(98, 56, 44, 80, m), ...(rund ? [] : [zinnen(98, 56, 44, m, 3)])]) },
    { z: 6, bild: () => g([fenster(47, 112, licht), fenster(193, 112, licht), fenster(120, 74, licht), fenster(47, 146, licht), fenster(193, 146, licht)]) },
    { z: 7, bild: () => rund ? g([kegel(47, 92, 46, 50, dach), kegel(193, 92, 46, 50, dach), kegel(120, 56, 48, 46, dach)]) : g([zinnen(26, 92, 42, m, 3), zinnen(172, 92, 42, m, 3)]) },
    { z: 8, bild: () => rund ? g([kugel(47, 42), kugel(193, 42), ...(mitFahne ? [] : [kugel(120, 10)])]) : g([kugel(47, 81), kugel(193, 81), ...(mitFahne ? [] : [kugel(120, 45)])]) },
  ];
}

/* ---------- Schmuck (um den Punkt 0/0 gezeichnet; die Burg setzt ihn an seinen Platz) ---------- */
function fahne(id) {
  const farben = { 'fahne-herz': '#ff8fb8', 'fahne-stern': '#5aa8ff', 'fahne-streifen': '#4cc26a', 'fahne-mond': '#4b5ea8', 'fahne-krone': '#8a5cf0' };
  const stoff = 'M0 -34 Q16 -40 32 -32 L32 -16 Q16 -24 0 -18 Z';
  const teile = [e('line', { x1: 0, y1: 0, x2: 0, y2: -38, stroke: K, 'stroke-width': 3, 'stroke-linecap': 'round' }), e('path', { d: stoff, fill: farben[id], ...kont({ 'stroke-width': 2.5 }) })];
  if (id === 'fahne-herz') teile.push(e('path', { d: 'M16 -21 C8 -26 9 -33 13 -32 C15 -32 16 -30 16 -29 C16 -30 17 -32 19 -32 C23 -33 24 -26 16 -21 Z', fill: '#fff', ...kont({ 'stroke-width': 1.4 }) }));
  if (id === 'fahne-stern') teile.push(e('path', { d: sternPfad(16, -27, 0.75), fill: '#ffd45e', ...kont({ 'stroke-width': 1.4 }) }));
  if (id === 'fahne-streifen') teile.push(e('path', { d: 'M1 -26 Q16 -33 31 -25 L31 -21 Q16 -29 1 -22 Z', fill: '#ffd45e' }), e('path', { d: stoff, fill: 'none', ...kont({ 'stroke-width': 2.5 }) }));
  if (id === 'fahne-krone') teile.push(e('path', { d: 'M9 -21 L8 -31 L12.5 -26.5 L16 -33 L19.5 -26.5 L24 -31 L23 -21 Z', fill: '#ffd45e', ...kont({ 'stroke-width': 1.4 }) }),
    e('circle', { cx: 16, cy: -24, r: 1.6, fill: '#ff6b6b' }));
  if (id === 'fahne-mond') teile.push(e('path', { d: 'M17 -34 A7 7 0 1 0 17 -20 A8.5 8.5 0 0 1 17 -34 Z', fill: '#ffd45e', ...kont({ 'stroke-width': 1.4 }) }));
  teile.push(e('circle', { cx: 0, cy: -39, r: 3, fill: '#ffd45e', ...kont({ 'stroke-width': 2 }) }));
  return g(teile);
}
function tier(id) {
  const k2 = { 'stroke-width': 2.2 };
  if (id === 'katze') return g([
    e('path', { d: 'M8 -6 Q20 -8 16 -20', fill: 'none', stroke: K, 'stroke-width': 4, 'stroke-linecap': 'round' }),
    e('path', { d: 'M8 -6 Q20 -8 16 -20', fill: 'none', stroke: '#ffb36b', 'stroke-width': 2, 'stroke-linecap': 'round' }),
    e('ellipse', { cx: 0, cy: -8, rx: 10, ry: 8.5, fill: '#ffb36b', ...kont(k2) }),
    e('path', { d: 'M-9 -18 L-8 -29 L-3 -22 L3 -22 L8 -29 L9 -18 A9 8 0 0 1 -9 -18 Z', fill: '#ffb36b', ...kont(k2) }),
    e('circle', { cx: -3.5, cy: -18, r: 1.4, fill: K }), e('circle', { cx: 3.5, cy: -18, r: 1.4, fill: K }), e('path', { d: 'M-1.5 -14.5 L0 -13 L1.5 -14.5', fill: 'none', stroke: K, 'stroke-width': 1.3 }),
  ]);
  if (id === 'eule') return g([
    e('ellipse', { cx: 0, cy: -13, rx: 10, ry: 13, fill: '#b08968', ...kont(k2) }),
    e('ellipse', { cx: 0, cy: -8, rx: 6, ry: 6.5, fill: '#e6cfb2' }),
    e('path', { d: 'M-9 -22 L-8 -29 L-3 -24 M9 -22 L8 -29 L3 -24', fill: '#b08968', ...kont({ 'stroke-width': 2 }) }),
    e('circle', { cx: -4, cy: -18, r: 3.8, fill: '#fff', ...kont({ 'stroke-width': 1.6 }) }), e('circle', { cx: 4, cy: -18, r: 3.8, fill: '#fff', ...kont({ 'stroke-width': 1.6 }) }),
    e('circle', { cx: -4, cy: -18, r: 1.6, fill: K }), e('circle', { cx: 4, cy: -18, r: 1.6, fill: K }),
    e('path', { d: 'M-1.6 -14 L1.6 -14 L0 -11 Z', fill: '#ffa25e' }),
  ]);
  if (id === 'rabe') return g([
    e('path', { d: 'M-12 -6 L-18 -2 L-11 -2 Z', fill: '#3b3f58', ...kont({ 'stroke-width': 1.8 }) }),
    e('ellipse', { cx: -2, cy: -8, rx: 10, ry: 7.5, fill: '#4b5068', ...kont(k2) }),
    e('circle', { cx: 6, cy: -17, r: 6.5, fill: '#4b5068', ...kont(k2) }),
    e('path', { d: 'M11 -18 L18 -16 L11 -14 Z', fill: '#ffa25e', ...kont({ 'stroke-width': 1.4 }) }),
    e('circle', { cx: 7, cy: -18.5, r: 1.6, fill: '#fff' }),
    e('path', { d: 'M-8 -10 Q-2 -4 5 -8', fill: 'none', stroke: '#6b7192', 'stroke-width': 2, 'stroke-linecap': 'round' }),
  ]);
  if (id === 'einhorn') return g([                               // liegt auf der Mauer, Mähne und Schweif in Regenbogenfarben
    e('path', { d: 'M-10 -8 Q-20 -9 -18 -19', fill: 'none', stroke: K, 'stroke-width': 5, 'stroke-linecap': 'round' }),
    e('path', { d: 'M-10 -8 Q-20 -9 -18 -19', fill: 'none', stroke: '#ff8fb8', 'stroke-width': 3, 'stroke-linecap': 'round' }),
    e('ellipse', { cx: -1, cy: -8, rx: 11, ry: 8, fill: '#fffafc', ...kont(k2) }),
    e('path', { d: 'M3 -11 Q3 -17 6 -20', fill: 'none', stroke: K, 'stroke-width': 7.5, 'stroke-linecap': 'round' }),
    e('path', { d: 'M3 -11 Q3 -17 6 -20', fill: 'none', stroke: '#fffafc', 'stroke-width': 3.5, 'stroke-linecap': 'round' }),
    e('path', { d: 'M5 -25 L4.5 -30 L8 -26.5 Z', fill: '#fffafc', ...kont({ 'stroke-width': 1.6 }) }),
    e('path', { d: 'M3 -22 Q4 -27.5 9.5 -27 Q14 -26.5 15.5 -22 L18.5 -17.5 Q19.5 -14 16 -13.5 Q12.5 -13.2 10 -14.5 Q4.5 -14.5 3 -18.5 Z', fill: '#fffafc', ...kont(k2) }),
    e('circle', { cx: 17, cy: -16.5, r: 0.9, fill: K }),
    e('path', { d: 'M9 -26.6 L12.5 -35.5 L13.8 -25.8 Z', fill: '#ffd45e', ...kont({ 'stroke-width': 1.6 }) }),
    e('path', { d: 'M5 -25 Q0 -24 0.5 -18 Q1 -14 -1 -12', fill: 'none', stroke: '#a98bff', 'stroke-width': 3, 'stroke-linecap': 'round' }),
    e('path', { d: 'M7 -26.5 Q2.5 -27 2.5 -22', fill: 'none', stroke: '#5aa8ff', 'stroke-width': 2.6, 'stroke-linecap': 'round' }),
    e('circle', { cx: 10.5, cy: -21, r: 1.5, fill: K }), e('ellipse', { cx: 11, cy: -17, rx: 1.8, ry: 1.1, fill: '#ffb3c9' }),
  ]);
  return g([                                                    // kleiner, freundlicher Drache
    e('path', { d: 'M-8 -5 Q-20 -4 -18 -14', fill: 'none', stroke: K, 'stroke-width': 4.5, 'stroke-linecap': 'round' }),
    e('path', { d: 'M-8 -5 Q-20 -4 -18 -14', fill: 'none', stroke: '#6fd08c', 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
    e('path', { d: 'M-4 -14 L-1 -22 L3 -15 Z', fill: '#ffd45e', ...kont({ 'stroke-width': 1.6 }) }),
    e('ellipse', { cx: 0, cy: -8, rx: 10, ry: 8, fill: '#6fd08c', ...kont(k2) }),
    e('path', { d: 'M-2 -12 Q-10 -24 -1 -20 Z', fill: '#a7e8b8', ...kont({ 'stroke-width': 1.8 }) }),
    e('ellipse', { cx: 9, cy: -18, rx: 7.5, ry: 6.5, fill: '#6fd08c', ...kont(k2) }),
    e('path', { d: 'M5 -23 L6 -28 L9 -24 M10 -24 L13 -28 L13 -22', fill: '#ffd45e', ...kont({ 'stroke-width': 1.5 }) }),
    e('circle', { cx: 11, cy: -19, r: 1.6, fill: K }), e('path', { d: 'M12 -14.5 Q14.5 -14 16 -16', fill: 'none', stroke: K, 'stroke-width': 1.3 }),
    e('ellipse', { cx: 0, cy: -5, rx: 5, ry: 3.2, fill: '#ffe9a3' }),
  ]);
}
const REGENBOGEN = ['#ff6b6b', '#ffa25e', '#ffd45e', '#4cc26a', '#5aa8ff', '#a98bff'];
const regenbogen = () => g(REGENBOGEN.map((f, i) => e('path', { d: `M${-44 + i * 5} 0 A${44 - i * 5} ${44 - i * 5} 0 0 1 ${44 - i * 5} 0`, fill: 'none', stroke: f, 'stroke-width': 5.5, 'stroke-opacity': 0.75 })));
const zauberkugel = () => g([
  e('circle', { class: 'mb-schein', cx: 0, cy: 0, r: 17, fill: '#e7d9ff', 'fill-opacity': 0.7 }),
  e('circle', { cx: 0, cy: 0, r: 10, fill: '#a98bff', ...kont({ 'stroke-width': 2.5 }) }),
  e('ellipse', { cx: -3.5, cy: -4, rx: 3.5, ry: 2.2, fill: '#fff', transform: 'rotate(-30 -3.5 -4)' }),
  e('path', { d: sternPfad(13, -11, 0.45), fill: '#fff', ...kont({ 'stroke-width': 1 }) }),
]);
const LICHTER = [[-96, -40], [-70, 10], [-104, 40], [92, -30], [100, 20], [74, 52], [-40, -86], [50, -80]];
const gluehwuermchen = (punkte = LICHTER, r = 3) => g(punkte.flatMap(([x, y]) => [
  e('circle', { class: 'mb-schein', cx: x, cy: y, r: r * 2.6, fill: '#fff3a3', 'fill-opacity': 0.5 }),
  e('circle', { cx: x, cy: y, r, fill: '#ffe066', stroke: '#e0a800', 'stroke-width': 1 }),
]));
/** Leuchtpilze: kleine Pilze, die sanft leuchten (um den Fuß 0/0). */
const pilz = (x, y, s, hut) => g([
  e('circle', { class: 'mb-schein', cx: x, cy: y - 10 * s, r: 13 * s, fill: '#d6fff0', 'fill-opacity': 0.55 }),
  e('path', { d: `M${x - 3 * s} ${y} L${x - 2.5 * s} ${y - 9 * s} H${x + 2.5 * s} L${x + 3 * s} ${y} Z`, fill: '#fff6e6', ...kont({ 'stroke-width': 2 }) }),
  e('path', { d: `M${x - 10 * s} ${y - 8 * s} Q${x - 9 * s} ${y - 19 * s} ${x} ${y - 19 * s} Q${x + 9 * s} ${y - 19 * s} ${x + 10 * s} ${y - 8 * s} Z`, fill: hut, ...kont({ 'stroke-width': 2.2 }) }),
  e('circle', { cx: x - 4 * s, cy: y - 13 * s, r: 1.8 * s, fill: '#fff' }), e('circle', { cx: x + 3.5 * s, cy: y - 15 * s, r: 1.4 * s, fill: '#fff' }),
]);
const leuchtpilze = () => g([pilz(-8, 6, 1.2, '#5ee0c0'), pilz(10, 8, 0.85, '#a98bff'), pilz(-20, 10, 0.7, '#5aa8ff')]);
const mond = () => g([
  e('path', { d: 'M0 -14 A14 14 0 1 0 0 14 A17 17 0 0 1 0 -14 Z', fill: '#ffe08a', ...kont({ 'stroke-width': 2.5 }) }),
  e('path', { d: sternPfad(-22, 10, 0.4), fill: '#fff', ...kont({ 'stroke-width': 1 }) }), e('path', { d: sternPfad(14, 18, 0.35), fill: '#fff', ...kont({ 'stroke-width': 1 }) }),
]);
function schmuckZeichnung(id) {
  const gr = SCHMUCK_INFO[id]?.gruppe;
  if (gr === 'fahne') return fahne(id);
  if (gr === 'tier') return tier(id);
  return { regenbogen, zauberkugel, gluehwuermchen: () => gluehwuermchen(), mond, leuchtpilze }[id]?.() || g();
}

/* ---------- Ganze Burg ---------- */
let nr = 0;
/**
 * Burg als SVG. b: { form, material, dach, schmuck, teile } (teile: wie viele Bauteile stehen; fertige Burgen: 10).
 * neu: Nummer des Bauteils, das gerade dazukam (fliegt herein). Fertig: Abendhimmel, Licht in den Fenstern, Funkeln.
 */
export function burgSvg(b, { neu = -1, label = '' } = {}) {
  const teile = Math.min(ANZAHL_TEILE, b.teile ?? ANZAHL_TEILE), fertig = teile >= ANZAHL_TEILE;
  const m = FARBE[b.material] || FARBE.sandstein, id = 'mb-himmel-' + (++nr), sch = b.schmuck || {};
  // Fahne oben auf dem Bergfried (braucht den Bergfried), Tier auf der Mauer (braucht die Mauer)
  const fahneDa = sch.fahne && teile >= 7, tierDa = sch.tier && teile >= 2;
  const s = e('svg', { viewBox: VIEWBOX, class: 'mb-burg' + (fertig ? ' fertig' : ''), role: 'img',
    'aria-label': label || `${FORM[b.form]?.name || 'Burg'} aus ${MATERIAL[b.material]?.name || 'Stein'}${fertig ? '' : `, ${teile} von ${ANZAHL_TEILE} Bauteilen`}` });
  const verlauf = e('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 });
  verlauf.append(...(fertig ? [['0', '#d9ccff'], ['1', '#ffe3ef']] : [['0', '#e7f4ff'], ['1', '#fff6e6']]).map(([o, c]) => e('stop', { offset: o, 'stop-color': c })));
  s.append(e('defs', {}, [verlauf]), e('rect', { x: -10, y: -30, width: 260, height: 254, fill: `url(#${id})` }));
  if (sch.fantasie === 'regenbogen') s.append(g([regenbogen()], { transform: 'translate(120 190) scale(3.3)', class: 'mb-schmuck' }));
  if (sch.fantasie === 'mond') s.append(g([mond()], { transform: 'translate(212 8)', class: 'mb-schmuck' }));
  const liste = bauteile(b, m, fertig, fahneDa).map((t, i) => ({ ...t, i })).filter(t => t.i < teile).sort((p, q) => p.z - q.z || p.i - q.i);
  for (const t of liste) {
    const el = g([t.bild()], { class: 'mb-teil' + (t.i === neu ? ' mb-neu' : ''), 'data-teil': String(t.i) });
    s.append(el);
    if (t.z === 7 && fahneDa) s.append(fahnePlatz(b, teile, sch.fahne));                 // Fahne über den Dächern, vor den Spitzen
  }
  if (fahneDa && teile < 9) s.append(fahnePlatz(b, teile, sch.fahne));
  if (tierDa) s.append(g([tier(sch.tier)], { transform: `translate(152 ${teile >= 6 ? 117 : 128})`, class: 'mb-schmuck' }));
  if (sch.fantasie === 'zauberkugel') s.append(g([zauberkugel()], { transform: 'translate(22 18)', class: 'mb-schmuck' }));
  if (sch.fantasie === 'leuchtpilze' && teile >= 1) s.append(g([pilz(10, 197, 1.1, '#5ee0c0'), pilz(26, 200, 0.75, '#a98bff'), pilz(226, 199, 0.95, '#5aa8ff'), pilz(210, 202, 0.65, '#5ee0c0')], { class: 'mb-schmuck' }));
  if (sch.fantasie === 'gluehwuermchen') s.append(g([gluehwuermchen()], { transform: 'translate(120 110)', class: 'mb-schmuck' }));
  if (fertig) {
    s.append(stern(212, 52, 1.1), stern(30, 62, 0.8));
    if (m.glitzer) s.append(stern(160, 30, 0.7), stern(84, 104, 0.6), stern(226, 150, 0.6));
  }
  return s;
}
function fahnePlatz(b, teile, id) {
  const oben = b.form === 'schloss' ? (teile >= 9 ? 10 : 56) : 45;
  return g([fahne(id)], { transform: `translate(120 ${oben})`, class: 'mb-schmuck mb-fahne' });
}

/** Ein Schmuckstück allein (Truhe, Album, Aussuchen). */
export function schmuckSvg(id, { label = '' } = {}) {
  const gr = SCHMUCK_INFO[id]?.gruppe;
  const box = gr === 'fahne' ? '-8 -46 46 50' : id === 'einhorn' ? '-23 -40 44 44' : gr === 'tier' ? '-21 -33 42 37' : id === 'leuchtpilze' ? '-30 -22 50 36' : id === 'regenbogen' ? '-48 -50 96 56' : id === 'gluehwuermchen' ? '-28 -26 56 52' : '-26 -24 52 48';
  const s = e('svg', { viewBox: box, class: 'mb-schmuck-bild', role: 'img', 'aria-label': label || SCHMUCK_INFO[id]?.name || 'Schmuck' });
  s.append(id === 'gluehwuermchen' ? gluehwuermchen([[-16, -12], [6, -16], [16, 4], [-6, 8], [-18, 14], [12, 18]], 3.2) : schmuckZeichnung(id));
  return s;
}
