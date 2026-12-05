// „Meine Burg“: Belohnung der Burgen, ohne DOM (direkt in Node testbar). Regeln: docs/burgen.md („Belohnung: Meine Burg“).
// Richtigrechnen: alle 2 richtigen Burgen (einstellbar 1, 2, 3) ein Bauteil, 10 Bauteile = fertige Burg.
// Durchhalten: eine fertige Runde mit mindestens 2 richtigen Burgen = ein Schmuckstück zum Aussuchen (Schatztruhe).
import { SPEICHER_STANDARD, zustandPruefen as grundPruefen } from './burg-logik.js';
import { MIN_RICHTIG } from '../gemeinsam/parade-logik.js';
export { MIN_RICHTIG };

export const FORMEN = [
  { id: 'schloss', name: 'Märchenschloss', akk: 'ein Märchenschloss' },
  { id: 'ritter', name: 'Ritterburg', akk: 'eine Ritterburg' },
  { id: 'wasser', name: 'Wasserburg', akk: 'eine Wasserburg' },
];
export const FORM = Object.fromEntries(FORMEN.map(f => [f.id, f]));
/** Material = Stufe (wie bei den Amuletten): Klein, Groß, Ungleich, Versteckt. */
export const MATERIALIEN = [
  { id: 'sandstein', name: 'Sandstein' },
  { id: 'backstein', name: 'Backstein' },
  { id: 'marmor', name: 'Marmor' },
  { id: 'kristall', name: 'Kristall' },
];
export const MATERIAL = Object.fromEntries(MATERIALIEN.map(m => [m.id, m]));
export const materialDerStufe = stufe => (MATERIALIEN[stufe] || MATERIALIEN[0]).id;
export const DACHFARBEN = ['rosa', 'blau', 'lila', 'gruen', 'rot', 'orange'];

/** Die 10 Bauteile in Bau-Reihenfolge (das neunte heißt beim Märchenschloss „Dächer“). */
export const TEILE = ['Hügel', 'Mauer', 'Turm links', 'Turm rechts', 'Tor', 'Zinnen', 'Bergfried', 'Fenster', 'Turmzinnen', 'Spitzen'];
export const ANZAHL_TEILE = TEILE.length;
export const teilName = (form, i) => (i === 0 && form === 'wasser' ? 'Wassergraben' : i === 8 && form === 'schloss' ? 'Dächer' : TEILE[i]);

export const SCHMUCK_GRUPPEN = [
  { id: 'fahne', name: 'Fahnen' }, { id: 'tier', name: 'Tiere' }, { id: 'fantasie', name: 'Fantasie' },
];
export const SCHMUCK = [
  { id: 'fahne-herz', gruppe: 'fahne', name: 'Herzfahne' },
  { id: 'fahne-stern', gruppe: 'fahne', name: 'Sternfahne' },
  { id: 'fahne-streifen', gruppe: 'fahne', name: 'Streifenfahne' },
  { id: 'fahne-mond', gruppe: 'fahne', name: 'Mondfahne' },
  { id: 'katze', gruppe: 'tier', name: 'Katze' },
  { id: 'eule', gruppe: 'tier', name: 'Eule' },
  { id: 'rabe', gruppe: 'tier', name: 'Rabe' },
  { id: 'drache', gruppe: 'tier', name: 'Kleiner Drache' },
  { id: 'regenbogen', gruppe: 'fantasie', name: 'Regenbogen' },
  { id: 'zauberkugel', gruppe: 'fantasie', name: 'Zauberkugel' },
  { id: 'gluehwuermchen', gruppe: 'fantasie', name: 'Glühwürmchen' },
  { id: 'mond', gruppe: 'fantasie', name: 'Mond und Sterne' },
];
export const SCHMUCK_INFO = Object.fromEntries(SCHMUCK.map(s => [s.id, s]));

export const SCHRITTE_WAHL = [1, 2, 3];
export const SCHRITTE_STANDARD = 2;
export const MAX_OFFEN = 20;          // so viele Schmuckstücke können höchstens auf das Aussuchen warten
export const MAX_FERTIG = 200;        // so viele fertige Burgen werden höchstens gespeichert

/** Muster für lesen('burgen', …): die Grundeinstellungen der Burgen und dazu „Meine Burg“ und die Runde. */
export const SPEICHER = { ...SPEICHER_STANDARD, schritteProTeil: SCHRITTE_STANDARD, fortschritt: 0, burg: {}, burgenFertig: [], burgWahl: [],
  truhe: [], schmuckOffen: 0, schmuckAngebot: [], runde: {} };

/* ---------- Prüfen ---------- */
const hat = (obj, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(obj, k);
const istSchmuck = (id, gruppe) => hat(SCHMUCK_INFO, id) && (!gruppe || SCHMUCK_INFO[id].gruppe === gruppe);
/** Schmuck an einer Burg: je Gruppe ein bekanntes Stück oder ''. */
export function schmuckPruefen(s) {
  const aus = {};
  for (const g of SCHMUCK_GRUPPEN) aus[g.id] = s && istSchmuck(s[g.id], g.id) ? s[g.id] : '';
  return aus;
}
/** Eine Burg { form, material, dach, schmuck } (angefangen: dazu teile 0–9), sonst null. */
export function burgPruefen(b, angefangen = false) {
  // Bei der angefangenen Burg kommt das Material ohnehin aus der Stufe: ein kaputtes Material kostet keine Bauteile
  if (!b || typeof b !== 'object' || !hat(FORM, b.form) || !DACHFARBEN.includes(b.dach) || (!angefangen && !hat(MATERIAL, b.material))) return null;
  const aus = { form: b.form, material: hat(MATERIAL, b.material) ? b.material : MATERIALIEN[0].id, dach: b.dach, schmuck: schmuckPruefen(b.schmuck) };
  if (angefangen) aus.teile = Number.isInteger(b.teile) && b.teile >= 0 && b.teile < ANZAHL_TEILE ? b.teile : 0;
  return aus;
}
const wahlPruefen = w => (w && hat(FORM, w.form) && DACHFARBEN.includes(w.dach) ? { form: w.form, dach: w.dach } : null);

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
  aus.schritteProTeil = SCHRITTE_WAHL.includes(z?.schritteProTeil) ? z.schritteProTeil : SCHRITTE_STANDARD;
  aus.fortschritt = Number.isInteger(z?.fortschritt) && z.fortschritt >= 0 ? Math.min(z.fortschritt, aus.schritteProTeil - 1) : 0;
  aus.burgenFertig = (Array.isArray(z?.burgenFertig) ? z.burgenFertig : []).map(b => burgPruefen(b)).filter(Boolean).slice(-MAX_FERTIG);
  aus.truhe = [...new Set((Array.isArray(z?.truhe) ? z.truhe : []).filter(id => istSchmuck(id)))];
  aus.burgWahl = (Array.isArray(z?.burgWahl) ? z.burgWahl : []).map(wahlPruefen).filter(Boolean);
  if (aus.burgWahl.length !== 3) aus.burgWahl = [];
  aus.burg = burgPruefen(z?.burg, true);
  if (!aus.burg) {                       // noch keine Burg (erster Besuch) oder kaputt: neue Burg, das Kind sucht die Form aus
    aus.burg = { form: 'schloss', material: 'sandstein', dach: 'rosa', teile: 0, schmuck: schmuckPruefen(null) };
    aus.burgWahl = burgAngebot(r);
  }
  // Schmuck an der Burg nur aus der Truhe; das angefangene Material folgt der Stufe
  for (const g of SCHMUCK_GRUPPEN) if (!aus.truhe.includes(aus.burg.schmuck[g.id])) aus.burg.schmuck[g.id] = '';
  aus.burg.material = materialDerStufe(aus.stufe);
  aus.schmuckOffen = Number.isInteger(z?.schmuckOffen) && z.schmuckOffen > 0 ? Math.min(MAX_OFFEN, z.schmuckOffen) : 0;
  aus.schmuckAngebot = (Array.isArray(z?.schmuckAngebot) ? z.schmuckAngebot : []).filter(id => istSchmuck(id));
  if (aus.schmuckAngebot.length !== 3 || SCHMUCK_GRUPPEN.some((g, i) => SCHMUCK_INFO[aus.schmuckAngebot[i]].gruppe !== g.id)) aus.schmuckAngebot = [];
  if (aus.schmuckOffen > 0 && !aus.schmuckAngebot.length) aus.schmuckAngebot = schmuckAngebotErstellen(aus, r);
  if (!aus.schmuckOffen) aus.schmuckAngebot = [];
  aus.runde = rundePruefen(z?.runde);
  aus.walkers = [];                   // gemeinsam/runde.js erwartet das Feld (Begleiter gibt es nur bei den Schnecken)
  return aus;
}

/* ---------- Angebote ---------- */
const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Drei Burgen zur Wahl: jede Form einmal, drei verschiedene Dachfarben. */
export function burgAngebot(r = Math.random) {
  const farben = shuffle(DACHFARBEN, r);
  return FORMEN.map((f, i) => ({ form: f.id, dach: farben[i] }));
}
/** Drei Schmuckstücke zur Wahl: eine Fahne, ein Tier, etwas Fantasie; bevorzugt, was noch nicht in der Truhe ist. */
export function schmuckAngebotErstellen(z, r = Math.random) {
  return SCHMUCK_GRUPPEN.map(g => {
    const alle = SCHMUCK.filter(s => s.gruppe === g.id), fehlt = alle.filter(s => !z.truhe.includes(s.id));
    const aus = fehlt.length ? fehlt : alle;
    return aus[Math.floor(r() * aus.length)].id;
  });
}

/* ---------- Aussuchen ---------- */
/** Das Kind wählt die Burg Nummer i (Form und Dachfarbe). Die angefangenen Bauteile bleiben. */
export function burgWaehlen(z, i) {
  const w = z.burgWahl[i];
  if (!w) return null;
  z.burg.form = w.form; z.burg.dach = w.dach;
  z.burgWahl = [];
  return w;
}
/** Das Kind wählt Schmuckstück Nummer i: kommt in die Truhe und an die Burg. Ergebnis: null oder { id, neu }. */
export function schmuckWaehlen(z, i, r = Math.random) {
  const id = z.schmuckOffen > 0 ? z.schmuckAngebot[i] : null;
  if (!istSchmuck(id)) return null;
  const neu = !z.truhe.includes(id);
  if (neu) z.truhe.push(id);
  z.burg.schmuck[SCHMUCK_INFO[id].gruppe] = id;
  z.schmuckOffen--;
  z.schmuckAngebot = z.schmuckOffen > 0 ? schmuckAngebotErstellen(z, r) : [];
  return { id, neu };
}
/** Schmuck aus der Truhe an die Burg oder wieder ab (je Gruppe ein Stück). Ergebnis: true = jetzt dran. */
export function schmuckAnlegen(z, id) {
  if (!istSchmuck(id) || !z.truhe.includes(id)) return false;
  const g = SCHMUCK_INFO[id].gruppe;
  z.burg.schmuck[g] = z.burg.schmuck[g] === id ? '' : id;
  return z.burg.schmuck[g] === id;
}

/* ---------- Bauen (Richtigrechnen) ---------- */
/**
 * Eine Burg richtig gelöst (nur während einer Runde aufrufen). Alle schritteProTeil richtigen kommt ein Bauteil.
 * Mit dem 10. Bauteil ist die Burg fertig: sie kommt zu den fertigen Burgen, eine neue beginnt (gleiche Form und
 * gleicher Schmuck, bis das Kind etwas anderes aussucht), und drei Burgen stehen zur Wahl.
 * Ergebnis: { teil: false } oder { teil: true, nr (Nummer des neuen Teils), fertig, burg (die fertige Burg) }.
 */
export function richtigeBurg(z, r = Math.random) {
  z.fortschritt++;
  if (z.fortschritt < z.schritteProTeil) return { teil: false };
  z.fortschritt = 0;
  z.burg.teile++;
  const nr = z.burg.teile - 1;
  if (z.burg.teile < ANZAHL_TEILE) return { teil: true, nr, fertig: false };
  const burg = { form: z.burg.form, material: z.burg.material, dach: z.burg.dach, schmuck: { ...z.burg.schmuck } };
  z.burgenFertig.push(burg);
  if (z.burgenFertig.length > MAX_FERTIG) z.burgenFertig.shift();
  z.burg = { ...burg, schmuck: { ...burg.schmuck }, teile: 0 };
  z.burgWahl = burgAngebot(r);
  return { teil: true, nr, fertig: true, burg };
}
/** Anzahl richtiger Burgen pro Bauteil ändern; der Fortschritt bleibt gültig. */
export function schritteSetzen(z, n) {
  if (!SCHRITTE_WAHL.includes(n)) return;
  z.schritteProTeil = n; z.fortschritt = Math.min(z.fortschritt, n - 1);
}

/* ---------- Runde (für gemeinsam/runde.js) ---------- */
/** Eine Burg richtig gelöst: zählt für die Runde. */
export function geloestInRunde(z) { if (z.runde) z.runde.geloest = (z.runde.geloest || 0) + 1; }
/** Runde fertig. Mit mindestens 2 richtigen Burgen gibt es ein Schmuckstück zum Aussuchen. Ergebnis: { geloest, schmuck }. */
export function rundeBeendenBurg(z, r = Math.random) {
  const geloest = z.runde ? z.runde.geloest || 0 : 0;
  z.runde = null;
  if (geloest < MIN_RICHTIG) return { geloest, schmuck: false };
  z.schmuckOffen = Math.min(MAX_OFFEN, z.schmuckOffen + 1);
  if (!z.schmuckAngebot.length) z.schmuckAngebot = schmuckAngebotErstellen(z, r);
  return { geloest, schmuck: true };
}

/* ---------- Für die Anzeige ---------- */
export const nochTeile = z => ANZAHL_TEILE - z.burg.teile;
/** Fertige Burgen als Album-Schlüssel „form:material“. */
export const gefundeneBurgen = z => new Set(z.burgenFertig.map(b => b.form + ':' + b.material));
