// Numi: Aufgaben, Stufen, Tipps, Lernstand, Freunde und Speicher-Prüfung (ohne DOM, direkt testbar).
// Aufgaben, Stufen, Tipps und Freunde sind unverändert aus dem Numi-Repository (app.js) übernommen.
// Neu: Speicher lernspiele:numi über gemeinsam/speicher.js (STANDARD + numiPruefen), Sterne nur während einer Runde.

export const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
export const shuffle = arr => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const pickFn = arr => arr[Math.floor(Math.random() * arr.length)];
const countTrue = a => a.filter(Boolean).length;

export function makeOptions(answer, max) {
  const set = new Set([answer]);
  const near = shuffle([answer - 1, answer + 1, answer - 2, answer + 2, answer + 10, answer - 10, answer + 3]);
  for (const c of near) {
    if (set.size >= 4) break;
    if (c >= 0 && c <= max && c !== answer) set.add(c);
  }
  while (set.size < 4) {
    const c = rand(0, max);
    if (c !== answer) set.add(c);
  }
  return shuffle([...set]);
}

/* ---------- Aufgaben je Stufe ---------- */
const gP10 = () => { const a = rand(1, 9), b = rand(1, 10 - a); return { a, b, op: '+', answer: a + b }; };
const gM10 = () => { const a = rand(2, 10), b = rand(1, a - 1); return { a, b, op: '-', answer: a - b }; };
const gP20 = () => { const a = rand(10, 17), oa = a % 10, b = rand(1, 9 - oa); return { a, b, op: '+', answer: a + b }; };
const gM20 = () => { const a = rand(11, 19), oa = a % 10, b = rand(1, oa); return { a, b, op: '-', answer: a - b }; };
const gP20Z = () => {
  let a, b;
  do { a = rand(2, 9); b = rand(2, 9); } while (a + b < 11 || a + b > 18);
  return { a, b, op: '+', answer: a + b };
};
const gM20Z = () => {
  let a, b, r;
  do { r = rand(1, 9); b = rand(2, 9); a = r + b; } while (a < 11 || a > 20);
  return { a, b, op: '-', answer: a - b };
};

export const STAGES = [
  { id: 'p10', n: 1, name: 'Plus bis 10', icon: '➕', max: 10, gen: gP10 },
  { id: 'm10', n: 2, name: 'Minus bis 10', icon: '➖', max: 10, gen: gM10 },
  { id: 'pm10', n: 3, name: 'Plus & Minus bis 10', icon: '🔀', max: 10, gen: () => pickFn([gP10, gM10])() },
  { id: 'p20', n: 4, name: 'Plus bis 20 (ohne Übergang)', icon: '➕', max: 20, gen: gP20 },
  { id: 'm20', n: 5, name: 'Minus bis 20 (ohne Übergang)', icon: '➖', max: 20, gen: gM20 },
  { id: 'p20z', n: 6, name: 'Plus über den Zehner', icon: '➕', max: 20, gen: gP20Z },
  { id: 'm20z', n: 7, name: 'Minus über den Zehner', icon: '➖', max: 20, gen: gM20Z },
  { id: 'pm20z', n: 8, name: 'Plus & Minus mit Übergang', icon: '🔀', max: 20, gen: () => pickFn([gP20Z, gM20Z])() },
  { id: 'pm20', n: 9, name: 'Alles gemischt bis 20', icon: '🎲', max: 20, gen: () => pickFn([gP10, gM10, gP20, gM20, gP20Z, gM20Z])() },
];
export const stageById = id => STAGES.find(s => s.id === id);
export const achievementText = i => {
  if (i < STAGES.length) return `Stufe geschafft: ${STAGES[i].name} ✓`;
  return ['Alles bis 10 geschafft!', 'Ohne Übergang geschafft!', 'Heft komplett!'][i - STAGES.length];
};

export function fmtDuration(sec) {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
export function fmtDay(ts, now = new Date()) {
  const d = new Date(ts);
  const midnight = t => new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime();
  const days = Math.round((midnight(now) - midnight(d)) / 86400000);
  if (days === 0) return 'Heute';
  if (days === 1) return 'Gestern';
  return d.toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
}

export const makeProblem = stage => {
  const base = stage.gen();
  return { ...base, max: stage.max, options: makeOptions(base.answer, stage.max) };
};

/** Tipp zur Aufgabe, verrät nie das Ergebnis. */
export function getHint(p) {
  const { a, b, op } = p;
  if (op === '+') {
    if (a + b === 10) return `Verliebte Zahlen! ${a} und ${b} ergeben zusammen die 10.`;
    if (a === b) return `Das ist ein Doppel: ${a} + ${a}.`;
    // Zehner vollmachen – nur bei echtem Einer-Übergang (beide < 10)
    if (a + b > 10 && a < 10 && b < 10) {
      const big = Math.max(a, b), small = Math.min(a, b);
      const toTen = 10 - big, rest = small - toTen;
      return `Mach erst die 10 voll: ${big} braucht noch ${toTen}. Zerlege die ${small} in ${toTen} und ${rest}. Dann 10 und noch ${rest}.`;
    }
    if (b > a) return `Tausch-Trick: ${b} + ${a} ist genauso viel. Zähl ab ${b} noch ${a} weiter.`;
    return `Zähl ab ${a} noch ${b} weiter.`;
  }
  if (a === 2 * b) return `Denk ans Doppel: ${b} + ${b} = ${a}.`;
  if (a - b <= 3) return `Ergänzen: Zähl von ${b} hinauf bis ${a}. Wie viele Schritte sind das?`;
  if (a > 10 && a % 10 < b) {
    const down = a - 10, rest = b - down;
    return `Geh erst zur 10: ${a} − ${down} = 10. Dann noch ${rest} weniger.`;
  }
  return `Nimm ${b} von ${a} weg.`;
}

/* ---------- Lernstand je Stufe und Freunde ---------- */
export const MIN_TOTAL = 25, WINDOW = 20, NEED = 16, GOLD_STREAK = 10;
export const blankStat = () => ({ att: 0, ok: 0, recent: [], streakBest: 0, mastered: false, gold: false });
export const stat = (save, id) => save.stages[id] || blankStat();

export function updateStageStat(st, firstTry, newStreak) {
  const att = st.att + 1;
  const ok = st.ok + (firstTry ? 1 : 0);
  const recent = [...st.recent, firstTry].slice(-WINDOW);
  const streakBest = Math.max(st.streakBest, newStreak);
  const mastered = st.mastered || (att >= MIN_TOTAL && countTrue(recent) >= NEED);
  const gold = st.gold || streakBest >= GOLD_STREAK;
  return { att, ok, recent, streakBest, mastered, gold };
}

/** Indizes der freigeschalteten Freunde (CREATURES): eine pro gemeisterter Stufe, dazu drei Sammel-Freunde. */
export function computeUnlocked(stages) {
  const u = [];
  STAGES.forEach((s, i) => { if (stages[s.id] && stages[s.id].mastered) u.push(i); });
  const m = id => stages[id] && stages[id].mastered;
  if (m('p10') && m('m10') && m('pm10')) u.push(9);
  if (m('p20') && m('m20')) u.push(10);
  if (STAGES.every(s => stages[s.id] && stages[s.id].mastered)) u.push(11);
  return u;
}
export function recommendedStage(stages) {
  const first = STAGES.find(s => !(stages[s.id] && stages[s.id].mastered));
  return first ? first.id : 'pm20';
}

export const CREATURES = [
  { name: 'Blubbi', c1: '#FF8FAB', c2: '#FF5C8A', horn: false, eyes: 2 },
  { name: 'Wuschel', c1: '#7C5CDC', c2: '#5B3FB8', horn: true, eyes: 2 },
  { name: 'Kringel', c1: '#4ECDC4', c2: '#2FA39B', horn: false, eyes: 3 },
  { name: 'Pompon', c1: '#FFC93C', c2: '#F2A900', horn: true, eyes: 2 },
  { name: 'Tapsi', c1: '#5AB2FF', c2: '#2E86DE', horn: false, eyes: 2 },
  { name: 'Hops', c1: '#A0E548', c2: '#6FB52B', horn: true, eyes: 3 },
  { name: 'Glibsi', c1: '#FF6B6B', c2: '#E04848', horn: false, eyes: 2 },
  { name: 'Funki', c1: '#C77DFF', c2: '#9B4DEB', horn: true, eyes: 2 },
  { name: 'Knuddel', c1: '#FFB07C', c2: '#F08A4B', horn: false, eyes: 3 },
  { name: 'Sternchen', c1: '#FFD93D', c2: '#F2A900', horn: true, eyes: 2 },
  { name: 'Mümmel', c1: '#56D9C0', c2: '#26B49A', horn: true, eyes: 2 },
  { name: 'Schimmer', c1: '#9B8CFF', c2: '#6C5CE7', horn: false, eyes: 3 },
];

/* ---------- Speicher lernspiele:numi ---------- */
// Muster für lesen('numi', …). Objekt-Felder ({}) sind nur Typ-Muster; numiPruefen prüft sie genau.
export const STANDARD = { stars: 0, stages: {}, last: {}, best: 0, history: [], ton: true, eingabe: 'tippen', runde: {} };
export const MAX_STERNE = 1_000_000;
export const MAX_VERLAUF = 10;
const int = (x, max) => (Number.isInteger(x) && x >= 0 && x <= max ? x : 0);
const eigen = (o, k) => !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);

function statPruefen(st) {
  if (!st || typeof st !== 'object' || Array.isArray(st)) return null;
  const att = int(st.att, 1e6);
  return {
    att, ok: Math.min(att, int(st.ok, 1e6)),
    recent: Array.isArray(st.recent) ? st.recent.filter(x => typeof x === 'boolean').slice(-WINDOW) : [],
    streakBest: int(st.streakBest, 1e6), mastered: st.mastered === true, gold: st.gold === true,
  };
}

const TAG = /^\d{4}-\d{2}-\d{2}$/;
/** Gespeicherte Runde prüfen: null oder { ende, tag, pause, zeitUm, sterne, aufgaben }. */
export function rundePruefen(r) {
  if (!r || typeof r !== 'object' || !Number.isFinite(r.ende)) return null;
  return {
    ende: r.ende, tag: typeof r.tag === 'string' && TAG.test(r.tag) ? r.tag : '',
    pause: Number.isFinite(r.pause) && r.pause >= 0 && r.pause <= 24 * 3600 * 1000 ? r.pause : null,
    zeitUm: r.zeitUm === true, sterne: int(r.sterne, 100_000), aufgaben: int(r.aufgaben, 100_000),
  };
}

/** Zustand aus dem Speicher prüfen und bereinigen (nur bekannte Stufen, Zahlen begrenzt, höchstens 10 Übungen). */
export function numiPruefen(z) {
  z = z && typeof z === 'object' ? z : {};
  const stages = {};
  for (const s of STAGES) {
    const st = eigen(z.stages, s.id) ? statPruefen(z.stages[s.id]) : null;
    if (st) stages[s.id] = st;
  }
  const l = z.last;
  const last = l && typeof l === 'object' && Number.isInteger(l.done) && l.done >= 0
    ? { done: int(l.done, 100_000), correct: Math.min(int(l.done, 100_000), int(l.correct, 100_000)) } : null;
  const history = (Array.isArray(z.history) ? z.history : []).filter(h => h && typeof h === 'object'
    && Number.isFinite(h.ts) && h.ts > 0 && stageById(h.stageId)).slice(0, MAX_VERLAUF).map(h => {
    const done = int(h.done, 100_000);
    return { ts: h.ts, stageId: h.stageId, done, correct: Math.min(done, int(h.correct, 100_000)), durationSec: int(h.durationSec, 86_400) };
  });
  return {
    stars: int(z.stars, MAX_STERNE), stages, last, best: int(z.best, 100_000), history, ton: z.ton !== false,
    eingabe: z.eingabe === 'schreiben' ? 'schreiben' : 'tippen',   // Antwort tippen oder schreiben (Erwachsene stellen ein)
    runde: rundePruefen(z.runde),
    walkers: [],   // gemeinsam/runde.js erwartet das Feld (Begleiter gibt es nur bei den Schnecken)
  };
}

/* ---------- Runde (für gemeinsam/runde.js) ---------- */
/**
 * Richtige Aufgabe: Sterne gibt es nur, solange eine Runde läuft (danach freies Üben ohne Sterne).
 * 1 Stern, bei jeder 5. sauberen Aufgabe in Folge 5 Extra-Sterne. Verändert den Zustand.
 * @returns {{sterne:number, bonus:number}}
 */
export function sterneVergeben(z, sauber, serie) {
  if (!z.runde) return { sterne: 0, bonus: 0 };
  const bonus = sauber && serie > 0 && serie % 5 === 0 ? 5 : 0;
  const n = 1 + bonus;
  z.stars = Math.min(MAX_STERNE, z.stars + n);
  z.runde.sterne = (z.runde.sterne || 0) + n;
  z.runde.aufgaben = (z.runde.aufgaben || 0) + 1;
  return { sterne: n, bonus };
}

/** Runde fertig. Ergebnis: Sterne und gelöste Aufgaben dieser Runde. Keine Schnecke (eigene Spielwelt). */
export function rundeBeendenNumi(z) {
  const r = z.runde;
  z.runde = null;
  return { sterne: r ? r.sterne || 0 : 0, aufgaben: r ? r.aufgaben || 0 : 0 };
}

/** Einträge für „Letzte Übungen“ (neueste zuerst, höchstens 10). */
export function verlaufEintragen(z, eintrag) {
  if (!(eintrag.done > 0)) return;
  z.history = [eintrag, ...z.history].slice(0, MAX_VERLAUF);
}
