// Zehnerweg: Aufgaben, Lösungen, Tipps. Keine Zugriffe auf die Seite, damit es sich leicht prüfen lässt.
// Regeln: docs/zehnerweg.md

/** Felder, die das Kind ausfüllt, in Rechenreihenfolge. */
export const ORDER = ['part1', 'ten', 'part2', 'goal'];

const zufall = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));

/** Zahlenraum (Schalter für Erwachsene im „?“): nur bis 20, nur bis 100 oder beides gemischt. */
export const ZAHLENRAEUME = ['bis20', 'bis100', 'beides'];
/** Zahlenraum der nächsten Aufgabe: 20 oder 100 (bei „beides“ zufällig). */
export const raumFuer = (zahlenraum, rnd = Math.random) => (zahlenraum === 'bis100' ? 100 : zahlenraum === 'beides' ? (rnd() < 0.5 ? 20 : 100) : 20);

/**
 * Neue Aufgabe erzeugen.
 * Bis 20: Plus a 3–9, b 2–9, a + b > 10. Minus a 11–18, b 2–9, a − b < 10, a − 10 < b.
 * Bis 100: Plus a 11–98 (Einer 1–9), b 2–9, Einer + b > 10, a + b ≤ 99.
 *          Minus a 21–99 (Einer 1–8), b 2–9, b > Einer (es geht wirklich über den Zehner).
 * Das mittlere Kästchen ist der Zehner dazwischen (bis 20 immer die 10).
 * Nie zweimal hintereinander dieselbe Aufgabe.
 * @param {'plus'|'minus'|'mix'} modus
 * @param {{op:string,a:number,b:number}|null} vorige
 * @param {20|100} raum
 */
export function neueAufgabe(modus, vorige = null, rnd = Math.random, raum = 20) {
  const op = modus === 'mix' ? (rnd() < 0.5 ? 'plus' : 'minus') : (modus === 'minus' ? 'minus' : 'plus');
  const gleich = (a, b) => vorige && vorige.op === op && vorige.a === a && vorige.b === b;
  let a, b;
  if (raum === 100) {
    if (op === 'plus') { do { a = zufall(rnd, 11, 98); b = zufall(rnd, 2, 9); } while (a % 10 === 0 || a % 10 + b <= 10 || a + b > 99 || gleich(a, b)); }
    else { do { a = zufall(rnd, 21, 99); b = zufall(rnd, 2, 9); } while (a % 10 === 0 || a % 10 >= b || gleich(a, b)); }
  } else if (op === 'plus') { do { a = zufall(rnd, 3, 9); b = zufall(rnd, 2, 9); } while (a + b <= 10 || gleich(a, b)); }
  else { do { a = zufall(rnd, 11, 18); b = zufall(rnd, 2, 9); } while (a - b >= 10 || a - 10 >= b || gleich(a, b)); }
  const zehner = op === 'plus' ? Math.ceil(a / 10) * 10 : Math.floor(a / 10) * 10;
  const p1 = Math.abs(zehner - a);
  return { op, a, b, raum: raum === 100 ? 100 : 20, ans: { part1: p1, ten: zehner, part2: b - p1, goal: op === 'plus' ? a + b : a - b } };
}

export const zeichen = op => (op === 'plus' ? '+' : '−');

/** Tipp für ein Feld. Bis 20 genau die Sätze aus docs/zehnerweg.md, bis 100 mit dem Zehner statt der 10. */
export function tipp(t, id) {
  const { op, a, b, ans } = t, z = ans.ten, gross = z !== 10;
  if (op === 'plus') return {
    part1: gross ? `Wie viel fehlt von ${a} bis zur ${z}? Welche Zahl ist in die ${a % 10} verliebt?`
      : `Welche Zahl ist in die ${a} verliebt? Zusammen ergeben sie 10.`,
    ten: `${a} + ${ans.part1} = ? Dort kommst du nach dem ersten Schritt an.`,
    part2: `Zerlege die ${b}: ${ans.part1} und wie viel noch?`,
    goal: `Rechne jetzt ${z} + ${ans.part2}.`,
  }[id];
  return {
    part1: `Wie viel musst du von ${a} wegnehmen, um bei ${z} zu landen?`,
    ten: `${a} − ${ans.part1} = ? Dort kommst du nach dem ersten Schritt an.`,
    part2: `Zerlege die ${b}: ${ans.part1} und wie viel noch?`,
    goal: gross ? `${z} − ${ans.part2}: Welche Zahl ist in die ${ans.part2} verliebt? Sie kommt hinten ins Ergebnis.`
      : `10 − ${ans.part2}: Welche Zahl ist in die ${ans.part2} verliebt?`,
  }[id];
}

/** Das Feld mit dem Herz: Plus erster kleiner Kreis, Minus Ergebnis (zweiter Kreis + Ergebnis = 10). */
export const herzFeld = t => (t.op === 'plus' ? 'part1' : 'goal');

/**
 * Felder bewerten.
 * @param {object} t Aufgabe
 * @param {Record<string, number|null>} werte erkannte Werte je Feld
 */
export function bewerten(t, werte) {
  const richtig = [], falsch = [], leer = [];
  for (const id of ORDER) {
    const v = werte[id];
    if (v == null) leer.push(id);
    else if (v === t.ans[id]) richtig.push(id);
    else falsch.push(id);
  }
  return { richtig, falsch, leer, fertig: richtig.length === ORDER.length };
}
