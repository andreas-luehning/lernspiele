// Numi: Plus und Minus bis 20 in 9 Stufen, Antwort tippen, Sterne (Extra), „Numis Freunde“ (Sammlung).
// Übernommen aus dem Numi-Repository (app.js, React ohne Build). Angepasst für die Lernspiele:
//  - ES-Modul: importiert Speicher, Runde und Lernzeit aus gemeinsam/; React kommt als globales
//    React/ReactDOM aus vendor/ (klassische Skripte mit defer, laufen vor diesem Modul).
//  - Speicher lernspiele:numi über gemeinsam/speicher.js (numiPruefen prüft beim Lesen), kein numi-save-v1.
//  - Gemeinsame 5-Minuten-Runde und Lernzeit (gemeinsam/runde.js) statt Numis Minuten-Uhr; Sterne nur in einer Runde.
//  - Kein Vorlesen, keine Google Fonts, kein <style> per React: Aussehen in numi.css (Tokens aus theme.css).
//  - Kopfzeile steht in index.html (Zurück, Tag/Nacht, „?“); Uhr, Sterne und Ton zeichnet React per Portal hinein.
// Datenschutz: Texte setzt React als Text (wie textContent), nie als HTML. Nichts wird gesendet.
import { lesen, schreiben } from '../gemeinsam/speicher.js';
import { Runde, uhrText } from '../gemeinsam/runde.js';
import { eingabeEinrichten } from '../gemeinsam/eingabe.js';
import { geuebt, lernzeitGesamt } from '../gemeinsam/lernzeit.js';
import {
  rand, STAGES, stageById, achievementText, fmtDuration, fmtDay, makeProblem, getHint, blankStat, stat, updateStageStat,
  computeUnlocked, recommendedStage, CREATURES, STANDARD, numiPruefen, sterneVergeben, rundeBeendenNumi, verlaufEintragen,
} from './logik.js';

const { useState, useRef, useEffect, useCallback, useMemo } = React;
const h = React.createElement;
const LERNZEIT_UM = 'Deine Lernzeit für heute ist um. Du kannst frei weiter üben.';

/* ---------- Gespeicherter Zustand ---------- */
// Ein einziges Objekt, das nur verändert, nie ersetzt wird: gemeinsam/runde.js hält es fest und schreibt die Runde hinein.
const Z = numiPruefen(lesen('numi', STANDARD));
const speichern = () => schreiben('numi', Z);
const tonRef = { get current() { return Z.ton; } };

/* ---------- Runde und Lernzeit (gemeinsam/runde.js, eigener Speicher, keine Schnecke) ---------- */
const uhr = { rest: 0, dauer: 1, pause: false, hoerer: new Set() };
const bruecke = { zeitUm: () => runde.beenden(), pause: () => {}, ende: () => {} };   // App setzt die echten Handler
const runde = new Runde({
  speicher: { laden: () => Z, speichern, beenden: z => rundeBeendenNumi(z) },
  onTick: (rest, dauer, pause) => { uhr.rest = rest; uhr.dauer = dauer; uhr.pause = !!pause; uhr.hoerer.forEach(f => f()); },
  onZeitUm: () => bruecke.zeitUm(),
  onPause: () => bruecke.pause(),
  onEnde: erg => bruecke.ende(erg),
});
const istFrei = () => !runde.laeuft && !runde.heuteMoeglich;   // Lernzeit für heute um: freies Üben ohne Sterne

/* ---------- Töne (Web Audio, nur auf dem Gerät erzeugt) ---------- */
function useSound(onRef) {
  const ctxRef = useRef(null);
  const ensure = () => {
    if (!ctxRef.current) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctxRef.current = new AC();
    }
    if (ctxRef.current && ctxRef.current.state === 'suspended') ctxRef.current.resume();
    return ctxRef.current;
  };
  const tone = (f, s, d, t = 'triangle', v = 0.16) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = t;
    o.frequency.setValueAtTime(f, ctx.currentTime + s);
    g.gain.setValueAtTime(0.0001, ctx.currentTime + s);
    g.gain.exponentialRampToValueAtTime(v, ctx.currentTime + s + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + s + d);
    o.connect(g); g.connect(ctx.destination);
    o.start(ctx.currentTime + s); o.stop(ctx.currentTime + s + d + 0.05);
  };
  return useCallback(kind => {
    if (!onRef.current) return;
    try {
      const ctx = ensure();
      if (!ctx) return;
      if (kind === 'right') { tone(523, 0, .15); tone(659, .08, .15); tone(784, .16, .24); }
      else if (kind === 'retry') { tone(330, 0, .18, 'sine', .13); tone(247, .12, .22, 'sine', .11); }
      else if (kind === 'unlock') { tone(523, 0, .13); tone(698, .1, .13); tone(880, .2, .13); tone(1046, .3, .32); }
      else if (kind === 'tap') tone(440, 0, .05, 'sine', .07);
    } catch (e) { /* ohne Ton weiter */ }
  }, [onRef]);
}

/* ---------- Figuren (unverändert aus Numi) ---------- */
function Creature({ c, size = 96, locked = false, bob = false }) {
  if (locked) return h('svg', { width: size, height: size, viewBox: '0 0 100 100', 'aria-hidden': true },
    h('circle', { className: 'zh-lock-c', cx: '50', cy: '55', r: '34', fill: '#E7E2F2' }),
    h('text', { className: 'zh-lock-t', x: '50', y: '68', textAnchor: 'middle', fontSize: '34', fill: '#C3B9DC' }, '?'));
  return h('svg', { className: bob ? 'zh-bob' : '', width: size, height: size, viewBox: '0 0 100 100' },
    c.horn && h(React.Fragment, null,
      h('path', { d: 'M34 26 L40 8 L46 26 Z', fill: c.c2 }),
      h('path', { d: 'M54 26 L60 8 L66 26 Z', fill: c.c2 })),
    h('ellipse', { cx: '50', cy: '58', rx: '36', ry: '34', fill: c.c1 }),
    h('ellipse', { cx: '50', cy: '72', rx: '30', ry: '22', fill: c.c2, opacity: '0.35' }),
    c.eyes === 3 ? h(React.Fragment, null,
      h('circle', { cx: '38', cy: '50', r: '8', fill: '#fff' }), h('circle', { cx: '38', cy: '51', r: '4', fill: '#2A2342' }),
      h('circle', { cx: '50', cy: '46', r: '8', fill: '#fff' }), h('circle', { cx: '50', cy: '47', r: '4', fill: '#2A2342' }),
      h('circle', { cx: '62', cy: '50', r: '8', fill: '#fff' }), h('circle', { cx: '62', cy: '51', r: '4', fill: '#2A2342' }))
      : h(React.Fragment, null,
        h('circle', { cx: '40', cy: '50', r: '9', fill: '#fff' }), h('circle', { cx: '41', cy: '51', r: '4.5', fill: '#2A2342' }),
        h('circle', { cx: '60', cy: '50', r: '9', fill: '#fff' }), h('circle', { cx: '61', cy: '51', r: '4.5', fill: '#2A2342' })),
    h('path', { d: 'M42 70 Q50 78 58 70', stroke: '#2A2342', strokeWidth: '3', fill: 'none', strokeLinecap: 'round' }));
}

/** Kleines Bild für „Andere Stufe“: vier Stufen-Kacheln wie auf Numis Startbild (1 · 2 / 3 · 4). */
function StufenBild() {
  const kachel = (x, y, n) => h(React.Fragment, { key: n },
    h('rect', { x, y, width: 15, height: 15, rx: 4 }),
    h('text', { x: x + 7.5, y: y + 11.5, textAnchor: 'middle' }, n));
  return h('svg', { className: 'zh-stufenbild', viewBox: '0 0 36 36', 'aria-hidden': 'true' },
    kachel(2, 2, 1), kachel(19, 2, 2), kachel(2, 19, 3), kachel(19, 19, 4));
}

function Mascot({ size = 110, mood = 'happy', bob = true }) {
  return h('svg', { className: bob ? 'zh-bob' : '', width: size, height: size, viewBox: '0 0 120 120', 'aria-hidden': true },
    h('circle', { cx: '60', cy: '62', r: '42', fill: '#FFC93C' }),
    h('circle', { cx: '60', cy: '74', r: '26', fill: '#FFE08A' }),
    h('circle', { cx: '47', cy: '54', r: '11', fill: '#fff' }), h('circle', { cx: '49', cy: '56', r: '5.5', fill: '#2A2342' }),
    h('circle', { cx: '73', cy: '54', r: '11', fill: '#fff' }), h('circle', { cx: '75', cy: '56', r: '5.5', fill: '#2A2342' }),
    h('circle', { cx: '38', cy: '70', r: '6', fill: '#FF8FAB', opacity: '0.7' }),
    h('circle', { cx: '82', cy: '70', r: '6', fill: '#FF8FAB', opacity: '0.7' }),
    mood === 'right'
      ? h('path', { d: 'M48 72 Q60 88 72 72 Q60 80 48 72 Z', fill: '#E04848' })
      : h('path', { d: 'M50 74 Q60 84 70 74', stroke: '#2A2342', strokeWidth: '3.5', fill: 'none', strokeLinecap: 'round' }),
    h('path', { d: 'M60 8 l3.4 7 7.6 1-5.5 5.4 1.3 7.6L60 32l-6.8 4 1.3-7.6L49 23l7.6-1z', fill: '#fff', stroke: '#F2A900', strokeWidth: '1.5' }));
}

function TwentyFrame({ p, reveal }) {
  const { a, b, op } = p;
  const love = op === '+' && a + b === 10;
  const cells = [];
  for (let i = 0; i < 20; i++) {
    let s = 'empty';
    if (op === '+') {
      if (i < a) s = 'a';
      else if (i < a + b) s = !love && a < 10 && i < 10 && a + b >= 10 ? 'partner' : 'b';
    } else if (i < a) s = i >= a - b ? 'removed' : 'a';
    cells.push(s);
  }
  const rows = [cells.slice(0, 10), cells.slice(10, 20)];
  return h('div', { className: 'zh-frame', 'aria-hidden': !reveal }, rows.map((row, r) => h('div', { className: 'zh-row', key: r },
    row.map((s, c) => {
      const i = r * 10 + c;
      // style per CSSOM (React setzt element.style): unter der CSP erlaubt, anders als ein style-Attribut im HTML
      return h('div', { key: i, className: `zh-cell${c === 5 ? ' mid' : ''}` },
        reveal && s !== 'empty' && h('span', {
          className: `zh-dot zh-dot-${s}${love && s === 'a' ? ' love-a' : ''}${love && s === 'b' ? ' love-b' : ''}`,
          style: { animationDelay: `${i * 40}ms` },
        }, s === 'removed' ? '✕' : ''));
    }))));
}

function Confetti({ show }) {
  // Positionen einmal pro Konfetti würfeln, nicht bei jedem Neuzeichnen
  const teile = useMemo(() => Array.from({ length: 26 }, () => ({ left: rand(2, 96), delay: rand(0, 300), rot: rand(0, 360) })), [show]);
  if (!show) return null;
  return h('div', { className: 'zh-confetti', 'aria-hidden': 'true' }, teile.map((t, i) => h('span', {
    key: i, className: `f${i % 6}`, style: { left: `${t.left}%`, animationDelay: `${t.delay}ms`, transform: `rotate(${t.rot}deg)` },
  })));
}

/* ---------- Kopfzeile: Uhr, Sterne, Ton (per Portal in den festen Kopf aus index.html) ---------- */
function Uhr() {
  const [, neu] = useState(0);
  useEffect(() => { const f = () => neu(n => n + 1); uhr.hoerer.add(f); return () => { uhr.hoerer.delete(f); }; }, []);
  const anteil = Math.max(0, Math.min(1, uhr.rest / uhr.dauer));
  return h('div', { className: `uhr${uhr.rest <= 0 ? ' um' : ''}${uhr.pause ? ' pause' : ''}`, id: 'uhr', role: 'timer', 'aria-label': 'Restzeit' },
    h('span', { id: 'uhrzeit' }, uhrText(uhr.rest)),
    h('div', { className: 'sand', 'aria-hidden': 'true' }, h('i', { style: { width: `${anteil * 100}%` } })));
}
function Kopf({ frei, onTon, onFreunde }) {
  const ziel = document.getElementById('kopf-numi');
  if (!ziel) return null;
  return ReactDOM.createPortal(h(React.Fragment, null,
    h(Uhr),
    h('div', { className: `n-sterne${frei ? ' aus' : ''}`, id: 'sterne', role: 'img', 'aria-label': `${Z.stars} Sterne` }, '⭐ ', h('span', null, Z.stars)),
    h('button', { type: 'button', className: 'info-btn n-freunde', id: 'b-freunde', 'aria-label': 'Numis Freunde', onClick: onFreunde },
      h(Creature, { c: CREATURES[2], size: 42 })),
    h('button', { type: 'button', className: 'info-btn n-ton', id: 'b-ton', 'aria-pressed': Z.ton, 'aria-label': 'Ton', onClick: onTon }, Z.ton ? '🔊' : '🔇')), ziel);
}

/* ---------- App ---------- */
/* ---------- Schreibfeld (gemeinsam/eingabe.js) ---------- */
/**
 * Leerer Container: React zeichnet nie hinein, das Schreibfeld baut sein DOM selbst.
 * eingabeEinrichten läuft einmal; die Handler holen sich immer den aktuellen Stand über Refs.
 */
function Schreiben({ problemNr, onZahl, onHinweis, gesperrt, handle }) {
  const box = useRef(null);
  const neu = useRef({ onZahl, onHinweis, gesperrt });
  neu.current = { onZahl, onHinweis, gesperrt };
  useEffect(() => {
    const e = eingabeEinrichten({
      zustand: Z, speichern, optionen: document.createElement('div'), box: box.current,   // Knöpfe zeichnet React, nicht dieser Baustein
      onZahl: w => neu.current.onZahl(w),
      hinweis: (t, art) => neu.current.onHinweis(t, art),
      gesperrt: () => neu.current.gesperrt(),
    });
    handle.current = e;
    e.zeigen();
    return () => { e.feld()?.freigeben(); handle.current = null; };
  }, []);
  useEffect(() => { handle.current?.neueAufgabe(); }, [problemNr]);
  return h('div', { className: 'schreib-box', id: 'schreiben', ref: box });
}

function App() {
  const [, neuZeichnen] = useState(0);
  const aendern = useCallback(fn => { fn(Z); speichern(); neuZeichnen(n => n + 1); }, []);
  const [screen, setScreen] = useState('home');
  const [problem, setProblem] = useState(null);
  const [status, setStatus] = useState('idle');
  const [wrong, setWrong] = useState([]);
  const [showHelp, setShowHelp] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [streakMsg, setStreakMsg] = useState(null);
  const [helpUsed, setHelpUsed] = useState(false);
  const [report, setReport] = useState(null);
  const [friendPopup, setFriendPopup] = useState(null);
  const [resetAsk, setResetAsk] = useState(false);
  const [hinweis, setHinweis] = useState(null);           // { text, art: 'pause' | 'weiter' | 'zeit' }
  const lockRef = useRef(false);                           // nach der richtigen Antwort bis zur nächsten Aufgabe
  const versuchtRef = useRef(false);                       // Aufgabe angefangen (Fehlversuch), darf nach Zeitende fertig werden
  const sessionRef = useRef({ stageId: 'p10', results: [], offen: false, unlockedAtStart: [] });
  const stageIdRef = useRef('p10');
  const problemRef = useRef(null);
  const screenRef = useRef('home');
  const zielNachRunde = useRef('report');
  const infoRef = useRef(() => {});
  const eingabeRef = useRef(null);                         // Schreibfeld (gemeinsam/eingabe.js), nur beim Schreiben
  const pickRef = useRef(() => {});
  const [problemNr, setProblemNr] = useState(0);
  const play = useSound(tonRef);
  const frei = istFrei();
  problemRef.current = problem;

  /** Bildschirm wechseln. Außerhalb des Spiels übt niemand: die Uhr hält an. */
  const zeige = useCallback(s => {
    screenRef.current = s;
    setScreen(s);
    if (s !== 'play') runde.anhalten();
  }, []);

  const newProblem = useCallback(() => {
    lockRef.current = false; versuchtRef.current = false;
    setProblem(makeProblem(stageById(stageIdRef.current)));
    setProblemNr(n => n + 1);
    setStatus('idle'); setWrong([]); setShowHelp(false); setHelpUsed(false);
  }, []);

  const startSession = stageId => {
    stageIdRef.current = stageId;
    sessionRef.current = { stageId, results: [], startTs: Date.now(), offen: true, gezaehlt: false, unlockedAtStart: computeUnlocked(Z.stages) };
    setDoneCount(0); setStreak(0); setFriendPopup(null); setHinweis(null); setConfetti(false);
    newProblem();
    zeige('play');
  };

  /** Übung beenden (Bericht). rundeFertig: die Runde ist gerade zu Ende gegangen → Konfetti und Lob. */
  const finishSession = ({ rundeFertig = false, erg = null, ziel = 'report' } = {}) => {
    const sess = sessionRef.current;
    const uebung = sess.offen;
    sess.offen = false;
    const done = uebung ? sess.results.length : 0;
    const correct = uebung ? sess.results.filter(c => c === 'clean').length : 0;
    const newFriends = uebung ? computeUnlocked(Z.stages).filter(i => !sess.unlockedAtStart.includes(i)) : [];
    const prevDone = Z.last ? Z.last.done : null;
    if (uebung && sess.gezaehlt) {   // freies Üben (nach der Lernzeit) kommt nicht in Verlauf, Bestwert und „letztes Mal“
      const durationSec = Math.round((Date.now() - (sess.startTs || Date.now())) / 1000);
      aendern(z => {
        z.last = { done, correct };
        z.best = Math.max(z.best, done);
        verlaufEintragen(z, { ts: Date.now(), stageId: sess.stageId, done, correct, durationSec });
      });
    }
    setReport({
      uebung, done, correct, prevDone, newFriends, stageId: sess.stageId, results: sess.results,
      rundeFertig, rundeSterne: erg ? erg.sterne : 0, lernzeitUm: !!(erg && erg.lernzeitUm), nurUebung: uebung && !sess.gezaehlt,
    });
    setFriendPopup(null); setConfetti(false); setHinweis(null);
    zeige(ziel);
    if (rundeFertig || newFriends.length) setTimeout(() => play('unlock'), 500);
  };

  /** „‹ Fertig“ (oder „?“ im Spiel): Ist die Zeit schon um, endet jetzt die Runde, sonst macht sie Pause. */
  const fertig = (ziel = 'report') => {
    if (Z.runde && Z.runde.zeitUm) { zielNachRunde.current = ziel; runde.beenden(); }
    else finishSession({ ziel });
  };

  // Handler für die Runde (jedes Mal neu, damit sie den aktuellen Stand sehen)
  bruecke.ende = erg => {
    const ziel = zielNachRunde.current; zielNachRunde.current = 'report';
    finishSession({ rundeFertig: true, erg, ziel });
  };
  bruecke.zeitUm = () => {
    if (screenRef.current !== 'play') { runde.beenden(); return; }
    if (lockRef.current) return;                                   // gelöst: advance beendet die Runde
    if (versuchtRef.current) { setHinweis({ text: 'Die Zeit ist um! Mach diese Aufgabe noch fertig.', art: 'zeit' }); return; }
    runde.beenden();
  };
  bruecke.pause = () => {
    if (screenRef.current === 'play') setHinweis({ text: `Pause. ${Z.eingabe === 'schreiben' ? 'Schreib' : 'Tipp'} weiter, dann läuft die Uhr wieder.`, art: 'pause' });
  };
  // „?“ (ziel 'adult') und Freunde-Knopf (ziel 'collection'): nochmal drücken führt zurück zum Startbild;
  // im Spiel beendet er vorher die Übung wie „‹ Fertig“
  infoRef.current = (ziel = 'adult') => {
    play('tap');
    if (screenRef.current === ziel) zeige('home');
    else if (screenRef.current === 'play') fertig(ziel);
    else zeige(ziel);
  };

  useEffect(() => {
    // Beim Öffnen übt noch niemand: eine laufende Runde (z. B. nach Neuladen) hält an; war ihre Zeit schon um, endet sie jetzt
    if (Z.runde && Z.runde.zeitUm) runde.beenden(); else runde.anhalten();
    runde.tick();
    const knopf = document.getElementById('b-info');
    const f = () => infoRef.current('adult');
    knopf?.addEventListener('click', f);
    return () => knopf?.removeEventListener('click', f);
  }, []);
  useEffect(() => { document.getElementById('b-info')?.setAttribute('aria-expanded', String(screen === 'adult')); }, [screen]);

  /** Nächste Aufgabe (nur, wenn noch dieselbe Übung läuft). War die Zeit um, endet hier die Runde. */
  const advance = sess => {
    if (sessionRef.current !== sess || screenRef.current !== 'play') return;
    runde.aufgabeFertig();
    if (screenRef.current !== 'play') return;
    newProblem();
  };

  const handlePick = opt => {
    if (status === 'right' || lockRef.current) return;
    // Jede Antwort ist Mitarbeit: startet die Runde (falls heute noch Lernzeit übrig ist) oder setzt sie fort
    const akt = runde.aktivitaet();
    if (akt === 'weiter') setHinweis({ text: 'Weiter geht’s!', art: 'weiter' });
    else if (hinweis && hinweis.art !== 'zeit') setHinweis(null);
    const sess = sessionRef.current;
    if (opt === problem.answer) {
      lockRef.current = true;
      eingabeRef.current?.feld()?.el.classList.add('ok');
      const category = helpUsed ? 'help' : (wrong.length === 0 ? 'clean' : 'retry');
      const clean = category === 'clean';
      const newStreak = clean ? streak + 1 : 0;
      setStreak(newStreak);
      play('right');
      setStatus('right');
      setConfetti(true);
      sess.results.push(category);
      setDoneCount(d => d + 1);
      // Zählt nur, solange eine Runde läuft. Ist die Lernzeit um, ist es nur Übung: kein Lernstand, keine Freunde, keine Sterne.
      const zaehlt = !!Z.runde;
      let justUnlocked = [], bonus = 0;
      if (zaehlt) {
        sess.gezaehlt = true;
        const sid = stageIdRef.current;
        const newSt = updateStageStat(Z.stages[sid] || blankStat(), clean, newStreak);
        const before = computeUnlocked(Z.stages);
        justUnlocked = computeUnlocked({ ...Z.stages, [sid]: newSt }).filter(i => !before.includes(i));
        aendern(z => { z.stages[sid] = newSt; bonus = sterneVergeben(z, clean, newStreak).bonus; });
      }
      if (bonus) {
        setStreakMsg(`🔥 ${newStreak} in Folge! +5 ⭐`);
        setTimeout(() => setStreakMsg(null), 1800);
      }
      setTimeout(() => setConfetti(false), 1100);
      if (justUnlocked.length) {
        setTimeout(() => { if (sessionRef.current === sess && screenRef.current === 'play') { setFriendPopup(justUnlocked); play('unlock'); } }, 700);
      } else {
        setTimeout(() => advance(sess), 1350);
      }
    } else {
      versuchtRef.current = true;
      play('retry');
      setShowHelp(true);
      setStreak(0);
      setWrong(w => (w.includes(opt) ? w : [...w, opt]));
      const f = eingabeRef.current?.feld();
      if (f) {                                                    // Schreiben: Feld wackelt kurz und wird geleert
        f.el.classList.remove('no'); void f.el.offsetWidth; f.el.classList.add('no');
        const pr = problem;
        setTimeout(() => { if (!lockRef.current && sessionRef.current === sess && pr === problemRef.current) { f.loeschen(); f.el.classList.remove('no'); } }, 900);
      }
    }
  };
  pickRef.current = handlePick;

  const toggleTon = () => aendern(z => { z.ton = !z.ton; });
  const doReset = () => {
    // Nur Numi (im Probe-Modus nur die Probe-Daten); die laufende Runde und die Lernzeit bleiben
    const r = Z.runde;
    Object.assign(Z, numiPruefen({}), { runde: r, ton: Z.ton, eingabe: Z.eingabe });
    speichern();
    setResetAsk(false);
    neuZeichnen(n => n + 1);
    zeige('home');
  };

  const unlocked = computeUnlocked(Z.stages);
  const recId = recommendedStage(Z.stages);
  const recStage = stageById(recId);
  const kopf = h(Kopf, { frei, onTon: () => { toggleTon(); play('tap'); }, onFreunde: () => infoRef.current('collection') });
  const freiText = frei && h('p', { className: 'zh-frei', role: 'status' }, LERNZEIT_UM);
  const rahmen = (...kinder) => h('div', { className: 'zh-root' }, kopf, h('main', { className: `zh-main${screen === 'play' && Z.eingabe === 'schreiben' ? ' schreibt' : ''}` }, ...kinder));

  if (screen === 'home') {
    return rahmen(
      h('div', { className: 'zh-hero' },
        h(Mascot, { size: 120 }),
        h('p', { className: 'zh-tag' }, 'Übe Plus und Minus bis 20 – in deinem Tempo.')),
      freiText,
      h('button', { type: 'button', className: 'zh-rec', id: 'b-los', onClick: () => { play('tap'); startSession(recId); } },
        h('span', { className: 'zh-recicon' }, recStage.icon),
        h('span', { className: 'zh-rectext' }, h('small', null, 'Weiter geht’s'), h('strong', null, recStage.name)),
        h('span', { className: 'zh-recgo' }, 'Los!')),
      h('p', { className: 'zh-section' }, 'Alle Stufen'),
      h('div', { className: 'zh-stages' }, STAGES.map(s => {
        const st = stat(Z, s.id);
        const badge = st.gold ? '⭐' : st.mastered ? '✓' : '';
        return h('button', {
          type: 'button', key: s.id, 'data-stufe': s.id,
          className: `zh-stile${st.gold ? ' gold' : st.mastered ? ' done' : ''}`,
          onClick: () => { play('tap'); startSession(s.id); },
        }, h('span', { className: 'zh-snum' }, s.n), h('span', { className: 'zh-sname' }, s.name), badge && h('span', { className: 'zh-sbadge' }, badge));
      })),
      h('button', { type: 'button', className: 'zh-collectbtn', onClick: () => { play('tap'); zeige('collection'); } },
        `🏆 Meine Freunde (${unlocked.length}/${CREATURES.length})`));
  }

  if (screen === 'collection') {
    const labels = [...STAGES.map(s => `Stufe ${s.n}`), 'Alles bis 10', 'Ohne Übergang', 'Heft komplett'];
    return rahmen(
      h('button', { type: 'button', className: 'zh-back', onClick: () => { play('tap'); zeige('home'); } }, '‹ Zurück'),
      h('h2', { className: 'zh-h2' }, 'Deine Freunde'),
      h('p', { className: 'zh-tag' }, 'Jeder Freund kommt, wenn du eine Stufe sicher kannst.'),
      h('div', { className: 'zh-grid' }, CREATURES.map((c, i) => {
        const open = unlocked.includes(i);
        return h('div', { key: c.name, className: `zh-cardc${open ? ' open' : ''}` },
          h(Creature, { c, locked: !open, size: 78, bob: open }),
          h('span', null, open ? c.name : '???'),
          h('small', null, labels[i]));
      })));
  }

  if (screen === 'report' && report) {
    const r = report;
    const maxv = Math.max(r.done, r.prevDone || 0, 1);
    const more = r.prevDone != null && r.done > r.prevDone;
    return rahmen(
      h(Confetti, { show: r.rundeFertig }),
      h('div', { className: 'zh-card zh-report' },
        r.rundeFertig && h('div', { className: 'zh-lob', id: 'lob', role: 'status' },
          h(Mascot, { size: 96, mood: 'right' }),
          h('p', { className: 'zh-lobtitel' }, 'Runde geschafft!'),
          h('p', { className: 'zh-lobtext' }, r.rundeSterne > 0 ? `Toll durchgehalten! ${r.rundeSterne} ⭐ in dieser Runde.` : 'Toll durchgehalten!'),
          r.lernzeitUm && h('p', { className: 'zh-lobtext klein' }, LERNZEIT_UM)),
        r.uebung && h(React.Fragment, null,
          h('div', { className: 'zh-rhead' }, !r.rundeFertig && h(Mascot, { size: 56, mood: 'right' }), h('h2', { className: 'zh-h2' }, 'Dein Bericht')),
          r.nurUebung && h('p', { className: 'zh-frei', id: 'nur-uebung', role: 'status' }, LERNZEIT_UM),
          h('div', { className: 'zh-bignum' }, r.done, h('small', null, 'geschafft')),
          h('div', { className: `zh-repdots${r.results.length > 40 ? ' small' : ''}` },
            r.results.slice(0, 80).map((cat, i) => h('span', { key: i, className: `zh-rdot ${cat}` }))),
          h('div', { className: 'zh-dotlegend' },
            h('span', { className: 'zh-rdot clean' }), ' allein  ', h('span', { className: 'zh-rdot help' }), ' mit Hilfe  ',
            h('span', { className: 'zh-rdot retry' }), ' nach Korrektur'),
          h('div', { className: 'zh-rightlbl' }, r.correct, ' gleich richtig ✓'),
          r.prevDone != null && !r.nurUebung && h('div', { className: 'zh-compare' },
            h('div', { className: 'zh-bw' },
              h('span', { className: 'zh-bn old' }, r.prevDone),
              h('span', { className: 'zh-bar old', style: { height: `${20 + r.prevDone / maxv * 80}px` } }),
              h('small', null, 'letztes Mal')),
            more && h('div', { className: 'zh-arrow' }, '▲'),
            h('div', { className: 'zh-bw' },
              h('span', { className: 'zh-bn new' }, r.done),
              h('span', { className: 'zh-bar new', style: { height: `${20 + r.done / maxv * 80}px` } }),
              h('small', null, 'heute')))),
        r.newFriends.length > 0 && h('div', { className: 'zh-reveal' },
          h('div', { className: 'zh-sunburst', 'aria-hidden': 'true' }),
          h('div', { className: 'zh-revtitle' }, '🎉 Neuer Freund!'),
          h('div', { className: 'zh-friendrow' }, r.newFriends.map(i => h('div', { key: i, className: 'zh-friendone zh-popin' },
            h(Creature, { c: CREATURES[i], size: r.newFriends.length > 1 ? 66 : 96, bob: true }),
            h('div', { className: 'zh-fpill' }, CREATURES[i].name)))),
          h('span', { className: 'zh-spark s1' }, '✨'), h('span', { className: 'zh-spark s2' }, '⭐'),
          h('span', { className: 'zh-spark s3' }, '✨'), h('span', { className: 'zh-spark s4' }, '⭐')),
        h('div', { className: 'zh-rbtns' },
          h('button', { type: 'button', className: 'zh-primary', id: 'b-nochmal', onClick: () => { play('tap'); startSession(r.stageId); } }, 'Nochmal ▶'),
          h('button', { type: 'button', className: 'zh-ghost zh-stufenwahl', id: 'b-andere-stufe', onClick: () => { play('tap'); zeige('home'); } },
            h(StufenBild), 'Andere Stufe'))));
  }

  if (screen === 'adult') {
    const minHeute = Math.floor(geuebt() / 60000), minGesamt = Math.round(lernzeitGesamt() / 60000);
    return rahmen(
      h('button', { type: 'button', className: 'zh-back', onClick: () => { play('tap'); zeige('home'); } }, '‹ Zurück'),
      h('h2', { className: 'zh-h2' }, 'Für Erwachsene'),
      h('div', { className: 'zh-card zh-block zh-text' },
        h('p', null, 'Numi übt Plus und Minus bis 20 in 9 Stufen. Eine Stufe ist sicher, wenn nach mindestens 25 Aufgaben von den letzten 20 mindestens 16 gleich richtig waren; dann kommt ein neuer Freund. „Zeig mir’s“ zeigt das Zwanzigerfeld und einen Rechentipp, nie das Ergebnis.'),
        h('p', null, 'Eine Runde dauert 5 Minuten und beginnt mit der ersten Antwort. Die Uhr hält an, wenn eine Minute niemand antwortet oder das Spiel verlassen wird, und zählt zur gemeinsamen Lernzeit aller Spiele (einstellbar auf der Startseite unter „Für Erwachsene“). Sterne, Lernstand und neue Freunde gibt es nur während einer Runde. Ist die Lernzeit um, geht freies Üben: Numi lobt weiter, aber es zählt nichts (keine Sterne, kein Lernstand, kein Eintrag bei „Letzte Übungen“). Nach jeder fertigen Runde gibt es Konfetti und ein Lob von Numi.'),
        h('p', { id: 'lernzeit-heute' }, `Lernzeit heute: ${Math.min(minHeute, minGesamt)} von ${minGesamt} Minuten.`),
        h('p', null, 'Alles bleibt auf diesem Gerät. Es wird nichts gesendet.')),
      h('div', { className: 'zh-card zh-block' },
        h('p', { className: 'zh-blabel' }, 'Ton'),
        h('div', { className: 'zh-toggles' },
          h('button', { type: 'button', className: `zh-tg${Z.ton ? ' on' : ''}`, 'aria-pressed': Z.ton, onClick: toggleTon }, Z.ton ? '🔊 Ton an' : '🔇 Ton aus'))),
      h('div', { className: 'zh-card zh-block' },
        h('p', { className: 'zh-blabel' }, 'Antwort'),
        h('div', { className: 'zh-toggles', id: 'eingabe', role: 'group', 'aria-label': 'Antwort' },
          [['tippen', '👆 Tippen'], ['schreiben', '✏️ Schreiben']].map(([art, text]) => h('button', {
            type: 'button', key: art, 'data-eingabe': art, className: `zh-tg${Z.eingabe === art ? ' on' : ''}`, 'aria-pressed': Z.eingabe === art,
            onClick: () => { play('tap'); aendern(z => { z.eingabe = art; }); },
          }, text))),
        h('p', { className: 'zh-histempty' }, 'Beim Schreiben schreibt das Kind die Zahl in ein Feld statt auf einen Knopf zu tippen. Die Handschrift wird nicht gespeichert.')),
      h('div', { className: 'zh-card zh-block' },
        h('p', { className: 'zh-blabel' }, 'Lernstand'),
        STAGES.map(s => {
          const st = stat(Z, s.id);
          return h('div', { key: s.id, className: 'zh-statrow' },
            h('span', { className: 'zh-srn' }, s.n),
            h('span', { className: 'zh-srname' }, s.name),
            h('span', { className: 'zh-srstate' }, st.gold ? '⭐ Gold' : st.mastered ? '✓ sicher' : st.att ? `${st.ok}/${st.att}` : '–'));
        })),
      h('div', { className: 'zh-card zh-block' },
        h('p', { className: 'zh-blabel' }, 'Letzte Übungen'),
        Z.history.length === 0 ? h('p', { className: 'zh-histempty' }, 'Noch keine Übungen') : Z.history.map((e, i) => {
          const s = stageById(e.stageId);
          return h('div', { key: i, className: 'zh-histrow' },
            h('span', { className: 'zh-histday' }, fmtDay(e.ts)),
            h('span', { className: 'zh-histname' }, s ? s.name : e.stageId),
            h('span', { className: 'zh-histdur' }, '⏱ ', fmtDuration(e.durationSec)),
            h('span', { className: 'zh-histscore' }, e.correct, '/', e.done, ' richtig'));
        })),
      h('button', { type: 'button', className: 'zh-danger', onClick: () => setResetAsk(true) }, 'Numi zurücksetzen'),
      resetAsk && h('div', { className: 'zh-modal', onClick: () => setResetAsk(false) },
        h('div', { className: 'zh-modalcard', role: 'dialog', 'aria-modal': 'true', onClick: e => e.stopPropagation() },
          h('h3', { className: 'zh-h2' }, 'Wirklich zurücksetzen?'),
          h('p', { className: 'zh-tag' }, 'Numis Sterne, Freunde und Lernstand werden gelöscht. Andere Spiele und die Lernzeit bleiben.'),
          h('div', { className: 'zh-rbtns' },
            h('button', { type: 'button', className: 'zh-danger', onClick: doReset }, 'Ja, löschen'),
            h('button', { type: 'button', className: 'zh-ghost', onClick: () => setResetAsk(false) }, 'Abbrechen')))),
      h('p', { className: 'zh-version' }, 'Numi (aus Numi v15, in den Lernspielen)'));
  }

  if (!problem) return rahmen();
  const p = problem;
  return rahmen(
    h(Confetti, { show: confetti }),
    h('div', { className: 'zh-playtop' },
      h('button', { type: 'button', className: 'zh-back', id: 'b-fertig', onClick: () => { play('tap'); fertig(); } }, '‹ Fertig'),
      h('div', { className: 'zh-doneN' }, 'Aufgabe ', doneCount + 1)),
    hinweis ? h('p', { className: `zh-hinweis ${hinweis.art}`, id: 'hinweis', role: 'status' }, hinweis.text) : freiText,
    h('div', { className: `zh-card zh-problem${status === 'right' ? ' pop' : ''}` },
      h(Mascot, { size: 80, mood: status === 'right' ? 'right' : 'happy' }),
      h('div', { className: 'zh-equation', id: 'aufgabe', 'data-antwort': status === 'right' ? p.answer : '' },
        h('span', null, p.a), h('span', { className: 'zh-op' }, p.op), h('span', null, p.b), h('span', { className: 'zh-op' }, '='),
        h('span', { className: 'zh-blank' }, status === 'right' ? p.answer : '?'))),
    h('div', { className: 'zh-helprow' },
      h('button', {
        type: 'button', className: 'zh-help', id: 'b-hilfe',
        onClick: () => { play('tap'); if (runde.laeuft) runde.aktivitaet(); setHelpUsed(true); setShowHelp(s => !s); },
      }, showHelp ? '💤 Hilfe aus' : '💡 Zeig mir’s')),
    showHelp && h('div', { className: 'zh-card zh-helpbox' }, h(TwentyFrame, { p, reveal: true }), h('p', { className: 'zh-hinttext' }, getHint(p))),
    Z.eingabe === 'schreiben' ? h(Schreiben, {
      problemNr, handle: eingabeRef, gesperrt: () => lockRef.current,
      onZahl: w => pickRef.current(w),
      onHinweis: (text, art) => setHinweis(art === 'bad' ? { text, art: 'zeit' } : (lockRef.current ? null : { text, art: 'weiter' })),
    }) : h('div', { className: 'zh-options' }, p.options.map(opt => {
      const w = wrong.includes(opt), ri = status === 'right' && opt === p.answer;
      return h('button', { type: 'button', key: opt, disabled: w || status === 'right', className: `zh-opt${w ? ' wrong' : ''}${ri ? ' right' : ''}`, onClick: () => handlePick(opt) }, opt);
    })),
    status !== 'right' && wrong.length > 0 && h('p', { className: 'zh-encour' }, 'Fast! Schau ins Zwanzigerfeld und probier nochmal.'),
    !streakMsg && h('div', { className: `zh-streakbar${streak >= 1 ? '' : ' idle'}`, 'aria-live': 'polite' }, streak >= 1 ? `🔥 ${streak} richtig in Folge` : '🔥 Sammle eine Serie'),
    streakMsg && h('div', { className: 'zh-streakmsg', 'aria-live': 'polite' }, streakMsg),
    friendPopup && h('div', { className: 'zh-modal' },
      h('div', { className: 'zh-modalcard zh-friendpop', role: 'dialog', 'aria-modal': 'true' },
        h('div', { className: 'zh-sunburst', 'aria-hidden': 'true' }),
        h('div', { className: 'zh-revtitle' }, '🎉 Du hast einen neuen Freund!'),
        h('div', { className: 'zh-friendrow' }, friendPopup.map(i => h('div', { key: i, className: 'zh-friendone zh-popin' },
          h(Creature, { c: CREATURES[i], size: friendPopup.length > 1 ? 66 : 96, bob: true }),
          h('div', { className: 'zh-fpill' }, CREATURES[i].name)))),
        h('div', { className: 'zh-achieverow' }, friendPopup.map(i => h('p', { key: i, className: 'zh-achieve' }, achievementText(i)))),
        h('button', { type: 'button', className: 'zh-primary zh-popcont', onClick: () => { play('tap'); setFriendPopup(null); advance(sessionRef.current); } }, 'Weiter rechnen ▶'))));
}

runde.tick();
ReactDOM.createRoot(document.getElementById('root')).render(h(App));
