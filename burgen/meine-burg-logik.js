// „Meine Burg“: Belohnung der Burgen, ohne DOM (direkt in Node testbar). Regeln: docs/burgen.md („Belohnung: Meine Burg“).
// Eine fertige Runde mit mindestens 2 richtig gelösten Burgen = ein Bauwerk zum Aussuchen (Turm, Mauer oder Mittelteil).
// Nach 7 Bauwerken (einstellbar 5, 7, 10) ist die Burg fertig und eine neue beginnt.
import { PAL, HALB, SPEICHER_STANDARD, zustandPruefen as grundPruefen } from './burg-logik.js';
import { MIN_RICHTIG } from '../gemeinsam/parade-logik.js';
export { MIN_RICHTIG };

/** Die 12 Bauwerke: Aufbau von unten nach oben wie in burg-logik.js (t = Bauteil, rows = Reihen). */
export const BAUWERKE = [
  { art: 'spitzturm',    name: 'Spitzturm',    typ: 'turm',  liste: [{ t: 'wuerfel', rows: 1 }, { t: 'wuerfel', rows: 1 }, { t: 'wuerfel', rows: 1 }, { t: 'dach', rows: 1 }] },
  { art: 'rundturm',     name: 'Rundturm',     typ: 'turm',  liste: [{ t: 'zylinder', rows: 2 }, { t: 'wuerfel', rows: 1 }, { t: 'kugel', rows: 1 }] },
  { art: 'keilturm',     name: 'Keilturm',     typ: 'turm',  liste: [{ t: 'quaderV', rows: 2 }, { t: 'wuerfel', rows: 1 }, { t: 'keilV', rows: 2, flip: false }] },
  { art: 'hoher-turm',   name: 'Hoher Turm',   typ: 'turm',  liste: [{ t: 'wuerfel', rows: 1 }, { t: 'zylinder', rows: 2 }, { t: 'wuerfel', rows: 1 }, { t: 'wuerfel', rows: 1 }, { t: 'dach', rows: 1 }] },
  { art: 'bogenturm',    name: 'Bogenturm',    typ: 'turm',  liste: [{ t: 'bogenH', rows: 2 }, { t: 'wuerfel', rows: 1 }, { t: 'keil', rows: 1, flip: true }] },
  { art: 'mauer',        name: 'Mauer',        typ: 'mauer', liste: [{ t: 'wuerfel', rows: 1 }, { t: 'wuerfel', rows: 1 }] },
  { art: 'bogenmauer',   name: 'Bogenmauer',   typ: 'mauer', liste: [{ t: 'wuerfel', rows: 1 }, { t: 'bogenH', rows: 2 }] },
  { art: 'saeulenmauer', name: 'Säulenmauer',  typ: 'mauer', liste: [{ t: 'platteV', rows: 2 }, { t: 'wuerfel', rows: 1 }] },
  { art: 'tor',          name: 'Tor',          typ: 'mitte', liste: [{ t: 'bogen', rows: 1, flip: false }, { t: 'quaderH', rows: 1 }, { t: 'dachW', rows: 1 }] },
  { art: 'fensterhaus',  name: 'Fensterhaus',  typ: 'mitte', liste: [{ t: 'quaderH', rows: 1 }, { t: 'bogen', rows: 1, flip: true }, { t: 'quaderH', rows: 1 }, { t: 'keilW', rows: 1, flip: false }] },
  { art: 'bogenhalle',   name: 'Bogenhalle',   typ: 'mitte', liste: [{ t: 'quaderH', rows: 1 }, { t: 'bogenPaar', rows: 2, n: 2, flip: true }, { t: 'quaderH', rows: 1 }, { t: 'halbbogen', rows: HALB }] },
  { art: 'palast',       name: 'Palast',       typ: 'mitte', liste: [{ t: 'bogen', rows: 1, flip: false }, { t: 'quaderH', rows: 1 }, { t: 'platteH', rows: 0.5 }, { t: 'quaderH', rows: 1 }, { t: 'dachW', rows: 1 }] },
];
export const BAUWERK = Object.fromEntries(BAUWERKE.map(b => [b.art, b]));
/** Gruppen in der Reihenfolge des Angebots und des Albums. */
export const GRUPPEN = [
  { typ: 'turm', name: 'Türme' }, { typ: 'mauer', name: 'Mauern' }, { typ: 'mitte', name: 'Mitte' },
];
/** Farbnamen (für Vorlese-Hilfen). */
export const FARBNAME = { '#FF3D9A': 'rosa', '#22C973': 'grün', '#2E9BFF': 'blau', '#FFC400': 'gelb', '#FF6B1A': 'orange', '#00C8C8': 'türkis' };

export const BAUWERKE_WAHL = [5, 7, 10];
export const BAUWERKE_STANDARD = 7;
export const MAX_OFFEN = 20;          // so viele Bauwerke können höchstens auf das Aussuchen warten
export const MAX_FERTIG = 200;        // so viele fertige Burgen werden höchstens gespeichert

/** Muster für lesen('burgen', …): die Grundeinstellungen der Burgen und dazu „Meine Burg“ und die Runde. */
export const SPEICHER = { ...SPEICHER_STANDARD, bauwerkeProBurg: BAUWERKE_STANDARD, meineBurg: [], burgenFertig: [], offen: 0, angebot: [], runde: {} };

/* ---------- Prüfen ---------- */
/** Ein Bauwerk { art, farbe } nur mit bekannter Art und Farbe, sonst null. */
export function bauwerkPruefen(b) {
  if (!b || typeof b !== 'object' || !Object.prototype.hasOwnProperty.call(BAUWERK, b.art) || !PAL.includes(b.farbe)) return null;
  return { art: b.art, farbe: b.farbe };
}
const liste = (l, max) => (Array.isArray(l) ? l : []).map(bauwerkPruefen).filter(Boolean).slice(0, max);

const TAG = /^\d{4}-\d{2}-\d{2}$/;
/** Gespeicherte Runde prüfen: null oder { ende, tag, pause, zeitUm, geloest }. */
export function rundePruefen(r) {
  if (!r || typeof r !== 'object' || !Number.isFinite(r.ende)) return null;
  return {
    ende: r.ende, tag: typeof r.tag === 'string' && TAG.test(r.tag) ? r.tag : '',
    pause: Number.isFinite(r.pause) && r.pause >= 0 && r.pause <= 24 * 3600 * 1000 ? r.pause : null,
    zeitUm: r.zeitUm === true,
    geloest: Number.isInteger(r.geloest) && r.geloest >= 0 && r.geloest <= 1000 ? r.geloest : 0,
  };
}

/** Den ganzen gespeicherten Burgen-Zustand prüfen (Einstellungen, Statistik, Meine Burg, Runde). */
export function zustandPruefen(z, r = Math.random) {
  const aus = grundPruefen(z);
  aus.bauwerkeProBurg = BAUWERKE_WAHL.includes(z?.bauwerkeProBurg) ? z.bauwerkeProBurg : BAUWERKE_STANDARD;
  aus.meineBurg = liste(z?.meineBurg, Math.max(...BAUWERKE_WAHL) - 1);
  aus.burgenFertig = (Array.isArray(z?.burgenFertig) ? z.burgenFertig : []).map(b => liste(b, Math.max(...BAUWERKE_WAHL)))
    .filter(b => b.length >= Math.min(...BAUWERKE_WAHL)).slice(-MAX_FERTIG);
  aus.offen = Number.isInteger(z?.offen) && z.offen > 0 ? Math.min(MAX_OFFEN, z.offen) : 0;
  aus.angebot = liste(z?.angebot, 3);
  if (aus.offen > 0 && aus.angebot.length !== 3) aus.angebot = angebotErstellen(aus, r);
  if (!aus.offen) aus.angebot = [];
  aus.runde = rundePruefen(z?.runde);
  aus.walkers = [];                   // gemeinsam/runde.js erwartet das Feld (Begleiter gibt es nur bei den Schnecken)
  return aus;
}

/* ---------- Angebot und Aussuchen ---------- */
/** Arten, die das Kind schon gebaut hat (angefangene und fertige Burgen). */
export function gefundeneArten(z) {
  return new Set([...z.meineBurg, ...z.burgenFertig.flat()].map(b => b.art));
}
const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Drei Bauwerke zur Wahl: ein Turm, eine Mauer, ein Mittelteil, drei verschiedene Farben; bevorzugt, was im Album fehlt. */
export function angebotErstellen(z, r = Math.random) {
  const da = gefundeneArten(z), farben = shuffle(PAL, r);
  return GRUPPEN.map((g, i) => {
    const alle = BAUWERKE.filter(b => b.typ === g.typ), fehlt = alle.filter(b => !da.has(b.art));
    const aus = fehlt.length ? fehlt : alle;
    return { art: aus[Math.floor(r() * aus.length)].art, farbe: farben[i] };
  });
}

/**
 * Das Kind wählt Bauwerk Nummer i aus dem Angebot. Verändert den Zustand.
 * Ergebnis: null (nichts zu wählen) oder { bauwerk, neu (neu im Album), fertig (Burg ist jetzt fertig), burg (die Bauwerke dieser Burg) }.
 */
export function waehlen(z, i, r = Math.random) {
  const b = z.offen > 0 ? bauwerkPruefen(z.angebot[i]) : null;
  if (!b) return null;
  const neu = !gefundeneArten(z).has(b.art);
  z.meineBurg.push(b);
  const burg = z.meineBurg.slice();
  const fertig = z.meineBurg.length >= z.bauwerkeProBurg;
  if (fertig) {
    z.burgenFertig.push(burg);
    if (z.burgenFertig.length > MAX_FERTIG) z.burgenFertig.shift();
    z.meineBurg = [];
  }
  z.offen--;
  z.angebot = z.offen > 0 ? angebotErstellen(z, r) : [];
  return { bauwerk: b, neu, fertig, burg };
}

/* ---------- Runde (für gemeinsam/runde.js) ---------- */
/** Eine Burg richtig gelöst: zählt für die Runde, wenn eine läuft. */
export function geloestInRunde(z) { if (z.runde) z.runde.geloest = (z.runde.geloest || 0) + 1; }

/** Runde fertig. Mit mindestens 2 richtigen Burgen gibt es ein Bauwerk zum Aussuchen. Ergebnis: { geloest, bauwerk }. */
export function rundeBeendenBurg(z, r = Math.random) {
  const geloest = z.runde ? z.runde.geloest || 0 : 0;
  z.runde = null;
  if (geloest < MIN_RICHTIG) return { geloest, bauwerk: false };
  z.offen = Math.min(MAX_OFFEN, z.offen + 1);
  if (z.angebot.length !== 3) z.angebot = angebotErstellen(z, r);
  return { geloest, bauwerk: true };
}

/** Wie viele Bauwerke fehlen der angefangenen Burg noch? */
export const nochBauwerke = z => Math.max(1, z.bauwerkeProBurg - z.meineBurg.length);

/** Eine Burg aus Bauwerken als „Burg“ für anordnen() aus burg-logik.js (von links nach rechts). */
export function burgAusBauwerken(bauwerke) {
  const spalten = bauwerke.map(b => ({ typ: BAUWERK[b.art].typ, liste: BAUWERK[b.art].liste, farbe: b.farbe }));
  return { spalten, mirror: false, versteckt: false, verstecktAb: -1, boegen: 'zu' };
}
