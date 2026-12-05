// Schneckenparade: Regeln und Zustand. Keine Zugriffe auf die Seite, damit es sich leicht prüfen lässt.
// Regeln: docs/schneckenparade.md. Gespeichert unter "lernspiele:parade".
//
// Modell: Eine fertig geübte 5-Minuten-Runde bringt eine neue Schnecke (Durchhalten).
// Richtige Aufgaben bringen Salatblätter; 5 Blätter = eine Kopfbedeckung in der Hutschachtel (Richtigrechnen).
// Das Kind setzt Kopfbedeckungen im Garten selbst auf. Wie lange geübt wird, regelt die gemeinsame Lernzeit (lernzeit.js).

import { lesen, schreiben } from './speicher.js';

// Hausfarben für alle Kinder, zufällig verteilt: typische „Mädchen-“ und „Jungenfarben“ sind bewusst beide dabei
// (Entscheidung der Lehrkraft, siehe docs/schneckenparade.md). Reihenfolge wie im Regenbogen.
export const COLORS = {
  rot: { name: 'Rot', adj: 'rotem', fill: '#ff7a6b' }, orange: { name: 'Orange', adj: 'orangem', fill: '#ffad66' },
  gelb: { name: 'Gelb', adj: 'gelbem', fill: '#ffd447' }, gruen: { name: 'Grün', adj: 'grünem', fill: '#8fd45c' },
  blau: { name: 'Himmelblau', adj: 'himmelblauem', fill: '#7cc8ff' }, kobalt: { name: 'Dunkelblau', adj: 'dunkelblauem', fill: '#5b7cf0' },
  lila: { name: 'Lila', adj: 'lila', fill: '#b79bff' }, rosa: { name: 'Rosa', adj: 'rosa', fill: '#ff9ec4' },
};
// Frühere Hausfarben werden in alten Gärten umgewandelt
const FARB_UEBERNAHME = { mint: 'gruen' };
export const PATTERNS = { uni: 'Einfarbig', punkte: 'Punkte', streifen: 'Streifen', sterne: 'Sterne', herzen: 'Herzen', wellen: 'Wellen' };
// Normale Kopfbedeckungen (alle Aufgaben) und Fantasie-Hüte (fünftes Blatt aus einer Aufgabe bis 100, Zehnerweg).
// Beide liegen in derselben Hutschachtel; HATS enthält alle.
export const NORMALE_HUETE = {
  krone: 'Krone', zylinder: 'Zylinder', blumen: 'Blumenkranz', pirat: 'Piratenhut', zipfel: 'Zipfelmütze', party: 'Partyhut',
  schleife: 'Schleife', koch: 'Kochmütze', bommel: 'Bommelmütze', sonne: 'Sonnenhut', zauber: 'Zaubererhut',
  kapitaen: 'Kapitänsmütze', kopfhoerer: 'Kopfhörer', cowboy: 'Cowboyhut',
};
// „Mädchen-“ und „Jungensachen“ bewusst beide (Grundsatz 5)
export const FANTASIE_HUETE = {
  einhorn: 'Einhornhorn', feen: 'Feenflügel', diadem: 'Diadem', blaulicht: 'Blaulicht',
  bauhelm: 'Bauarbeiterhelm', ritter: 'Ritterhelm', antenne: 'Satellitenantenne', propeller: 'Propellermütze',
};
export const HATS = { ...NORMALE_HUETE, ...FANTASIE_HUETE };
const HAT_ART = {
  krone: 'einer', zylinder: 'einem', blumen: 'einem', pirat: 'einem', zipfel: 'einer', party: 'einem', schleife: 'einer',
  koch: 'einer', bommel: 'einer', sonne: 'einem', zauber: 'einem', kapitaen: 'einer', kopfhoerer: '', cowboy: 'einem',
  einhorn: 'einem', feen: '', diadem: 'einem', blaulicht: 'einem', bauhelm: 'einem', ritter: 'einem', antenne: 'einer', propeller: 'einer',
};
export const SPECIALS = { glitzer: 'Glitzerhaus', regenbogen: 'Regenbogenhaus', kaefer: 'Marienkäfer' };
export const DECO = { pilz: 'Pilz', blume: 'Blume', teich: 'Teich', bank: 'Bank', kanne: 'Gießkanne', hotel: 'Schneckenhotel' };
export const STAGES = ['Babyschnecke', 'Entdeckerschnecke', 'Abenteuerschnecke', 'Glitzerhaus'];
export const STAGES_KURZ = ['Baby', 'Entdecker', 'Abenteurer', 'Glitzer']; // für kleine Beschriftungen
const GROW = [0, 2, 5, 10];              // Ausflüge, ab denen die Stufe gilt
export const SCALE = [0.6, 0.78, 1, 1];  // Größe je Stufe
// Namen in drei Gruppen. Rosa und Lila bekommen nur Schnecken mit Mädchennamen (Kinder fanden „Karl mit rosa Haus“ falsch);
// Mädchennamen bekommen alle Farben, Jungen- und neutrale Namen alle außer Rosa und Lila (Entscheidung der Lehrkraft, 09.11.).
export const MAEDCHEN_NAMEN = ['Lotti', 'Frieda', 'Mia', 'Wilma', 'Ida', 'Greta', 'Lina', 'Pia', 'Rosi', 'Mila', 'Nele', 'Flora', 'Tilda', 'Edda', 'Ronja'];
export const JUNGEN_NAMEN = ['Paul', 'Kurt', 'Ole', 'Theo', 'Fritz', 'Emil', 'Bruno', 'Jonte', 'Anton', 'Hugo', 'Otto', 'Max', 'Leo', 'Moritz', 'Karl'];
export const NEUTRALE_NAMEN = ['Flitzi', 'Momo', 'Kiki', 'Toni'];
export const MAEDCHEN_FARBEN = ['rosa', 'lila'];
const NAMES = [...MAEDCHEN_NAMEN, ...JUNGEN_NAMEN, ...NEUTRALE_NAMEN];
/** Passt der Name zur Hausfarbe? (Grundname ohne angehängte Nummer, z. B. „Lotti 31“) */
export const namePasst = (name, color) => !MAEDCHEN_FARBEN.includes(color) || MAEDCHEN_NAMEN.includes(String(name).split(' ')[0]);
const KAEFER_NAMEN = ['Punkti', 'Kiki', 'Lulu'];
const SPIELE = ['zehnerweg', 'start'];

export const RUNDE_MS = 5 * 60 * 1000;
export const NACHSPIEL_MS = 3 * 60 * 1000; // so lange darf die angefangene Aufgabe nach Ablauf noch dauern
export const MAX_BEGLEITER = 3;
export const BLAETTER_PRO_HUT = 5;
export const MIN_RICHTIG = 2;      // so viele Aufgaben müssen in einer Runde richtig sein, damit es eine Schnecke gibt
export let FEHLT_BEVORZUGT = 0.2;  // Wahrscheinlichkeit, dass bewusst ein fehlendes Haus bzw. eine fehlende Kopfbedeckung kommt
export const setzeBevorzugt = w => { FEHLT_BEVORZUGT = w; }; // nur für Simulationen
const MAX_NAME = 20, MAX_TIERE = 3000, MAX_SCHACHTEL = 500;

export const stageOf = runs => GROW.filter(g => runs >= g).length - 1;

/** Heutiges Datum als YYYY-MM-DD in lokaler Zeit. */
export function heute(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Beschreibung für Sprechblase und Vorlesen, z. B. "Lotti mit gelbem Haus voller Punkte und einer Krone". */
export function describe(s) {
  if (s.special === 'kaefer') return `${s.name}, der Marienkäfer`;
  let t = `${s.name} mit ${COLORS[s.color].adj} Haus`;
  if (s.pattern !== 'uni') t += ` voller ${PATTERNS[s.pattern]}`;
  if (s.special === 'regenbogen') t = `${s.name} mit Regenbogenhaus`;
  if (s.hat) t += ` und ${HAT_ART[s.hat] ? HAT_ART[s.hat] + ' ' : ''}${HATS[s.hat]}`;
  return t;
}

/* ---------- Speichern und Prüfen ---------- */

const STANDARD = {
  garden: [], walkers: [], helfer: null, leaves: 0, hutschachtel: [], hueteGefunden: [], practiceDays: 0, lastPracticeDay: '',
  deco: [], newCount: 0, nextId: 1, runde: null,
};
// Felder älterer Spielstände, die beim Laden noch gelesen werden, um sie zu übernehmen
const ALT = { lastRoundDay: '', korb: [] };

const istId = v => Number.isInteger(v) && v > 0 && v < 1e9;
const istZahl = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
const istTag = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const hat = (obj, k) => Object.prototype.hasOwnProperty.call(obj, k);
const istHut = k => typeof k === 'string' && hat(HATS, k);

/** Eine gespeicherte Schnecke prüfen. Gibt eine saubere Kopie oder null zurück. */
export function pruefeSchnecke(s) {
  if (!s || typeof s !== 'object') return null;
  if (!istId(s.id) || typeof s.name !== 'string' || !s.name.trim()) return null;
  if (typeof s.color === 'string' && hat(FARB_UEBERNAHME, s.color)) s = { ...s, color: FARB_UEBERNAHME[s.color] };
  // Alte Gärten: Rosa oder Lila bei einem Jungen- oder neutralen Namen wird Rot bzw. Dunkelblau (Name bleibt)
  if (typeof s.color === 'string' && MAEDCHEN_FARBEN.includes(s.color) && !namePasst(s.name, s.color)) s = { ...s, color: s.color === 'rosa' ? 'rot' : 'kobalt' };
  if (!hat(COLORS, s.color) || !hat(PATTERNS, s.pattern)) return null;
  if (!(s.hat === null || istHut(s.hat))) return null;
  if (!(s.special === null || s.special === 'regenbogen' || s.special === 'kaefer')) return null;
  const runs = istZahl(s.runs, 100000) ? s.runs : 0;
  return {
    id: s.id, name: s.name.trim().slice(0, MAX_NAME), color: s.color, pattern: s.pattern, hat: s.special === 'kaefer' ? null : s.hat,
    special: s.special, runs, stage: s.special === 'kaefer' ? 0 : stageOf(runs),
    born: istTag(s.born) ? s.born : '', spiel: SPIELE.includes(s.spiel) ? s.spiel : '',
    ausflug: istTag(s.ausflug) ? s.ausflug : '',
  };
}

/** Den ganzen Zustand prüfen und bereinigen (auch alte Spielstände übernehmen). */
export function bereinigeZustand(roh, rnd = Math.random) {
  const z = { ...roh };
  const ids = new Set();
  z.garden = (Array.isArray(z.garden) ? z.garden : []).slice(0, MAX_TIERE).map(pruefeSchnecke)
    .filter(s => s && !ids.has(s.id) && ids.add(s.id));
  z.walkers = [...new Set((Array.isArray(z.walkers) ? z.walkers : []).filter(id => ids.has(id)))].slice(0, MAX_BEGLEITER);
  z.helfer = z.garden.some(t => t.id === z.helfer && t.special !== 'kaefer') ? z.helfer : null;
  z.leaves = istZahl(z.leaves, BLAETTER_PRO_HUT - 1) ? z.leaves : 0;
  z.hutschachtel = (Array.isArray(z.hutschachtel) ? z.hutschachtel : []).filter(istHut).slice(0, MAX_SCHACHTEL);
  z.hueteGefunden = Object.keys(HATS).filter(k => (Array.isArray(z.hueteGefunden) && z.hueteGefunden.includes(k)) || z.hutschachtel.includes(k) || z.garden.some(s => s.hat === k));
  z.practiceDays = istZahl(z.practiceDays, 100000) ? z.practiceDays : 0;
  z.lastPracticeDay = istTag(z.lastPracticeDay) ? z.lastPracticeDay : (istTag(z.lastRoundDay) ? z.lastRoundDay : '');
  z.deco = Object.keys(DECO).filter(k => Array.isArray(z.deco) && z.deco.includes(k));
  z.newCount = istZahl(z.newCount, 1e6) ? z.newCount : 0;
  const maxId = z.garden.reduce((m, s) => Math.max(m, s.id), 0);
  z.nextId = istId(z.nextId) && z.nextId > maxId ? z.nextId : maxId + 1;
  const r = z.runde;
  z.runde = r && typeof r === 'object' && Number.isFinite(r.ende) ? {
    ende: r.ende, tag: istTag(r.tag) ? r.tag : '',
    pause: Number.isFinite(r.pause) && r.pause >= 0 && r.pause <= 24 * 3600 * 1000 ? r.pause : null,
    begleiter: (Array.isArray(r.begleiter) ? r.begleiter : []).filter(id => ids.has(id)).slice(0, MAX_BEGLEITER),
    neu: (Array.isArray(r.neu) ? r.neu : []).filter(id => ids.has(id)).slice(0, 200),
    huete: (Array.isArray(r.huete) ? r.huete : []).filter(istHut).slice(0, 200),
    geloest: istZahl(r.geloest, 10000) ? r.geloest : 0,
    zeitUm: r.zeitUm === true,
  } : null;
  // Übernahme aus der vorigen Fassung: Schnecken aus dem Salatkorb schlüpfen jetzt
  const korb = Array.isArray(z.korb) ? z.korb.filter(k => typeof k === 'boolean').slice(0, 2) : [];
  for (let i = 0; i < korb.length; i++) {
    const s = neueSchnecke(z, rnd, z.lastPracticeDay || heute(), 'zehnerweg'); z.garden.push(s); z.newCount++;
  }
  delete z.korb; delete z.lastRoundDay; delete z.rundenHeute; delete z.neuHeute; delete z.neuHeuteTag; delete z.cleanLeaves;
  return z;
}

export function ladeParade(rnd = Math.random, tag = heute()) {
  // runde ist null oder ein Objekt; speicher.js prüft nur den Typ, darum hier {} als Muster und genaue Prüfung in bereinigeZustand
  let z = bereinigeZustand(lesen('parade', { ...STANDARD, ...ALT, runde: {} }), rnd);
  // Der Startgarten wird sofort gespeichert. Sonst würden die Schnecken (und ihre Namen) bei jedem Öffnen neu ausgelost,
  // bis zum ersten Spielzug etwas gespeichert wird.
  if (!z.garden.length) { z = startGarten(z, rnd, tag); speichereParade(z); }
  return z;
}
export const speichereParade = z => schreiben('parade', z);

/** Neuer Garten: eine Babyschnecke ohne Kopfbedeckung, die gleich mitläuft. Jede fertige Runde bringt die nächste. */
export function startGarten(z, rnd = Math.random, tag = heute()) {
  const n = { ...structuredClone(STANDARD), ...z, garden: [], walkers: [], helfer: null };
  const s = neueSchnecke(n, rnd, tag, 'start'); s.special = null; n.garden.push(s); n.walkers.push(s.id);
  return n;
}

/* ---------- Regeln ---------- */

const wahl = (rnd, a) => a[Math.floor(rnd() * a.length)];

/** Neue Babyschnecke ohne Kopfbedeckung. In 20 % der Fälle bewusst ein Haus, das im Sammelalbum fehlt. */
export function neueSchnecke(z, rnd = Math.random, tag = heute(), spiel = 'zehnerweg') {
  const vorhanden = new Set(z.garden.filter(s => !s.special).map(s => s.color + '|' + s.pattern));
  const frei = [];
  for (const c in COLORS) for (const p in PATTERNS) if (!vorhanden.has(c + '|' + p)) frei.push([c, p]);
  const [color, pattern] = frei.length && rnd() < FEHLT_BEVORZUGT ? wahl(rnd, frei) : [wahl(rnd, Object.keys(COLORS)), wahl(rnd, Object.keys(PATTERNS))];
  const special = rnd() < 1 / 15 ? 'regenbogen' : null;
  // Der Name richtet sich nach der Hausfarbe: Rosa und Lila nur mit Mädchennamen
  const passend = MAEDCHEN_FARBEN.includes(color) ? MAEDCHEN_NAMEN : NAMES;
  const benutzt = new Set(z.garden.map(s => s.name)); const freieNamen = passend.filter(n => !benutzt.has(n));
  const name = freieNamen.length ? wahl(rnd, freieNamen) : wahl(rnd, passend) + ' ' + (z.garden.length + 1);
  return { id: z.nextId++, name, color, pattern, hat: null, special, runs: 0, stage: 0, born: tag, spiel, ausflug: '' };
}

/** Neue Kopfbedeckung: zufällig, in 20 % der Fälle bewusst eine, die noch fehlt. Mit fantasie aus den Fantasie-Hüten. */
export function neuerHut(z, rnd = Math.random, fantasie = false) {
  const alle = Object.keys(fantasie ? FANTASIE_HUETE : NORMALE_HUETE);
  const fehlt = alle.filter(k => !z.hueteGefunden.includes(k));
  return wahl(rnd, fehlt.length && rnd() < FEHLT_BEVORZUGT ? fehlt : alle);
}

export const laeuft = z => !!z.runde;

/** Runde beginnen (ob heute noch Lernzeit da ist, prüft runde.js). Gibt true zurück, wenn eine Runde läuft. */
export function rundeStarten(z, jetzt = Date.now(), dauer = RUNDE_MS, tag = heute()) {
  if (z.runde) return true;
  z.runde = { ende: jetzt + dauer, pause: null, tag, begleiter: [...z.walkers], neu: [], huete: [], geloest: 0, zeitUm: false };
  return true;
}

export const restzeit = (z, jetzt = Date.now()) => (!z.runde ? 0 : z.runde.pause != null ? z.runde.pause : Math.max(0, z.runde.ende - jetzt));
export const pausiert = z => !!z.runde && z.runde.pause != null;

/** Uhr anhalten (nicht mehr, wenn die Zeit schon um ist). */
export function pausieren(z, jetzt = Date.now()) {
  const r = z.runde; if (!r || r.pause != null || r.zeitUm) return false;
  r.pause = Math.max(0, r.ende - jetzt); return true;
}
/** Uhr weiterlaufen lassen. Eine Runde vom Vortag zählt ab jetzt für heute. */
export function fortsetzen(z, jetzt = Date.now(), tag = heute()) {
  const r = z.runde; if (!r || r.pause == null) return false;
  r.ende = jetzt + r.pause; r.pause = null; r.tag = tag; return true;
}

/**
 * Richtige Aufgabe: ein Salatblatt. Bei 5 Blättern kommt eine Kopfbedeckung in die Hutschachtel.
 * Stammt das fünfte Blatt aus einer großen Aufgabe (Zehnerweg bis 100), ist es ein Fantasie-Hut.
 * @param {{gross?: boolean}} [o]
 * @returns {{hut: string|null}|null} null, wenn keine Runde läuft (freies Üben)
 */
export function richtig(z, rnd = Math.random, { gross = false } = {}) {
  if (!z.runde) return null;
  z.runde.geloest = (z.runde.geloest || 0) + 1;
  z.leaves++;
  let hut = null;
  if (z.leaves >= BLAETTER_PRO_HUT) {
    hut = neuerHut(z, rnd, gross);
    z.hutschachtel.push(hut);
    if (!z.hueteGefunden.includes(hut)) z.hueteGefunden.push(hut);
    z.runde.huete.push(hut);
    z.leaves = 0;
  }
  return { hut };
}

/** Falsche Aufgabe: kein Blatt, nichts geht verloren. */
export function falsch(z) { return !!z.runde; }

/**
 * Runde fertig (5 Minuten durchgehalten): eine neue Schnecke, jede 10. bringt einen Marienkäfer mit.
 * Begleiter von Anfang an zählen einen Ausflug (jede Schnecke höchstens einmal am Tag). Alle 5 Übungstage neue Deko.
 * @returns {{neu: object[], gewachsen: object[], deko: string|null, huete: string[]}}
 */
export function rundeBeenden(z, tag = heute(), rnd = Math.random) {
  const r = z.runde; if (!r) return { neu: [], gewachsen: [], deko: null, huete: [] };
  const rundenTag = r.tag || tag;
  // Zu wenig richtige Aufgaben (z. B. nur gemalt): keine Schnecke, kein Ausflug, kein Übungstag, keine Strafe.
  // Die Lernzeit ist schon gezählt, Kopfbedeckungen für Salatblätter bleiben.
  if ((r.geloest || 0) < MIN_RICHTIG) { z.runde = null; return { neu: [], gewachsen: [], deko: null, huete: [...r.huete], keineSchnecke: true }; }
  const neu = neueSchnecke(z, rnd, rundenTag, 'zehnerweg');
  z.garden.push(neu); r.neu.push(neu.id); z.newCount++;
  if (z.newCount % 10 === 0) {
    const kaefer = { id: z.nextId++, name: wahl(rnd, KAEFER_NAMEN), color: 'rot', pattern: 'uni', hat: null, special: 'kaefer', runs: 0, stage: 0, born: rundenTag, spiel: 'zehnerweg', ausflug: '' };
    z.garden.push(kaefer); r.neu.push(kaefer.id);
  }
  // Übungstage zählen jeden Tag nur einmal (nicht am Stück; Tage ohne Üben zählen einfach nicht)
  const neuerTag = z.lastPracticeDay !== rundenTag;
  if (neuerTag) { z.lastPracticeDay = rundenTag; z.practiceDays++; }
  z.runde = null;
  const byId = new Map(z.garden.map(s => [s.id, s]));
  const gewachsen = [];
  for (const id of r.begleiter) {
    const s = byId.get(id); if (!s || s.special === 'kaefer') continue;
    if (s.ausflug === rundenTag) continue; // jede Schnecke wächst höchstens einmal am Tag
    s.ausflug = rundenTag; s.runs++; const st = stageOf(s.runs);
    if (st > s.stage) { s.stage = st; gewachsen.push(s); }
  }
  let deko = null;
  if (neuerTag && z.practiceDays % 5 === 0) { const fehlt = Object.keys(DECO).filter(k => !z.deco.includes(k)); if (fehlt.length) { deko = fehlt[0]; z.deco.push(deko); } }
  return { neu: r.neu.map(id => byId.get(id)).filter(Boolean), gewachsen, deko, huete: [...r.huete] };
}

/** Begleiter an- oder abwählen (nicht während einer Runde). Bei mehr als 3 fällt der zuerst gewählte heraus. */
export function begleiterUmschalten(z, id) {
  if (z.runde || !z.garden.some(s => s.id === id)) return false;
  if (z.walkers.includes(id)) z.walkers = z.walkers.filter(x => x !== id);
  else { z.walkers.push(id); while (z.walkers.length > MAX_BEGLEITER) z.walkers.shift(); }
  return true;
}

/** Kopfbedeckung aus der Hutschachtel einer Schnecke aufsetzen; eine alte wandert zurück in die Schachtel. */
export function hutAufsetzen(z, hutKey, id) {
  const i = z.hutschachtel.indexOf(hutKey);
  const s = z.garden.find(x => x.id === id);
  if (i < 0 || !s || s.special === 'kaefer') return false;
  z.hutschachtel.splice(i, 1);
  if (s.hat) z.hutschachtel.push(s.hat);
  s.hat = hutKey;
  return true;
}
/** Kopfbedeckung abnehmen und zurück in die Schachtel legen. */
export function hutAbnehmen(z, id) {
  const s = z.garden.find(x => x.id === id);
  if (!s || !s.hat) return false;
  z.hutschachtel.push(s.hat); s.hat = null;
  return true;
}

/** Alle, die in dieser Runde (oder davor) mitlaufen: Begleiter, dann die Neuen dieser Runde. */
function mitlaeufer(z) {
  const ids = z.runde ? [...z.runde.begleiter, ...z.runde.neu] : [...z.walkers];
  const byId = new Map(z.garden.map(s => [s.id, s]));
  return ids.map(id => byId.get(id)).filter(Boolean);
}

/** Rechenhelfer: die gewählte Schnecke, sonst die erste Begleitschnecke (kein Marienkäfer). */
export function rechenhelfer(z) {
  return z.garden.find(s => s.id === z.helfer) || mitlaeufer(z).find(s => s.special !== 'kaefer') || null;
}

/** Rechenhelfer wählen (nur einer); dieselbe Schnecke nochmal nimmt die Wahl zurück. */
export function helferUmschalten(z, id) {
  const s = z.garden.find(x => x.id === id);
  if (!s || s.special === 'kaefer') return false;
  z.helfer = z.helfer === id ? null : id;
  return true;
}

/** Wer läuft gerade auf der Straße. Der Rechenhelfer fehlt dort, solange noch eine andere Schnecke läuft (sonst doppelt zu sehen). */
export function parade(z) {
  const alle = mitlaeufer(z);
  const h = rechenhelfer(z);
  return alle.length > 1 && h && alle.includes(h) ? alle.filter(s => s !== h) : alle;
}

/** Sammelalbum: was ist schon entdeckt? */
export function album(z) {
  const hatWert = (k, v) => z.garden.some(s => s[k] === v);
  const haeuser = {};
  for (const c in COLORS) for (const p in PATTERNS) haeuser[c + '|' + p] = `${COLORS[c].name}, ${PATTERNS[p]}`;
  const gruppen = [
    ['Häuser', haeuser, k => z.garden.some(s => !s.special && s.color + '|' + s.pattern === k)],
    ['Hüte', NORMALE_HUETE, k => z.hueteGefunden.includes(k)],
    // Erst sichtbar mit dem ersten Fantasie-Hut, damit Kinder ohne „bis 100“ keine unerreichbaren Felder sehen
    ...(Object.keys(FANTASIE_HUETE).some(k => z.hueteGefunden.includes(k)) ? [['Fantasie-Hüte', FANTASIE_HUETE, k => z.hueteGefunden.includes(k)]] : []),
    ['Besonderes', SPECIALS, k => (k === 'glitzer' ? z.garden.some(s => s.stage >= 3) : hatWert('special', k))],
    ['Garten-Deko', DECO, k => z.deco.includes(k)],
  ];
  return gruppen.map(([titel, dict, test]) => ({ titel, eintraege: Object.keys(dict).map(k => ({ key: k, name: dict[k], da: test(k) })) }));
}
