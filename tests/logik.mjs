// Prüft die Aufgabenlogik von Zehnerweg und Leuchttisch ohne Browser. Aufruf: node tests/logik.mjs
import { neueAufgabe, bewerten, tipp, ORDER, raumFuer, ZAHLENRAEUME } from '../zehnerweg/aufgaben.js';
import * as LT from '../leuchttisch/aufgaben.js';
import * as BU from '../burgen/burg-logik.js';
import * as MB from '../burgen/meine-burg-logik.js';
import * as NU from '../numi/logik.js';
let fehler = 0; const chk = (c, m) => { if (!c) { fehler++; console.log('FEHLER', m); } };
for (const modus of ['plus', 'minus', 'mix']) {
  let vor = null; const ops = new Set();
  for (let i = 0; i < 5000; i++) {
    const t = neueAufgabe(modus, vor); ops.add(t.op);
    const { a, b, ans } = t;
    if (t.op === 'plus') { chk(a >= 3 && a <= 9 && b >= 2 && b <= 9 && a + b > 10, `plus ${a}+${b}`); chk(a + ans.part1 === 10 && ans.goal === a + b, 'plus lösung'); }
    else { chk(a >= 11 && a <= 18 && b >= 2 && b <= 9 && a - b < 10 && a - 10 < b, `minus ${a}-${b}`); chk(a - ans.part1 === 10 && ans.goal === a - b && ans.part2 + ans.goal === 10, 'minus lösung'); }
    chk(ans.part1 + ans.part2 === b && ans.part1 > 0 && ans.part2 > 0, 'zerlegung');
    if (vor) chk(!(vor.op === t.op && vor.a === a && vor.b === b), 'doppelt');
    for (const id of ORDER) chk(typeof tipp(t, id) === 'string', 'tipp');
    vor = t;
  }
  console.log(modus, [...ops]);
}
// Bis 100: über den nächsten Zehner, nie dreistellig, Herz-Regeln mit den Einern
for (const modus of ['plus', 'minus', 'mix']) {
  let vor = null; const ops = new Set(), starts = new Set();
  for (let i = 0; i < 20000; i++) {
    const t = neueAufgabe(modus, vor, Math.random, 100); ops.add(t.op); starts.add(t.a);
    const { a, b, ans } = t, e = a % 10;
    chk(t.raum === 100 && ans.ten % 10 === 0 && ans.ten >= 20 && ans.ten <= 90, `100 zehner ${a} ${b}`);
    chk(b >= 2 && b <= 9 && e !== 0 && ans.part1 > 0 && ans.part2 > 0 && ans.part1 + ans.part2 === b, `100 zerlegung ${a} ${b}`);
    chk(Object.values(ans).every(v => Number.isInteger(v) && v >= 1 && v <= 99), `100 höchstens zweistellig ${a} ${b}`);
    if (t.op === 'plus') { chk(a >= 11 && a <= 98 && e + b > 10 && a + ans.part1 === ans.ten && ans.goal === a + b && e + ans.part1 === 10 && ans.goal <= 99, `100 plus ${a}+${b}`); }
    else { chk(a >= 21 && a <= 99 && e < b && a - ans.part1 === ans.ten && ans.goal === a - b && ans.part2 + ans.goal % 10 === 10 && ans.goal >= 12, `100 minus ${a}-${b}`); }
    if (vor) chk(!(vor.op === t.op && vor.a === a && vor.b === b), '100 doppelt');
    for (const id of ORDER) chk(typeof tipp(t, id) === 'string' && !tipp(t, id).includes('undefined'), '100 tipp');
    vor = t;
  }
  chk(starts.size > 40, `100 genug verschiedene startzahlen (${modus}: ${starts.size})`);
  console.log('bis 100', modus, [...ops]);
}
{ const t = neueAufgabe('plus', null, Math.random, 100); console.log('Beispiel bis 100', t.a, '+', t.b, '→', tipp(t, 'part1'), '|', tipp(t, 'goal')); }
// Zahlenraum: bis20 → 20, bis100 → 100, beides gemischt, Unbekanntes → 20
{ const n = { 20: 0, 100: 0 }; for (let i = 0; i < 2000; i++) n[raumFuer('beides')]++;
  chk(ZAHLENRAEUME.join() === 'bis20,bis100,beides' && raumFuer('bis20') === 20 && raumFuer('bis100') === 100 && raumFuer('x') === 20 && n[20] > 800 && n[100] > 800, 'zahlenraum ' + JSON.stringify(n)); }
// Bis 20: Tipps unverändert wie in docs/zehnerweg.md
{ const t = { op: 'plus', a: 8, b: 5, ans: { part1: 2, ten: 10, part2: 3, goal: 13 } };
  chk(tipp(t, 'part1') === 'Welche Zahl ist in die 8 verliebt? Zusammen ergeben sie 10.' && tipp(t, 'goal') === 'Rechne jetzt 10 + 3.', 'tipp bis 20 plus');
  const m = { op: 'minus', a: 13, b: 5, ans: { part1: 3, ten: 10, part2: 2, goal: 8 } };
  chk(tipp(m, 'part1') === 'Wie viel musst du von 13 wegnehmen, um bei 10 zu landen?' && tipp(m, 'goal') === '10 − 2: Welche Zahl ist in die 2 verliebt?', 'tipp bis 20 minus');
  const g = { op: 'plus', a: 55, b: 7, ans: { part1: 5, ten: 60, part2: 2, goal: 62 } };
  chk(tipp(g, 'part1') === 'Wie viel fehlt von 55 bis zur 60? Welche Zahl ist in die 5 verliebt?' && tipp(g, 'goal') === 'Rechne jetzt 60 + 2.', 'tipp bis 100 plus');
  const h = { op: 'minus', a: 63, b: 7, ans: { part1: 3, ten: 60, part2: 4, goal: 56 } };
  chk(tipp(h, 'goal') === '60 − 4: Welche Zahl ist in die 4 verliebt? Sie kommt hinten ins Ergebnis.', 'tipp bis 100 minus'); }
const t = neueAufgabe('plus');
let r = bewerten(t, { part1: t.ans.part1, ten: 10, part2: null, goal: 99 });
chk(r.falsch[0] === 'goal' && r.leer[0] === 'part2' && !r.fertig, 'bewerten teil');
r = bewerten(t, { ...t.ans }); chk(r.fertig, 'bewerten fertig');
console.log('Beispiel', t.a, '+', t.b, '→', tipp(t, 'part1'));

// Leuchttisch: Anzahl stimmt immer, Gruppen getrennt, Antworten, Amulett-Regeln, Speicher bereinigen
for (let st = 0; st < LT.STUFEN.length; st++) {
  const S = LT.STUFEN[st];
  for (let i = 0; i < 1500; i++) {
    const zwei = i % 2 === 0;
    const H = [420, 700, 1050, 1500][i % 4];
    const a0 = LT.neueAufgabe(st, { zweiSorten: zwei }); const a = LT.verteilen(a0, 1000, H, LT.steinGroesse(a0));
    chk(a.gesamt >= S.min && a.gesamt <= S.max, `lt stufe ${st} gesamt ${a.gesamt}`);
    chk(a.steine.length === a.gesamt, 'lt anzahl steine');
    chk(a.steine.every(p => p.x >= 0 && p.x <= 1000 && p.y >= 0 && p.y <= H && LT.STEINE.includes(p.sorte)), 'lt steine im tisch');
    if (a.modus === 'zerlegen') {
      const mg = S.maxGruppe || 6;
      chk(a.links + a.rechts === a.gesamt && a.links >= 2 && a.rechts >= 2 && a.links <= mg && a.rechts <= mg, `lt zerlegung ${a.links}+${a.rechts}`);
      chk(a.steine.filter(p => p.gruppe === 0).every(p => p.x < 460) && a.steine.filter(p => p.gruppe === 1).every(p => p.x > 540), 'lt gruppen getrennt');
      chk(zwei ? a.sorteL !== a.sorteR : a.sorteL === a.sorteR, 'lt sorten');
    }
    const o = LT.antworten(a.gesamt);
    chk(o.length === 4 && new Set(o).size === 4 && o.includes(a.gesamt) && o.every(z => z >= 1), 'lt antworten ' + o);
    chk(!LT.tipp(a).includes(String(a.gesamt)), 'lt tipp verrät nichts');
  }
}
const z = LT.zustandPruefen({ stufe: 9, eingabe: '<b>', zweiSorten: 'ja', fassung: ['rubin', 'gold', '__proto__', 'topas'], amulette: [['rubin'], ['rubin', 'saphir', 'smaragd', 'amethyst', 'topas'], 'x'] });
chk(z.stufe === 0 && z.eingabe === 'tippen' && z.zweiSorten === true && z.licht === 'ruhig' && z.seite === 'rechts', 'lt zustand werte');
chk(JSON.stringify(z.fassung) === '["rubin","topas"]' && z.amulette.length === 1, 'lt zustand steine bereinigt');
const z2 = LT.zustandPruefen({ stufe: 0, eingabe: 'tippen', zweiSorten: true, fassung: [], amulette: [] });
chk(z2.fassungen === 20 && LT.FASSUNGEN_STANDARD === 20, 'lt standard 20 steine pro amulett');
for (let i = 0; i < 20 - 1; i++) chk(!LT.steinEinsetzen(z2, 'saphir').voll, 'lt noch nicht voll');
const e = LT.steinEinsetzen(z2, 'boese');
chk(e.voll && z2.fassung.length === 0 && z2.amulette.length === 1 && z2.amulette[0].steine.every(s => LT.STEINE.includes(s)), 'lt amulett voll');
chk(LT.rundePruefen({ ende: 'x' }) === null && LT.rundePruefen(null) === null, 'lt runde ungültig');
const rp = LT.rundePruefen({ ende: 5, tag: '<b>', pause: -3, zeitUm: 'ja', steine: 1e9 });
chk(rp && rp.tag === '' && rp.pause === null && rp.zeitUm === false && rp.steine === 0, 'lt runde bereinigt');
const zr = { runde: { ende: 1, steine: 4 } }; chk(LT.rundeBeendenLT(zr).steine === 4 && zr.runde === null, 'lt runde beenden');
// Modelle: Material nach Stufe, fehlende Formen bevorzugt, alte Amulette übernommen
chk(LT.MODELLE.length === LT.FORMEN.length * LT.MATERIALIEN.length, 'lt modelle');
chk(LT.STUFEN.every(s => LT.MATERIALIEN.includes(s.material)), 'lt jede stufe hat ein material');
{ const am = []; const formen = new Set();
  for (let i = 0; i < LT.FORMEN.length; i++) { const m = LT.neuesModell(am, 'silber'); chk(m.material === 'silber', 'lt material'); formen.add(m.form); am.push({ steine: [], ...m }); }
  chk(formen.size === LT.FORMEN.length, 'lt fehlende formen zuerst');
  const m = LT.neuesModell(am, 'silber'); chk(m.form !== am[am.length - 1].form, 'lt nicht zweimal dasselbe'); }
const za = LT.zustandPruefen({ stufe: 3, amulette: [['rubin', 'rubin', 'saphir', 'topas', 'citrin'], { steine: ['rubin', 'rubin', 'saphir', 'topas', 'citrin'], form: '<b>', material: 'gold' }, { steine: ['rubin', 'rubin', 'saphir', 'topas', 'citrin'], form: 'sonne', material: 'ton' }], modell: { form: 'schild', material: 'gold' } });
chk(za.amulette.length === 2 && za.amulette[0].form === 'rund' && za.amulette[0].material === 'gold' && za.amulette[1].form === 'sonne' && za.amulette[1].material === 'bronze', 'lt alte amulette übernommen (ton → bronze), kaputte entfernt');
chk(za.modell.form === 'schild' && za.modell.material === 'kristall', 'lt angefangenes amulett: material der stufe');
{ const z3 = LT.zustandPruefen({ stufe: 1 }); for (let i = 0; i < 20; i++) LT.steinEinsetzen(z3, 'rubin');
  chk(z3.amulette.length === 1 && z3.amulette[0].material === 'silber' && z3.modell.material === 'silber', 'lt fertiges amulett silber (stufe 2), neues auch'); }
{ const z4 = LT.zustandPruefen({ stufe: 0 }); const sorte = z4.modell.stein; chk(LT.STEINE.includes(sorte), 'lt amulett hat steinsorte');
  for (let i = 0; i < 20; i++) LT.steinEinsetzen(z4, LT.STEINE.find(s => s !== sorte));
  chk(z4.amulette[0].steine.every(s => s === sorte) && z4.amulette[0].stein === sorte && z4.modell.stein !== sorte, 'lt alle steine eines amuletts gleich, nächstes andere sorte'); }
// Steine pro Amulett einstellbar (10, 15, 20, 30); ungültige Werte → 20; angefangene und fertige Amulette bleiben gültig
chk([10, 15, 20, 30].every(n => LT.zustandPruefen({ fassungen: n }).fassungen === n), 'lt fassungen: erlaubte werte');
chk([7, 25, '20', null, 1e9].every(n => LT.zustandPruefen({ fassungen: n }).fassungen === 20), 'lt fassungen: ungültig → 20');
for (const n of [10, 15, 30]) { const zf = LT.zustandPruefen({ fassungen: n }); let voll = 0; for (let i = 0; i < n; i++) if (LT.steinEinsetzen(zf, 'rubin').voll) voll++;
  chk(voll === 1 && zf.amulette.length === 1 && zf.amulette[0].steine.length === n && zf.fassung.length === 0, `lt amulett mit ${n} steinen`); }
{ const zg = LT.zustandPruefen({ fassungen: 30, fassung: Array(17).fill('rubin'), amulette: [{ steine: Array(10).fill('rubin'), form: 'rund', material: 'gold' }, { steine: Array(5).fill('rubin'), form: 'sonne', material: 'gold' }] });
  chk(zg.fassung.length === 17 && zg.amulette.length === 2 && zg.amulette[0].steine.length === 10, 'lt alte amulette (5, 10 steine) und angefangenes bleiben bei 30');
  zg.fassungen = 10;                                  // Einstellung gesenkt, angefangenes hat schon mehr
  chk(LT.amulettZiel(zg) === 18, 'lt ziel bei überhang = nächster stein');
  const e2 = LT.steinEinsetzen(zg, 'rubin'); chk(e2.voll && zg.amulette.length === 3 && zg.amulette[2].steine.length === 18 && zg.fassung.length === 0, 'lt überhang: nächster stein macht es fertig, nichts geht verloren');
  const zr2 = LT.zustandPruefen(JSON.parse(JSON.stringify(zg))); chk(zr2.amulette.length === 3 && zr2.amulette[2].steine.length === 18, 'lt amulett mit 18 steinen übersteht prüfen'); }
console.log('Leuchttisch geprüft');

// Burgen: vier Stufen, schmal (Turm · Mitte · Turm) und breit (mit Mauern). Anzahl und Teile je Stufe, Spiegelbild bzw.
// ungleiche Türme, Dach oben, Mauern ohne Dach und niedriger, Tor unten, nichts schwebt, keine „Raketen“,
// kein Muster aus den letzten Burgen, nie zweimal dieselbe Anzahl, „Licht aus“, Fragen, Antworten, Speicher
const teilArten = new Set();
for (let s = 0; s < BU.STUFEN.length; s++) {
  const St = BU.STUFEN[s], anzahlen = new Map(), muster = new Set(), formen = new Set(), arten = new Map(), verlauf = [], merk = BU.merkLaenge(s);
  for (let i = 0; i < 4000; i++) {
    const c = BU.neueBurg(s, Math.random, verlauf), sp = c.spalten, n = sp.length, name = `${St.id} ${BU.muster(c)}`;
    anzahlen.set(c.total, (anzahlen.get(c.total) || 0) + 1); muster.add(BU.muster(c)); formen.add(c.form);
    chk(sp.map(x => ({ turm: 'T', mauer: 'W', mitte: 'M' })[x.typ]).join('') === c.form, 'burg form ' + name);
    chk(c.stufe === St.id && c.total >= St.min && c.total <= St.max && c.total === c.parts.reduce((a, b) => a + b, 0), 'burg anzahl ' + name);
    chk(sp.every((x, k) => BU.anzahlTeile(x.liste) === c.parts[k]), 'burg teile ' + name);
    const tl = c.parts[0], tr = c.parts.at(-1);
    chk(tl >= St.turm[0] && tl <= St.turm[1] && tr >= St.turm[0] && tr <= St.turm[1], 'burg turm bereich ' + name);
    if (St.gleich) chk(sp.every((x, k) => x.liste === sp[n - 1 - k].liste || x.typ === 'mitte'), 'burg spiegelbild ' + name);
    else chk(tl !== tr, 'burg türme ungleich ' + name);
    chk(c.versteckt === !!St.versteckt && c.verstecktAb === (St.versteckt ? n - 2 : -1) && (!St.versteckt || n >= 4), 'burg versteckt ' + name);
    chk(!verlauf.slice(-merk).some(v => BU.muster(v) === BU.muster(c)), 'burg: Muster wiederholt ' + name);
    chk(!verlauf.length || verlauf.at(-1).total !== c.total, 'burg: zweimal dieselbe Anzahl ' + name);
    chk(new Set([c.cT, c.cW, c.cM].filter(Boolean)).size === [c.cT, c.cW, c.cM].filter(Boolean).length, 'burg farben verschieden');
    const tuerme = sp.filter(x => x.typ === 'turm'), hoechster = Math.max(...tuerme.map(x => BU.reihen(x.liste)));
    for (const x of sp) {
      const L = x.liste;
      if (x.typ === 'turm') chk(BU.istDach(L.at(-1).t) && L.slice(0, -1).every(p => !BU.istDach(p.t)) && BU.reihen(L) <= 9, 'burg turm: dach nur oben ' + name);
      if (x.typ === 'mauer') chk(L.every(p => !BU.istDach(p.t)) && BU.reihen(L) < BU.reihen(sp[0].liste) && BU.anzahlTeile(L) >= St.mauer[0] && BU.anzahlTeile(L) <= St.mauer[1], 'burg mauer: ohne Dach, niedriger als der Turm ' + name);
      if (x.typ === 'mitte') {
        chk(L.slice(0, -1).every(p => !BU.istDach(p.t)) && L.every((p, k) => !(p.t === 'bogen' && !p.flip) || k === 0), 'burg mitte: dach oben, tor unten ' + name);
        chk(BU.reihen(L) <= hoechster + BU.UEBERRAGEN && BU.anzahlTeile(L) >= St.mitte[0] && BU.anzahlTeile(L) <= St.mitte[1], 'burg: keine Rakete ' + name);
        chk(L.every((p, k) => p.t !== 'bogenPaar' || (k > 0 && p.n === 2)) && L.every(p => p.t !== 'halbbogen' || p === L.at(-1)), 'burg mitte: Bogenpaar nie unten, Halbbogen nur als Dach ' + name);
      }
    }
    const l = BU.anordnen(c);
    chk(l.teile.length === c.total && l.spalten.length === n, 'burg: ein Teil pro Baustein');
    chk(l.spalten.every((x, k) => !k || x.x > l.spalten[k - 1].x + l.spalten[k - 1].w), 'burg: Spalten überlappen nicht');
    for (let b = 0; b < n; b++) {            // nichts schwebt: jedes Teil steht auf dem Boden oder auf dem darunter
      const st = l.teile.filter(t => t.bereich === b);   // ein Bogenpaar sind zwei Teile auf gleicher Höhe
      st.forEach((t, k) => { const drunter = st.slice(0, k).filter(s => s.y !== t.y).at(-1), unten = drunter ? drunter.y : l.groundY + BU.G;  chk(Math.abs(t.y + t.h + BU.G - unten) < 1e-6, 'burg schwebt nicht'); });
    }
    for (const t of l.teile) teilArten.add(t.t);
    const paar = l.teile.filter(t => t.t === 'bogenH' && sp[t.bereich].typ === 'mitte');
    for (let k = 0; k < paar.length; k += 2) chk(paar[k].y === paar[k + 1].y && paar[k].flip !== paar[k + 1].flip && paar[k + 1].x > paar[k].x + paar[k].w, 'burg: Bogenpaar nebeneinander, Öffnungen zueinander oder voneinander weg');
    { const seitlich = l.teile.filter(t => t.t === 'bogenH' && sp[t.bereich].typ !== 'mitte'), mitteIdx = (n - 1) / 2;
      const zu = t => (t.bereich < mitteIdx) === t.flip;      // Öffnung zur Burgmitte
      chk(new Set(seitlich.map(zu)).size <= 1 && seitlich.every(t => zu(t) === (c.boegen === 'zu')), 'burg: Hochkant-Bögen immer zueinander oder voneinander weg ' + name); }
    for (const x of sp.filter(x => x.typ === 'mitte')) x.liste.forEach((p, k) => {
      if (k && x.liste[k - 1].t === 'bogen' && x.liste[k - 1].flip) chk(['quaderH', 'platteH', 'dachW', 'keilW', 'bogen'].includes(p.t) && !(p.t === 'bogen' && !p.flip), 'burg: auf dem Fenster nur glatte Teile ' + name + ' ' + p.t);
    });
    const f = BU.frageWaehlen(c); arten.set(f.art, (arten.get(f.art) || 0) + 1);
    if (f.art === 'alle') chk(f.antwort === c.total, 'frage alle');
    else if (f.art === 'turm') chk(St.fragen && f.antwort === tl && l.teile.filter(t => t.bereich === 0).length === tl, 'frage turm');
    else chk(St.fragen && f.art === 'farbe' && BU.FARBWORT[f.farbe] === f.wort && f.antwort === l.teile.filter(t => t.farbe === f.farbe).length && f.antwort >= 1 && f.farbe !== '#FF3D9A', 'frage farbe ' + JSON.stringify(f));
    const opts = BU.antworten(f.antwort);
    chk(opts.length === 4 && new Set(opts).size === 4 && opts.includes(f.antwort) && opts.every(o => o > 0), 'burg antworten ' + opts);
    verlauf.push(c); if (verlauf.length > 10) verlauf.shift();
  }
  const breite = St.max - St.min + 1, wenig = Math.min(...anzahlen.values());
  chk(anzahlen.size === breite && wenig > 4000 / breite * 0.5, `burg ${St.id}: alle Anzahlen ${St.min}–${St.max} kommen oft genug vor ` + JSON.stringify([...anzahlen]));
  chk(formen.size === St.formen.length, `burg ${St.id}: alle Formen kommen vor ${[...formen]}`);
  const andere = (arten.get('turm') || 0) + (arten.get('farbe') || 0);
  chk(St.fragen ? andere > 600 && andere < 1400 && arten.get('turm') > 300 && arten.get('farbe') > 200 : andere === 0, `burg ${St.id}: andere Fragen ` + JSON.stringify([...arten]));
  console.log(`Burgen ${St.id}: ${muster.size} Muster, Formen ${[...formen]}, Fragen`, JSON.stringify([...arten]));
}
{ const z = BU.zustandPruefen({ stufe: 9, stat: { klein: { geloest: 3, gleichRichtig: -1, mitHilfe: 1.5, fehlversuche: '<b>' }, boese: { geloest: 1 } } });
  chk(z.stufe === 0 && JSON.stringify(Object.keys(z.stat)) === JSON.stringify(BU.STUFEN.map(s => s.id)) && JSON.stringify(z.stat.klein) === JSON.stringify({ geloest: 3, gleichRichtig: 0, mitHilfe: 0, fehlversuche: 0 }), 'burg speicher bereinigt ' + JSON.stringify(z));
  chk(BU.zustandPruefen({ stufe: 3 }).stufe === 3 && BU.zustandPruefen(null).stufe === 0, 'burg speicher stufe');
  const st = z.stat.klein;
  BU.geloestZaehlen(st, { fehler: false, hilfe: false }); BU.geloestZaehlen(st, { fehler: true, hilfe: false }); BU.geloestZaehlen(st, { fehler: false, hilfe: true });
  chk(st.geloest === 6 && st.gleichRichtig === 1 && st.mitHilfe === 1, 'burg statistik zählt ' + JSON.stringify(st)); }
chk(['bogenH', 'halbbogen', 'zylinder', 'kugel'].every(t => teilArten.has(t)), 'burg: Hochkant-Bogen, Halbbogen, Zylinder und Kugel kommen vor');
console.log('Burgen geprüft');

// Meine Burg: eine Burg pro Stufe (Material der Stufe), wächst Bauteil für Bauteil (1/2/3 richtige pro Bauteil), fertig nach 10,
// nächste Burg aussuchen, Schmuck nur ab 2 richtigen Burgen in der Runde, besondere Stücke nur auf schweren Stufen, Truhe, Speicher
{
  chk(MB.FORMEN.length === 3 && MB.MATERIALIEN.length === 4 && MB.SCHMUCK.length === 15 && MB.ANZAHL_TEILE === 10, 'meine burg: 3 Formen, 4 Materialien, 15 Schmuck, 10 Teile');
  for (const g of MB.SCHMUCK_GRUPPEN) chk(MB.SCHMUCK.filter(s => s.gruppe === g.id && !s.besonders).length === 4 && MB.SCHMUCK.filter(s => s.gruppe === g.id && s.besonders).length === 1, 'meine burg: 4 + 1 besonderes je Gruppe ' + g.id);
  chk(MB.STUFEN_IDS.join() === 'klein,gross,ungleich,versteckt' && MB.materialDerStufe(3) === 'kristall', 'meine burg: Stufen und Material');
  // Erster Besuch: Burg auf „Klein“ mit drei Formen zur Wahl
  const z = MB.zustandPruefen({});
  const k = z.baustellen.klein;
  chk(z.schritteProTeil === 2 && Object.keys(z.baustellen).join() === 'klein' && k.teile === 0 && k.fortschritt === 0 && !z.burgenFertig.length && !z.truhe.length
    && z.schmuckOffen === 0 && z.besondersOffen === 0 && !z.schmuckAngebot.length && z.runde === null && !('burg' in z) && !('burgWahl' in z), 'meine burg: Standard ' + JSON.stringify(z));
  chk(k.wahl.map(w => w.form).join() === 'schloss,ritter,wasser' && new Set(k.wahl.map(w => w.dach)).size === 3 && MB.offeneWahl(z).join() === 'klein', 'meine burg: erste Wahl');
  chk(MB.burgWaehlen(z, 'klein', 7) === null && MB.burgWaehlen(z, 'gross', 0) === null && k.wahl.length === 3, 'meine burg: ungültige Wahl ändert nichts');
  const w = MB.burgWaehlen(z, 'klein', 1);
  chk(w && k.form === 'ritter' && k.dach === w.dach && !k.wahl.length && !MB.offeneWahl(z).length, 'meine burg: Ritterburg gewählt');
  chk(JSON.stringify(MB.burgDaten(z, 'klein')) === JSON.stringify({ form: 'ritter', material: 'sandstein', dach: w.dach, teile: 0, schmuck: k.schmuck }), 'meine burg: Daten zum Zeichnen');
  // Bauen: alle 2 richtigen ein Bauteil, nach 10 Bauteilen fertig
  const ergebnisse = [];
  for (let i = 0; i < 20; i++) ergebnisse.push(MB.richtigeBurg(z));
  chk(ergebnisse.filter(e => e.teil).length === 10 && ergebnisse.every((e, i) => e.teil === (i % 2 === 1)), 'meine burg: jede zweite richtige Burg ein Bauteil');
  chk(ergebnisse.filter(e => e.teil).map(e => e.nr).join() === '0,1,2,3,4,5,6,7,8,9', 'meine burg: Bauteile der Reihe nach');
  const f = ergebnisse.at(-1);
  chk(f.fertig && !ergebnisse.slice(0, -1).some(e => e.fertig) && f.burg.form === 'ritter' && f.burg.material === 'sandstein' && !('teile' in f.burg)
    && z.burgenFertig.length === 1 && k.teile === 0 && k.form === 'ritter' && k.wahl.length === 3, 'meine burg: fertig, neue Burg, Wahl ' + JSON.stringify(f));
  chk(MB.gefundeneBurgen(z).has('ritter:sandstein') && MB.gefundeneBurgen(z).size === 1, 'meine burg: Album');
  MB.burgWaehlen(z, 'klein', 0);
  // Stufe wechseln: eigene Burg, die alte bleibt; kein Kristall durch kurzes Umschalten
  MB.richtigeBurg(z); MB.richtigeBurg(z); MB.richtigeBurg(z);
  chk(k.teile === 1 && k.fortschritt === 1, 'meine burg: Klein hat 1 Teil und einen Punkt');
  z.stufe = 3; const s3 = MB.baustelleSicher(z, 3);
  chk(s3.neu && s3.b.wahl.length === 3 && !MB.baustelleSicher(z, 3).neu && MB.offeneWahl(z).join() === 'versteckt', 'meine burg: Versteckt neu, mit Wahl');
  MB.richtigeBurg(z); MB.richtigeBurg(z);
  chk(z.baustellen.versteckt.teile === 1 && k.teile === 1 && k.fortschritt === 1 && MB.burgDaten(z, 'versteckt').material === 'kristall' && MB.nochTeile(z) === 9 && MB.nochTeile(z, 'klein') === 9,
    'meine burg: Versteckt baut seine eigene Kristallburg, Klein bleibt');
  // 1 oder 3 pro Bauteil; Fortschritt bleibt gültig (bei allen Burgen)
  MB.schritteSetzen(z, 1); chk(z.schritteProTeil === 1 && k.fortschritt === 0, 'meine burg: auf 1 gesetzt');
  chk(MB.richtigeBurg(z).teil && z.baustellen.versteckt.teile === 2, 'meine burg: mit 1 jede Burg ein Bauteil');
  MB.schritteSetzen(z, 3); MB.schritteSetzen(z, 7);
  chk(z.schritteProTeil === 3 && !MB.richtigeBurg(z).teil && !MB.richtigeBurg(z).teil && MB.richtigeBurg(z).teil, 'meine burg: mit 3');
  // Runde: mit 1 richtigen kein Schmuck, mit 2 einer; auf schweren Stufen besonders
  z.stufe = 0;
  z.runde = { ende: 1, geloest: 0 }; MB.geloestInRunde(z);
  chk(!MB.rundeBeendenBurg(z).schmuck && z.schmuckOffen === 0 && z.runde === null, 'meine burg: 1 richtige Burg bringt keinen Schmuck');
  z.runde = { ende: 1, geloest: 0 }; MB.geloestInRunde(z); z.stufe = 3; MB.geloestInRunde(z); z.stufe = 0;
  let e = MB.rundeBeendenBurg(z);
  chk(e.schmuck && !e.besonders && z.schmuckOffen === 1 && z.besondersOffen === 0 && !z.angebotBesonders, 'meine burg: kurz umschalten bringt nichts Besonderes');
  chk(z.schmuckAngebot.map(id => MB.SCHMUCK_INFO[id].gruppe).join() === 'fahne,tier,fantasie' && !z.schmuckAngebot.some(id => MB.SCHMUCK_INFO[id].besonders), 'meine burg: normales Angebot');
  chk(MB.schmuckWaehlen(z, 5) === null && z.schmuckOffen === 1, 'meine burg: ungültige Schmuck-Wahl ändert nichts');
  const id1 = z.schmuckAngebot[1], s1 = MB.schmuckWaehlen(z, 1, 'klein');
  chk(s1 && s1.id === id1 && s1.neu && z.truhe.includes(id1) && k.schmuck.tier === id1 && z.baustellen.versteckt.schmuck.tier === '' && z.schmuckOffen === 0, 'meine burg: Tier an die Burg von Klein');
  // An- und ablegen, an jede Burg
  chk(MB.schmuckAnlegen(z, 'versteckt', id1) === true && z.baustellen.versteckt.schmuck.tier === id1, 'meine burg: dasselbe Stück auch an die Kristallburg');
  chk(MB.schmuckAnlegen(z, 'klein', id1) === false && k.schmuck.tier === '', 'meine burg: abgelegt');
  chk(MB.schmuckAnlegen(z, 'gross', id1) === false && MB.schmuckAnlegen(z, 'klein', id1 === 'drache' ? 'katze' : 'drache') === false, 'meine burg: nur besuchte Burgen, nur aus der Truhe');
  // Besondere Runde: 2 richtige auf Versteckt
  z.stufe = 3; z.runde = { ende: 1, geloest: 0 }; MB.geloestInRunde(z); MB.geloestInRunde(z);
  e = MB.rundeBeendenBurg(z);
  chk(e.besonders && z.besondersOffen === 1 && z.angebotBesonders && z.schmuckAngebot.join() === 'fahne-krone,einhorn,leuchtpilze', 'meine burg: besonderes Angebot ' + z.schmuckAngebot);
  MB.schmuckWaehlen(z, 1, 'versteckt');
  chk(z.truhe.includes('einhorn') && z.baustellen.versteckt.schmuck.tier === 'einhorn' && z.besondersOffen === 0 && !z.schmuckOffen, 'meine burg: Einhorn gewählt');
  z.runde = { ende: 1, geloest: 2, schwer: 2 }; MB.rundeBeendenBurg(z);
  chk(z.schmuckAngebot[0] === 'fahne-krone' && z.schmuckAngebot[1] !== 'einhorn' && !MB.SCHMUCK_INFO[z.schmuckAngebot[1]].besonders, 'meine burg: Einhorn schon da: normales Tier');
  MB.schmuckWaehlen(z, 0);
  // Viele normale Runden: Fehlendes zuerst, nie besonders
  for (let i = 0; i < 12; i++) {
    z.runde = { ende: 1, geloest: 3 }; MB.rundeBeendenBurg(z);
    const a = [...z.schmuckAngebot];
    chk(!a.some(id => MB.SCHMUCK_INFO[id].besonders), 'meine burg: normale Runde ohne Besonderes');
    for (const g of MB.SCHMUCK_GRUPPEN) { const fehlt = MB.SCHMUCK.filter(s => s.gruppe === g.id && !s.besonders && !z.truhe.includes(s.id)), im = a.find(id => MB.SCHMUCK_INFO[id].gruppe === g.id);
      chk(!fehlt.length || fehlt.some(s => s.id === im), 'meine burg: Fehlendes zuerst ' + g.id); }
    const zahl = g => MB.SCHMUCK.filter(s => s.gruppe === g && !s.besonders && !z.truhe.includes(s.id)).length;
    MB.schmuckWaehlen(z, [0, 1, 2].sort((p, q) => zahl(MB.SCHMUCK_GRUPPEN[q].id) - zahl(MB.SCHMUCK_GRUPPEN[p].id))[0]);
  }
  chk(z.truhe.filter(id => !MB.SCHMUCK_INFO[id].besonders).length === 12, 'meine burg: normale Stücke nach 12 Runden alle da ' + z.truhe.length);
  // Höchstens 20 offen
  for (let i = 0; i < 30; i++) { z.runde = { ende: 1, geloest: 2, schwer: 2 }; MB.rundeBeendenBurg(z); }
  chk(z.schmuckOffen === MB.MAX_OFFEN && z.besondersOffen === MB.MAX_OFFEN && z.schmuckAngebot.length === 3, 'meine burg: höchstens 20 offen');
  // Alter Stand (eine Burg) wird die Burg der zuletzt gespielten Stufe
  const alt = MB.zustandPruefen({ stufe: 1, burg: { form: 'wasser', material: 'sandstein', dach: 'blau', teile: 4, schmuck: { fahne: 'fahne-herz' } }, fortschritt: 1, burgWahl: [],
    truhe: ['fahne-herz'], schritteProTeil: 2 });
  chk(Object.keys(alt.baustellen).join() === 'gross' && alt.baustellen.gross.teile === 4 && alt.baustellen.gross.fortschritt === 1 && alt.baustellen.gross.schmuck.fahne === 'fahne-herz'
    && !alt.baustellen.gross.wahl.length, 'meine burg: alter Stand übernommen ' + JSON.stringify(alt.baustellen));
  // Speicher bereinigen
  const b = MB.zustandPruefen({ schritteProTeil: 99, stufe: 2,
    baustellen: { ungleich: { form: 'wasser', dach: 'blau', teile: 4, fortschritt: 5, schmuck: { fahne: 'fahne-herz', tier: '<img src=x>', fantasie: 'mond' }, wahl: [{ form: 'x' }] },
      klein: { form: '__proto__', dach: 'blau' }, __proto__: { form: 'schloss', dach: 'rosa' }, gross: 'x' },
    burgenFertig: [{ form: 'schloss', material: 'marmor', dach: 'lila', schmuck: {} }, { form: '__proto__', material: 'marmor', dach: 'lila' }, 'x', { form: 'ritter', material: 'kristall', dach: 'pink' }],
    truhe: ['fahne-herz', 'fahne-herz', '<b>', 'eule'], schmuckOffen: 2.5, besondersOffen: 3, schmuckAngebot: ['eule'], angebotBesonders: 'ja',
    runde: { ende: 5, geloest: -1, schwer: 4, tag: '<b>' }, stat: { klein: { geloest: 4 } } });
  const u = b.baustellen.ungleich;
  chk(b.schritteProTeil === 2 && Object.keys(b.baustellen).join() === 'ungleich' && u.form === 'wasser' && u.teile === 4 && u.fortschritt === 1 && !u.wahl.length
    && u.schmuck.fahne === 'fahne-herz' && u.schmuck.tier === '' && u.schmuck.fantasie === '' && JSON.stringify(b.truhe) === '["fahne-herz","eule"]'
    && b.burgenFertig.length === 1 && b.schmuckOffen === 0 && b.besondersOffen === 0 && !b.angebotBesonders && !b.schmuckAngebot.length
    && b.runde.geloest === 0 && b.runde.schwer === 0 && b.runde.tag === '' && b.stufe === 2 && b.stat.klein.geloest === 4, 'meine burg: Speicher bereinigt ' + JSON.stringify(b));
  const c = MB.zustandPruefen({ baustellen: { klein: { form: 'schloss', dach: 'rosa', teile: 3 } }, schmuckOffen: 3, schmuckAngebot: ['fahne-krone', 'einhorn', 'leuchtpilze'] });
  chk(c.schmuckOffen === 3 && c.schmuckAngebot.length === 3 && !c.schmuckAngebot.some(id => MB.SCHMUCK_INFO[id].besonders) && c.baustellen.klein.teile === 3,
    'meine burg: besonderes Angebot ohne Anspruch wird neu erstellt ' + JSON.stringify(c.schmuckAngebot));
  const d = MB.zustandPruefen({ baustellen: { klein: { form: 'schloss', dach: 'rosa', teile: 12 } } });
  chk(d.baustellen.klein.teile === 0 && d.baustellen.klein.form === 'schloss', 'meine burg: zu viele Teile → von vorn, Form bleibt');
  console.log('Meine Burg geprüft');
}

// Numi: Aufgaben je Stufe, Antworten, Tipps verraten nie das Ergebnis, Freunde, Sterne nur in der Runde, Speicher bereinigen
for (const st of NU.STAGES) {
  for (let i = 0; i < 2000; i++) {
    const p = NU.makeProblem(st);
    chk(p.answer === (p.op === '+' ? p.a + p.b : p.a - p.b) && p.answer >= 0 && p.answer <= st.max && p.a <= 20 && p.b >= 1, `numi ${st.id} ${p.a}${p.op}${p.b}`);
    chk(p.options.length === 4 && new Set(p.options).size === 4 && p.options.includes(p.answer) && p.options.every(o => o >= 0 && o <= st.max), `numi ${st.id} antworten ${p.options}`);
    if (st.id === 'p20z') chk(p.a + p.b > 10 && p.a < 10 && p.b < 10, 'numi p20z übergang');
    if (st.id === 'm20z') chk(p.a > 10 && p.a - p.b < 10, 'numi m20z übergang');
    const t = NU.getHint(p);
    chk(typeof t === 'string' && !new RegExp(`= ${p.answer}\\b`).test(t.replace(`= ${p.a}`, '')), `numi tipp verrät nichts: ${p.a}${p.op}${p.b} → ${t}`);
  }
}
{ let st = NU.blankStat();
  for (let i = 0; i < 24; i++) st = NU.updateStageStat(st, true, i + 1);
  chk(!st.mastered && st.gold && st.recent.length === 20, 'numi: unter 25 Aufgaben noch nicht sicher, Gold ab 10 in Folge');
  st = NU.updateStageStat(st, true, 25);
  chk(st.mastered, 'numi: sicher nach 25 Aufgaben mit 16 von 20');
  const alle = Object.fromEntries(NU.STAGES.map(s => [s.id, { mastered: true }]));
  chk(NU.computeUnlocked(alle).length === NU.CREATURES.length && NU.computeUnlocked({}).length === 0, 'numi: alle Freunde bei allen Stufen');
  chk(NU.recommendedStage({ p10: { mastered: true } }) === 'm10', 'numi: empfohlene Stufe'); }
{ chk(NU.numiPruefen({}).eingabe === 'tippen' && NU.numiPruefen({ eingabe: 'schreiben' }).eingabe === 'schreiben'
    && NU.numiPruefen({ eingabe: 'x' }).eingabe === 'tippen' && NU.numiPruefen({ eingabe: 5 }).eingabe === 'tippen', 'numi speicher: eingabe nur tippen/schreiben, sonst tippen'); }
{ const z = NU.numiPruefen({});
  chk(NU.sterneVergeben(z, true, 1).sterne === 0 && z.stars === 0, 'numi: ohne Runde keine Sterne (freies Üben)');
  z.runde = { ende: Date.now() + 1000 };
  chk(NU.sterneVergeben(z, true, 4).sterne === 1 && NU.sterneVergeben(z, true, 5).bonus === 5 && z.stars === 7 && NU.sterneVergeben(z, false, 0).sterne === 1, 'numi: 1 Stern, bei 5 in Folge 5 Extra');
  const e = NU.rundeBeendenNumi(z);
  chk(e.sterne === 8 && e.aufgaben === 3 && z.runde === null, 'numi: Runde beenden zählt Sterne der Runde ' + JSON.stringify(e)); }
{ const z = NU.numiPruefen({ stars: -3, ton: false, best: 1.5, last: { done: 2, correct: 9 },
    stages: { p10: { att: 3, ok: 9, recent: [true, 'x', false], mastered: 'ja', gold: true }, boese: { att: 1 }, m10: 'kaputt' },
    history: [{ ts: 5, stageId: 'p10', done: 2, correct: 1, durationSec: 30 }, { ts: 5, stageId: '<b>', done: 1 }, null, ...Array(20).fill({ ts: 9, stageId: 'm10', done: 1, correct: 1, durationSec: 1 })],
    runde: { ende: 123, pause: -1, zeitUm: 'ja', sterne: 2.5 } });
  chk(z.stars === 0 && z.ton === false && z.best === 0 && z.last.correct === 2, 'numi speicher: zahlen begrenzt');
  chk(JSON.stringify(Object.keys(z.stages)) === '["p10"]' && z.stages.p10.ok === 3 && z.stages.p10.mastered === false && z.stages.p10.gold === true && z.stages.p10.recent.length === 2, 'numi speicher: stufen geprüft ' + JSON.stringify(z.stages));
  chk(z.history.length === 10 && z.history[0].stageId === 'p10' && z.history.every(h => NU.stageById(h.stageId)), 'numi speicher: verlauf geprüft, höchstens 10');
  chk(z.runde.ende === 123 && z.runde.pause === null && z.runde.zeitUm === false && z.runde.sterne === 0 && Array.isArray(z.walkers), 'numi speicher: runde geprüft');
  chk(NU.numiPruefen(null).runde === null && NU.numiPruefen('x').stars === 0, 'numi speicher: kaputt → standard'); }
console.log('Numi geprüft');
console.log(fehler ? fehler + ' Fehler' : 'alles ok');
process.exit(fehler ? 1 : 0);
