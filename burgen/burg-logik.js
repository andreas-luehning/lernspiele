// Burgen: Stufen, Generator, Fragen, Anordnung, Antworten und Speicher, ohne DOM (direkt in Node testbar).
// Anordnung und Antworten aus prototypen/burgen.html (renderCastle, makeOptions). Der Generator ist seit 28.11.
// erweitert: Stufen, mehr Abwechslung, kein Muster aus den letzten 5 Burgen, keine „Raketen“. Regeln: docs/burgen.md.

export const PAL = ['#FF3D9A', '#22C973', '#2E9BFF', '#FFC400', '#FF6B1A', '#00C8C8'];
export const ROOF = '#FF3D5A';
export const B = 27, G = 1.5, CELL = B + G;
/** Halbbogen (Stück aus dem Torbogen): so hoch wie der Radius der Toröffnung. */
export const HALB = ((2 * CELL - G) / 2 - 9 + G) / CELL;
export const MERKEN = 5;                       // so viele letzte Muster kommen nicht wieder
export const UEBERRAGEN = 2;                   // die Mitte ist höchstens so viele Reihen höher als der höchste Turm

/**
 * Stufen (Reihenfolge = Knöpfe oben). formen: Aufbau von links nach rechts (T = Turm, W = Mauer, M = Mitte).
 * gleich: links und rechts gleich (Spiegelbild); fragen: ab und zu andere Fragen; versteckt: rechte Hälfte im Dunkeln.
 */
export const STUFEN = [
  { id: 'klein',     name: 'Klein',     min: 6,  max: 10, formen: ['TMT'],          turm: [2, 3], mauer: [0, 0], mitte: [1, 4], gleich: true,  fragen: true },
  { id: 'gross',     name: 'Groß',      min: 10, max: 20, formen: ['TWWT', 'TWMWT'], turm: [2, 5], mauer: [1, 3], mitte: [1, 5], gleich: true,  fragen: true },
  { id: 'ungleich',  name: 'Ungleich',  min: 8,  max: 15, formen: ['TMT'],          turm: [2, 5], mauer: [0, 0], mitte: [1, 6], gleich: false },
  { id: 'versteckt', name: 'Versteckt', min: 8,  max: 18, formen: ['TWWT', 'TWMWT'], turm: [2, 4], mauer: [1, 3], mitte: [1, 4], gleich: true,  versteckt: true },
];
/** Farben für die Frage „Wie viele … Bausteine?“ (Rosa nicht: zu nah am Rot der Dächer). */
export const FARBWORT = { '#22C973': 'grüne', '#2E9BFF': 'blaue', '#FFC400': 'gelbe', '#FF6B1A': 'orange', '#00C8C8': 'türkise' };

const rand = (a, b, r) => Math.floor(r() * (b - a + 1)) + a;
const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const istDach = t => ['dach', 'keil', 'keilV', 'dachW', 'keilW', 'kugel', 'halbbogen'].includes(t);
export const reihen = liste => liste.reduce((s, p) => s + p.rows, 0);
/** Teile einer Spalte (ein Bogenpaar in der Mitte sind zwei Teile). */
export const anzahlTeile = liste => liste.reduce((s, p) => s + (p.n || 1), 0);
const HOCH = ['zylinder', 'quaderV', 'platteV', 'bogenH'];
/** Hochkant-Torbogen: flip = Öffnung nach rechts (ohne flip nach links). */
const hoch = (t, r) => (t === 'bogenH' ? { t, rows: 2, flip: r() < 0.5 } : { t, rows: 2 });

/** Turm aus k Teilen: unten beliebige Körper (höchstens zwei hohe), oben Dach, Keil oder Kugel. */
function turm(k, r) {
  const list = [];
  let hohe = 0;
  for (let i = 0; i < k - 1; i++) {
    const x = r();
    if (hohe < 2 && x < 0.55) { hohe++; list.push(hoch(x < 0.2 ? 'zylinder' : x < 0.32 ? 'quaderV' : x < 0.42 ? 'platteV' : 'bogenH', r)); }
    else list.push({ t: 'wuerfel', rows: 1 });
  }
  const d = r();
  if (d < 0.35) list.push({ t: 'dach', rows: 1 });
  else if (d < 0.55) list.push({ t: 'keil', rows: 1, flip: r() < 0.5 });
  else if (d < 0.75) list.push({ t: 'keilV', rows: 2, flip: r() < 0.5 });
  else list.push({ t: 'kugel', rows: 1 });
  return list;
}
/** Mauer aus k Teilen, 1 Teil breit, ohne Dach, höchstens maxRows hoch (niedriger als der Turm). */
function mauer(k, r, maxRows) {
  const list = [];
  for (let i = 0; i < k; i++) {
    const platz = maxRows - reihen(list) - (k - i - 1);       // was noch passt, wenn der Rest Würfel sind
    list.push(platz >= 2 && r() < 0.35 ? hoch(HOCH[Math.floor(r() * HOCH.length)], r) : { t: 'wuerfel', rows: 1 });
  }
  return list;
}
/**
 * Mitte aus k Teilen, höchstens maxRows Reihen hoch: unten Tor oder Quader, darüber Quader, Platten, Fenster;
 * oft ein breites Dach oder ein Keil. Wird es zu hoch, kommen flache Platten.
 */
function mitte(k, r, maxRows = 99) {
  const dach = k >= 2 && r() < 0.65, n = k - (dach ? 1 : 0), tor = r() < 0.4;
  const list = [tor ? { t: 'bogen', rows: 1, flip: false } : { t: 'quaderH', rows: 1 }];
  while (anzahlTeile(list) < n) {
    const vor = list.at(-1).t, x = r(), fehlt = n - anzahlTeile(list);
    const platz = maxRows - reihen(list) - (dach ? 1 : 0) - (fehlt - 1) * 0.5;   // was noch passt
    let teil;
    const aufFenster = list.at(-1).t === 'bogen' && list.at(-1).flip;   // auf einem Fenster nur glatte, durchgehende Teile
    if (x < 0.15 && !aufFenster && fehlt >= 2 && maxRows - reihen(list) - (dach ? 1 : 0) - (fehlt - 2) * 0.5 >= 2 && vor !== 'bogenPaar') {
      list.push({ t: 'bogenPaar', rows: 2, n: 2, flip: r() < 0.5 });                                // zwei Torbögen hochkant: flip = Öffnungen zueinander
      continue;
    }
    if (x < 0.32 && vor === 'quaderH') teil = { t: 'bogen', rows: 1, flip: true };                 // Fenster: Öffnung oben
    else if (x < 0.38 && vor !== 'platteH') teil = { t: 'platteH', rows: 0.5 };
    else teil = { t: 'quaderH', rows: 1 };
    list.push(teil.rows > platz ? { t: 'platteH', rows: 0.5 } : teil);
  }
  if (dach) { const d = r(), fenster = list.at(-1).t === 'bogen' && list.at(-1).flip;   // Halbbogen nie auf ein Fenster (fiele in die Öffnung)
    list.push(d < 0.5 ? { t: 'dachW', rows: 1 } : d < 0.75 && !fenster ? { t: 'halbbogen', rows: HALB } : { t: 'keilW', rows: 1, flip: r() < 0.5 }); }
  return list;
}
export const muster = c => c.parts.join('-');

/** Alle möglichen Muster (Teile je Spalte von links nach rechts) einer Stufe. */
export function alleMuster(stufe) {
  const st = STUFEN[stufe] || STUFEN[0], liste = [];
  const dazu = (form, parts) => { const total = parts.reduce((a, b) => a + b, 0); if (total >= st.min && total <= st.max) liste.push({ form, parts, total }); };
  for (const form of st.formen) for (let t = st.turm[0]; t <= st.turm[1]; t++) {
    if (form === 'TMT') {
      for (let tr = st.turm[0]; tr <= st.turm[1]; tr++) {
        if (st.gleich ? tr !== t : tr === t) continue;
        for (let m = st.mitte[0]; m <= Math.min(st.mitte[1], Math.max(t, tr) + 3); m++) dazu(form, [t, m, tr]);   // sonst wird die Mitte zu hoch
      }
      continue;
    }
    for (let w = st.mauer[0]; w <= Math.min(st.mauer[1], t - 1); w++) {                                     // Mauer niedriger als der Turm
      if (form === 'TWWT') dazu(form, [t, w, w, t]);
      else for (let m = st.mitte[0]; m <= Math.min(st.mitte[1], t + 3); m++) dazu(form, [t, w, m, w, t]);
    }
  }
  return liste;
}
export const merkLaenge = stufe => Math.min(MERKEN, Math.floor(alleMuster(stufe).length / 2));

/**
 * Neue Burg für eine Stufe: jede Anzahl der Stufe gleich wahrscheinlich.
 * verlauf: die bisherigen Burgen (neueste zuletzt). Kein Muster aus den letzten Burgen, nie zweimal dieselbe Anzahl hintereinander.
 * spalten: von links nach rechts { typ: 'turm' | 'mauer' | 'mitte', liste, farbe }.
 */
export function neueBurg(stufe = 0, r = Math.random, verlauf = []) {
  const st = STUFEN[stufe] || STUFEN[0];
  // Merken: höchstens 5, bei wenigen Mustern (Stufe „Klein“ hat 7) die Hälfte, damit immer etwas übrig bleibt
  const letzte = verlauf.at(-1)?.total, alt = new Set(verlauf.slice(-merkLaenge(stufe)).map(muster));
  const suche = mitVerlauf => alleMuster(stufe).filter(x => !mitVerlauf || (x.total !== letzte && !alt.has(x.parts.join('-'))));
  let moeglich = suche(true);
  if (!moeglich.length) moeglich = suche(false);
  const anzahlen = [...new Set(moeglich.map(x => x.total))];
  const ziel = anzahlen[Math.floor(r() * anzahlen.length)];
  const passend = moeglich.filter(x => x.total === ziel);
  const { form, parts, total } = passend[Math.floor(r() * passend.length)];
  const [cT, cW, cM] = shuffle(PAL, r).slice(0, 3);
  const turmL = turm(parts[0], r), turmR = st.gleich ? turmL : turm(parts.at(-1), r);
  const hoechster = Math.max(reihen(turmL), reihen(turmR));
  const spalten = [];
  if (form === 'TMT') spalten.push({ typ: 'turm', liste: turmL, farbe: cT }, { typ: 'mitte', liste: mitte(parts[1], r, hoechster + UEBERRAGEN), farbe: cM }, { typ: 'turm', liste: turmR, farbe: cT });
  else {
    const w = mauer(parts[1], r, reihen(turmL) - 1);
    spalten.push({ typ: 'turm', liste: turmL, farbe: cT }, { typ: 'mauer', liste: w, farbe: cW });
    if (form === 'TWMWT') spalten.push({ typ: 'mitte', liste: mitte(parts[2], r, hoechster + UEBERRAGEN), farbe: cM });
    spalten.push({ typ: 'mauer', liste: w, farbe: cW }, { typ: 'turm', liste: turmR, farbe: cT });
  }
  const mirror = r() < 0.6;                                 // Keile rechts gespiegelt = Spiegelsymmetrie
  const boegen = r() < 0.5 ? 'zu' : 'weg';                  // Hochkant-Bögen links und rechts: Öffnungen zueinander oder voneinander weg
  return { boegen, stufe: st.id, form, spalten, cT, cW: form === 'TMT' ? null : cW, cM: form === 'TWWT' ? null : cM, total, mirror, parts,
    versteckt: !!st.versteckt, verstecktAb: st.versteckt ? spalten.length - 2 : -1 };
}

/**
 * Frage zur Burg. Meist die ganze Burg; in Stufen mit fragen etwa jede vierte Burg „ein Turm“ oder „eine Farbe“.
 * Gibt { art: 'alle' | 'turm' | 'farbe', antwort, farbe?, wort? } zurück.
 */
export function frageWaehlen(c, r = Math.random) {
  const st = STUFEN.find(s => s.id === c.stufe) || STUFEN[0];
  if (st.fragen && r() < 0.25) {
    if (r() < 0.5) return { art: 'turm', antwort: c.parts[0] };
    const farben = [c.cT, c.cW, c.cM].filter(f => f && FARBWORT[f]);
    if (farben.length) {
      const farbe = farben[Math.floor(r() * farben.length)];
      return { art: 'farbe', farbe, wort: FARBWORT[farbe], antwort: farbeZaehlen(c, farbe) };
    }
  }
  return { art: 'alle', antwort: c.total };
}
/** Wie viele Teile haben diese Farbe? (Dächer sind immer rot und zählen nicht mit.) */
export function farbeZaehlen(c, farbe) {
  return anordnen(c).teile.filter(t => t.farbe === farbe).length;
}

/**
 * Anordnung wie renderCastle im Prototyp, für beliebig viele Spalten: jedes Teil mit Lage (x, y, w, h), Farbe und
 * Bereich (Spalte von links, 0 …), in Zählreihenfolge (Spalte für Spalte, jeweils von unten nach oben).
 */
export function anordnen(c) {
  const rows = Math.max(...c.spalten.map(s => reihen(s.liste)));
  const gap = 6, midW = 2 * CELL - G, n = c.spalten.length;
  const H = Math.ceil(rows * CELL) + 36, groundY = H - 6;   // +36: Kopffreiheit für Zählplaketten
  const teile = [], spalten = [];
  let x = 12;
  c.spalten.forEach((sp, i) => {
    const w = sp.typ === 'mitte' ? midW : B, spiegeln = c.mirror && i > (n - 1) / 2;   // rechte Hälfte: Keile gespiegelt
    let rr = 0;
    for (const p of sp.liste) {
      const y = groundY - (rr + p.rows) * CELL + G, h = p.rows * CELL - G;
      // Hochkant-Bögen in Türmen und Mauern: links Öffnung nach rechts bei „zu“, rechts umgekehrt (flip = Öffnung rechts)
      const flip = p.t === 'bogenH' ? (i < (n - 1) / 2) === (c.boegen !== 'weg')
        : spiegeln && (p.t === 'keil' || p.t === 'keilV') ? !p.flip : p.flip;
      if (p.t === 'bogenPaar') {                     // zwei Teile nebeneinander, so breit wie die Mitte
        teile.push({ t: 'bogenH', x, y, w: B, h, flip: !!p.flip, farbe: sp.farbe, bereich: i },
          { t: 'bogenH', x: x + CELL, y, w: B, h, flip: !p.flip, farbe: sp.farbe, bereich: i });
        rr += p.rows; continue;
      }
      teile.push({ t: p.t, x, y, w, h, flip: !!flip, farbe: istDach(p.t) ? ROOF : sp.farbe, bereich: i });
      rr += p.rows;
    }
    spalten.push({ x, w, typ: sp.typ });
    x += w + (c.versteckt && i === c.verstecktAb - 1 ? 2 * gap : gap);   // „Versteckt“: breitere Lücke vor der dunklen Hälfte
  });
  return { W: x - gap + 12, H, groundY, teile, spalten };
}

/** Vier Antworten wie makeOptions im Prototyp: die richtige und nahe Nachbarn, alle mindestens 1. */
export function antworten(total, r = Math.random) {
  const set = new Set([total]);
  for (const c of shuffle([total + 1, total - 1, total + 2, total - 2, total + 3], r)) { if (set.size >= 4) break; if (c > 0) set.add(c); }
  while (set.size < 4) set.add(rand(6, 20, r));
  return shuffle([...set], r);
}

/* ---------- Speicher: gewählte Stufe und Statistik je Stufe (vorläufig statt Belohnung) ---------- */
export const STANDARD = { geloest: 0, gleichRichtig: 0, mitHilfe: 0, fehlversuche: 0 };
export const SPEICHER_STANDARD = { stufe: 0, eingabe: 'tippen', licht: 'ruhig', seite: 'rechts', stat: {} };
/** Nur nicht-negative ganze Zahlen übernehmen. */
export function statistikPruefen(z) {
  const aus = {};
  for (const k of Object.keys(STANDARD)) aus[k] = Number.isInteger(z?.[k]) && z[k] >= 0 ? z[k] : 0;
  return aus;
}
/** Gespeicherten Zustand prüfen: gültige Stufe, für jede Stufe eine saubere Statistik, sonst nichts. */
export function zustandPruefen(z) {
  const stufe = Number.isInteger(z?.stufe) && z.stufe >= 0 && z.stufe < STUFEN.length ? z.stufe : 0;
  const stat = {};
  for (const st of STUFEN) stat[st.id] = statistikPruefen(z?.stat && typeof z.stat === 'object' ? z.stat[st.id] : null);
  return { stufe, stat, eingabe: z?.eingabe === 'schreiben' ? 'schreiben' : 'tippen', licht: z?.licht === 'bewegt' ? 'bewegt' : 'ruhig', seite: z?.seite === 'links' ? 'links' : 'rechts' };
}
/** Eine Burg gelöst: gleich richtig nur ohne Fehlversuch und ohne „Zeig mir's“. */
export function geloestZaehlen(stat, { fehler, hilfe }) {
  stat.geloest++;
  if (hilfe) stat.mitHilfe++;
  if (!fehler && !hilfe) stat.gleichRichtig++;
  return stat;
}
