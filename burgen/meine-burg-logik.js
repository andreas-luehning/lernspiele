// „Meine Burg“: Belohnung der Burgen, ohne DOM (direkt in Node testbar). Regeln: docs/burgen.md („Belohnung: Meine Burg“).
// Richtigrechnen: alle 2 richtigen Burgen (einstellbar 1, 2, 3) ein Bauteil, 10 Bauteile = fertige Burg.
// Durchhalten: eine fertige Runde mit mindestens 2 richtigen Burgen = ein Schmuckstück zum Aussuchen (Schatztruhe).
// Jede Stufe hat ihre eigene angefangene Burg („Baustelle“) im Material der Stufe. Besondere Stücke nur auf schweren Stufen.
import { SPEICHER_STANDARD, STUFEN, zustandPruefen as grundPruefen } from './burg-logik.js';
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
/** besonders: gibt es nur nach einer Runde mit mindestens 2 richtigen Burgen auf „Ungleich“ oder „Versteckt“. */
export const SCHMUCK = [
  { id: 'fahne-herz', gruppe: 'fahne', name: 'Herzfahne' },
  { id: 'fahne-stern', gruppe: 'fahne', name: 'Sternfahne' },
  { id: 'fahne-streifen', gruppe: 'fahne', name: 'Streifenfahne' },
  { id: 'fahne-mond', gruppe: 'fahne', name: 'Mondfahne' },
  { id: 'fahne-krone', gruppe: 'fahne', name: 'Kronenfahne', besonders: true },
  { id: 'katze', gruppe: 'tier', name: 'Katze' },
  { id: 'eule', gruppe: 'tier', name: 'Eule' },
  { id: 'rabe', gruppe: 'tier', name: 'Rabe' },
  { id: 'drache', gruppe: 'tier', name: 'Kleiner Drache' },
  { id: 'einhorn', gruppe: 'tier', name: 'Einhorn', besonders: true },
  { id: 'regenbogen', gruppe: 'fantasie', name: 'Regenbogen' },
  { id: 'zauberkugel', gruppe: 'fantasie', name: 'Zauberkugel' },
  { id: 'gluehwuermchen', gruppe: 'fantasie', name: 'Glühwürmchen' },
  { id: 'mond', gruppe: 'fantasie', name: 'Mond und Sterne' },
  { id: 'leuchtpilze', gruppe: 'fantasie', name: 'Leuchtpilze', besonders: true },
];
export const SCHMUCK_INFO = Object.fromEntries(SCHMUCK.map(s => [s.id, s]));
/** Stufen, auf denen es besondere Stücke gibt (Ungleich, Versteckt). */
export const SCHWERE_STUFEN = [2, 3];
export const STUFEN_IDS = STUFEN.map(s => s.id);
export const stufeId = i => STUFEN_IDS[i] || STUFEN_IDS[0];

export const SCHRITTE_WAHL = [1, 2, 3];
export const SCHRITTE_STANDARD = 2;
export const MAX_OFFEN = 20;          // so viele Schmuckstücke können höchstens auf das Aussuchen warten
export const MAX_FERTIG = 200;        // so viele fertige Burgen werden höchstens gespeichert

/** Muster für lesen('burgen', …). burg, fortschritt, burgWahl nur, um einen alten Stand (eine Burg für alle Stufen) zu übernehmen. */
export const SPEICHER = { ...SPEICHER_STANDARD, schritteProTeil: SCHRITTE_STANDARD, baustellen: {}, burgenFertig: [], truhe: [],
  schmuckOffen: 0, besondersOffen: 0, schmuckAngebot: [], angebotBesonders: false, runde: {}, burg: {}, fortschritt: 0, burgWahl: [] };

/* ---------- Prüfen ---------- */
const hat = (obj, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(obj, k);
const istSchmuck = (id, gruppe) => hat(SCHMUCK_INFO, id) && (!gruppe || SCHMUCK_INFO[id].gruppe === gruppe);
/** Schmuck an einer Burg: je Gruppe ein bekanntes Stück oder ''. */
export function schmuckPruefen(s) {
  const aus = {};
  for (const g of SCHMUCK_GRUPPEN) aus[g.id] = s && istSchmuck(s[g.id], g.id) ? s[g.id] : '';
  return aus;
}
/** Eine fertige Burg { form, material, dach, schmuck }, sonst null. */
export function burgPruefen(b) {
  if (!b || typeof b !== 'object' || !hat(FORM, b.form) || !hat(MATERIAL, b.material) || !DACHFARBEN.includes(b.dach)) return null;
  return { form: b.form, material: b.material, dach: b.dach, schmuck: schmuckPruefen(b.schmuck) };
}
const wahlPruefen = w => (w && hat(FORM, w.form) && DACHFARBEN.includes(w.dach) ? { form: w.form, dach: w.dach } : null);
const wahlListe = l => { const w = (Array.isArray(l) ? l : []).map(wahlPruefen).filter(Boolean); return w.length === 3 ? w : []; };
/** Eine angefangene Burg { form, dach, teile 0–9, fortschritt, schmuck, wahl }, sonst null. Das Material kommt aus der Stufe. */
export function baustellePruefen(b, schritte = SCHRITTE_STANDARD) {
  if (!b || typeof b !== 'object' || !hat(FORM, b.form) || !DACHFARBEN.includes(b.dach)) return null;
  return {
    form: b.form, dach: b.dach,
    teile: Number.isInteger(b.teile) && b.teile >= 0 && b.teile < ANZAHL_TEILE ? b.teile : 0,
    fortschritt: Number.isInteger(b.fortschritt) && b.fortschritt >= 0 ? Math.min(b.fortschritt, schritte - 1) : 0,
    schmuck: schmuckPruefen(b.schmuck), wahl: wahlListe(b.wahl),
  };
}

const TAG = /^\d{4}-\d{2}-\d{2}$/;
const zahl = (x, max) => (Number.isInteger(x) && x >= 0 && x <= max ? x : 0);
/** Gespeicherte Runde prüfen: null oder { ende, tag, pause, zeitUm, geloest, schwer }. */
export function rundePruefen(r) {
  if (!r || typeof r !== 'object' || !Number.isFinite(r.ende)) return null;
  const geloest = zahl(r.geloest, 1000);
  return {
    ende: r.ende, tag: typeof r.tag === 'string' && TAG.test(r.tag) ? r.tag : '',
    pause: Number.isFinite(r.pause) && r.pause >= 0 && r.pause <= 24 * 3600 * 1000 ? r.pause : null,
    zeitUm: r.zeitUm === true, geloest, schwer: Math.min(geloest, zahl(r.schwer, 1000)),
  };
}

/** Den ganzen gespeicherten Burgen-Zustand prüfen (Einstellungen, Statistik, Meine Burg, Runde). */
export function zustandPruefen(z, r = Math.random) {
  const aus = grundPruefen(z);
  aus.schritteProTeil = SCHRITTE_WAHL.includes(z?.schritteProTeil) ? z.schritteProTeil : SCHRITTE_STANDARD;
  aus.burgenFertig = (Array.isArray(z?.burgenFertig) ? z.burgenFertig : []).map(burgPruefen).filter(Boolean).slice(-MAX_FERTIG);
  aus.truhe = [...new Set((Array.isArray(z?.truhe) ? z.truhe : []).filter(id => istSchmuck(id)))];
  aus.baustellen = {};
  const roh = z?.baustellen && typeof z.baustellen === 'object' ? z.baustellen : {};
  for (const sid of STUFEN_IDS) { const b = hat(roh, sid) ? baustellePruefen(roh[sid], aus.schritteProTeil) : null; if (b) aus.baustellen[sid] = b; }
  // Alter Stand (eine Burg für alle Stufen): wird die Burg der zuletzt gespielten Stufe
  if (!Object.keys(aus.baustellen).length) {
    const alt = baustellePruefen({ ...(z?.burg && typeof z.burg === 'object' ? z.burg : {}), fortschritt: z?.fortschritt, wahl: z?.burgWahl }, aus.schritteProTeil);
    if (alt) aus.baustellen[stufeId(aus.stufe)] = alt;
  }
  // Schmuck an den Burgen nur aus der Truhe
  for (const b of Object.values(aus.baustellen)) for (const g of SCHMUCK_GRUPPEN) if (!aus.truhe.includes(b.schmuck[g.id])) b.schmuck[g.id] = '';
  baustelleSicher(aus, aus.stufe, r);
  aus.schmuckOffen = Number.isInteger(z?.schmuckOffen) && z.schmuckOffen > 0 ? Math.min(MAX_OFFEN, z.schmuckOffen) : 0;
  aus.besondersOffen = Number.isInteger(z?.besondersOffen) && z.besondersOffen > 0 ? Math.min(aus.schmuckOffen, z.besondersOffen) : 0;
  aus.angebotBesonders = z?.angebotBesonders === true && aus.besondersOffen > 0;
  aus.schmuckAngebot = (Array.isArray(z?.schmuckAngebot) ? z.schmuckAngebot : []).filter(id => istSchmuck(id));
  if (aus.schmuckAngebot.length !== 3 || SCHMUCK_GRUPPEN.some((g, i) => SCHMUCK_INFO[aus.schmuckAngebot[i]].gruppe !== g.id)
    || (!aus.angebotBesonders && aus.schmuckAngebot.some(id => SCHMUCK_INFO[id].besonders))) aus.schmuckAngebot = [];
  if (aus.schmuckOffen > 0 && !aus.schmuckAngebot.length) angebotMachen(aus, r);
  if (!aus.schmuckOffen) { aus.schmuckAngebot = []; aus.angebotBesonders = false; }
  aus.runde = rundePruefen(z?.runde);
  aus.walkers = [];                   // gemeinsam/runde.js erwartet das Feld (Begleiter gibt es nur bei den Schnecken)
  return aus;
}

/* ---------- Baustellen (eine angefangene Burg je Stufe) ---------- */
/** Die Baustelle der Stufe; beim ersten Besuch neu, mit drei Burgen zur Wahl. Ergebnis: { b, neu }. */
export function baustelleSicher(z, stufe, r = Math.random) {
  const sid = stufeId(stufe);
  if (z.baustellen[sid]) return { b: z.baustellen[sid], neu: false };
  z.baustellen[sid] = { form: 'schloss', dach: 'rosa', teile: 0, fortschritt: 0, schmuck: schmuckPruefen(null), wahl: burgAngebot(r) };
  return { b: z.baustellen[sid], neu: true };
}
/** Die angefangene Burg der Stufe sid zum Zeichnen: { form, material, dach, teile, schmuck }. */
export function burgDaten(z, sid) {
  const b = z.baustellen[sid];
  return b && { form: b.form, material: materialDerStufe(STUFEN_IDS.indexOf(sid)), dach: b.dach, teile: b.teile, schmuck: b.schmuck };
}
export const aktuelleStufe = z => stufeId(z.stufe);
/** Stufen, auf denen das Kind noch die Form aussuchen darf (die aktuelle zuerst). */
export const offeneWahl = (z, zuerst = aktuelleStufe(z)) => STUFEN_IDS.filter(sid => z.baustellen[sid]?.wahl.length).sort((a, b) => (b === zuerst) - (a === zuerst));

/* ---------- Angebote ---------- */
const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Drei Burgen zur Wahl: jede Form einmal, drei verschiedene Dachfarben. */
export function burgAngebot(r = Math.random) {
  const farben = shuffle(DACHFARBEN, r);
  return FORMEN.map((f, i) => ({ form: f.id, dach: farben[i] }));
}
/**
 * Drei Schmuckstücke zur Wahl: eine Fahne, ein Tier, etwas Fantasie; bevorzugt, was noch nicht in der Truhe ist.
 * besonders: Fehlt das besondere Stück einer Gruppe, steht es zur Wahl. Ohne besonders gibt es keine besonderen Stücke.
 */
export function schmuckAngebotErstellen(z, r = Math.random, besonders = false) {
  return SCHMUCK_GRUPPEN.map(g => {
    const extra = SCHMUCK.find(s => s.gruppe === g.id && s.besonders);
    if (besonders && extra && !z.truhe.includes(extra.id)) return extra.id;
    const alle = SCHMUCK.filter(s => s.gruppe === g.id && !s.besonders), fehlt = alle.filter(s => !z.truhe.includes(s.id));
    const aus = fehlt.length ? fehlt : alle;
    return aus[Math.floor(r() * aus.length)].id;
  });
}
function angebotMachen(z, r) {
  z.angebotBesonders = z.besondersOffen > 0;
  z.schmuckAngebot = schmuckAngebotErstellen(z, r, z.angebotBesonders);
}

/* ---------- Aussuchen ---------- */
/** Das Kind wählt für die Stufe sid die Burg Nummer i (Form und Dachfarbe). Die angefangenen Bauteile bleiben. */
export function burgWaehlen(z, sid, i) {
  const b = z.baustellen[sid], w = b?.wahl[i];
  if (!w) return null;
  b.form = w.form; b.dach = w.dach; b.wahl = [];
  return w;
}
/** Das Kind wählt Schmuckstück Nummer i: kommt in die Truhe und an die Burg der Stufe sid. Ergebnis: null oder { id, neu }. */
export function schmuckWaehlen(z, i, sid = aktuelleStufe(z), r = Math.random) {
  const id = z.schmuckOffen > 0 ? z.schmuckAngebot[i] : null;
  if (!istSchmuck(id)) return null;
  const neu = !z.truhe.includes(id);
  if (neu) z.truhe.push(id);
  const b = z.baustellen[sid] || baustelleSicher(z, STUFEN_IDS.indexOf(sid), r).b;
  b.schmuck[SCHMUCK_INFO[id].gruppe] = id;
  z.schmuckOffen--;
  if (z.angebotBesonders) z.besondersOffen = Math.max(0, z.besondersOffen - 1);
  z.besondersOffen = Math.min(z.besondersOffen, z.schmuckOffen);
  if (z.schmuckOffen > 0) angebotMachen(z, r); else { z.schmuckAngebot = []; z.angebotBesonders = false; }
  return { id, neu };
}
/** Schmuck aus der Truhe an die Burg der Stufe sid oder wieder ab (je Gruppe ein Stück). Ergebnis: true = jetzt dran. */
export function schmuckAnlegen(z, sid, id) {
  const b = z.baustellen[sid];
  if (!b || !istSchmuck(id) || !z.truhe.includes(id)) return false;
  const g = SCHMUCK_INFO[id].gruppe;
  b.schmuck[g] = b.schmuck[g] === id ? '' : id;
  return b.schmuck[g] === id;
}

/* ---------- Bauen (Richtigrechnen) ---------- */
/**
 * Eine Burg richtig gelöst (nur während einer Runde aufrufen); baut an der Burg der aktuellen Stufe.
 * Alle schritteProTeil richtigen kommt ein Bauteil. Mit dem 10. ist die Burg fertig: sie kommt zu den fertigen Burgen,
 * auf derselben Stufe beginnt eine neue (gleiche Form und gleicher Schmuck), und drei Burgen stehen zur Wahl.
 * Ergebnis: { teil: false } oder { teil: true, nr (Nummer des neuen Teils), fertig, burg (die fertige Burg) }.
 */
export function richtigeBurg(z, r = Math.random) {
  const sid = aktuelleStufe(z), b = baustelleSicher(z, z.stufe, r).b;
  b.fortschritt++;
  if (b.fortschritt < z.schritteProTeil) return { teil: false };
  b.fortschritt = 0;
  b.teile++;
  const nr = b.teile - 1;
  if (b.teile < ANZAHL_TEILE) return { teil: true, nr, fertig: false };
  const burg = { ...burgDaten(z, sid), schmuck: { ...b.schmuck } };
  delete burg.teile;
  z.burgenFertig.push(burg);
  if (z.burgenFertig.length > MAX_FERTIG) z.burgenFertig.shift();
  b.teile = 0; b.wahl = burgAngebot(r);
  return { teil: true, nr, fertig: true, burg };
}
/** Anzahl richtiger Burgen pro Bauteil ändern; der Fortschritt bleibt gültig. */
export function schritteSetzen(z, n) {
  if (!SCHRITTE_WAHL.includes(n)) return;
  z.schritteProTeil = n;
  for (const b of Object.values(z.baustellen)) b.fortschritt = Math.min(b.fortschritt, n - 1);
}

/* ---------- Runde (für gemeinsam/runde.js) ---------- */
/** Eine Burg richtig gelöst: zählt für die Runde; auf schweren Stufen auch für ein besonderes Angebot. */
export function geloestInRunde(z) {
  if (!z.runde) return;
  z.runde.geloest = (z.runde.geloest || 0) + 1;
  if (SCHWERE_STUFEN.includes(z.stufe)) z.runde.schwer = (z.runde.schwer || 0) + 1;
}
/** Runde fertig. Ab 2 richtigen Burgen ein Schmuckstück, ab 2 auf schweren Stufen ein besonderes Angebot. Ergebnis: { geloest, schmuck, besonders }. */
export function rundeBeendenBurg(z, r = Math.random) {
  const geloest = z.runde ? z.runde.geloest || 0 : 0, schwer = z.runde ? z.runde.schwer || 0 : 0;
  z.runde = null;
  if (geloest < MIN_RICHTIG || z.schmuckOffen >= MAX_OFFEN) return { geloest, schmuck: false, besonders: false };
  z.schmuckOffen++;
  const besonders = schwer >= MIN_RICHTIG;
  if (besonders) z.besondersOffen++;
  if (!z.schmuckAngebot.length) angebotMachen(z, r);
  return { geloest, schmuck: true, besonders };
}

/* ---------- Für die Anzeige ---------- */
export const nochTeile = (z, sid = aktuelleStufe(z)) => ANZAHL_TEILE - (z.baustellen[sid]?.teile || 0);
/** Fertige Burgen als Album-Schlüssel „form:material“. */
export const gefundeneBurgen = z => new Set(z.burgenFertig.map(b => b.form + ':' + b.material));
