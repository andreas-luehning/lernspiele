// Prüft Numi (numi/): lädt ohne Fehler, keine fremden Anfragen, keine CSP-Verstöße, Aufgabe per Tippen lösen,
// Runde startet erst mit der ersten Antwort, Sterne nur in einer Runde, Lob mit Konfetti nach der Runde,
// Speicher lernspiele:numi (geprüft, kein numi-save-v1), Kachel nur im Probe-Modus, Hoch-/Querformat, Nachtmodus.
// Aufruf: python3 -m http.server 8123 (im Projektordner), dann: node tests/numi-browser.js
const { chromium } = require('playwright');
const { schreibe } = require('./hilfen.js');
const fs = require('fs'); const path = require('path');
const BASE = process.env.BASE || 'http://localhost:8123/';
const ROOT = path.join(__dirname, '..');

const heute = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/** Liest „a + b = ?“ und tippt die richtige (oder eine falsche) Zahl. */
async function antworten(page, richtig = true) {
  const t = await page.evaluate(() => [...document.querySelectorAll('#aufgabe span')].map(s => s.textContent));
  const a = +t[0], b = +t[2], loesung = t[1] === '+' ? a + b : a - b;
  const ok = await page.evaluate(({ loesung, richtig }) => {
    const k = [...document.querySelectorAll('.zh-opt:not(:disabled)')].find(x => (+x.textContent === loesung) === richtig);
    if (!k) return false; k.click(); return true;
  }, { loesung, richtig });
  return ok ? loesung : null;
}
const sterne = page => page.evaluate(() => +document.querySelector('#sterne span').textContent);
const probeLeeren = page => page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('lernspiele:probe:')) localStorage.removeItem(k); });

(async () => {
  let fehler = 0; const chk = (c, m) => { console.log((c ? 'ok     ' : 'FEHLER ') + m); if (!c) fehler++; };
  const b = await chromium.launch();
  const probleme = [], fremd = [];
  async function neueSeite(viewport = { width: 820, height: 1180 }) {
    const ctx = await b.newContext({ viewport });
    const page = await ctx.newPage();
    page.on('console', m => { if (m.type() === 'error') probleme.push(m.text()); });
    page.on('pageerror', e => probleme.push(e.message));
    ctx.on('request', r => { if (!r.url().startsWith(BASE)) fremd.push(r.url()); });
    await page.addInitScript(() => document.addEventListener('securitypolicyviolation', e => console.error('CSP: ' + e.violatedDirective + ' ' + e.blockedURI)));
    return page;
  }

  // 0. Quelltext: kein Vorlesen, keine fremden Adressen, kein Inline-Skript/-Style, eigener Speicher
  const html = fs.readFileSync(path.join(ROOT, 'numi/index.html'), 'utf8');
  const js = fs.readFileSync(path.join(ROOT, 'numi/app.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'numi/logik.js'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'numi/numi.css'), 'utf8');
  chk(!/speechSynthesis|SpeechSynthesisUtterance|voice/i.test(js), 'Kein Vorlesen mehr im Code');
  chk(!/https?:\/\//.test(js + css + html.replace(/<!--[\s\S]*?-->/g, '')), 'Keine Adressen fremder Server in numi/');
  chk(!/<script(?![^>]*\bsrc=)[^>]*>/i.test(html) && !/<style/i.test(html) && !/\sstyle=/i.test(html), 'index.html ohne Inline-Skript und Inline-Style');
  chk(/Content-Security-Policy/.test(html) && /name="referrer" content="no-referrer"/.test(html) && /name="robots" content="noindex"/.test(html), 'CSP-, Referrer- und Robots-Meta vorhanden');
  chk(!/['"]numi-save-v1['"]|\(['"]style['"]/.test(js) && !/\bminutes\b/.test(js), 'Kein alter Speicher, kein <style> per React, keine Minuten-Einstellung');

  chk(!/k-himmel|linearGradient/.test(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')) && !/\.k-h[123]\b/.test(fs.readFileSync(path.join(ROOT, 'startseite.css'), 'utf8')), 'Numi-Kachel ohne Verlauf (kein k-himmel, kein linearGradient, keine .k-h1–3)');

  // 1. Laden (Probe-Modus: Runde 1 Minute, eigener Speicher)
  const page = await neueSeite();
  await page.goto(BASE + 'numi/?probe');
  await probeLeeren(page);
  await page.evaluate(() => localStorage.setItem('numi-save-v1', JSON.stringify({ v: 1, stars: 99, stages: {}, settings: { minutes: 5, sound: true, voice: true } })));
  await page.reload(); await page.waitForTimeout(800);
  chk(await page.locator('#b-los').isVisible(), 'Startbild mit „Los!“ sichtbar');
  chk(await sterne(page) === 0, 'Alter Spielstand numi-save-v1 wird nicht gelesen (0 Sterne)');
  chk(await page.evaluate(() => document.fonts.check('800 20px Grandstander') && getComputedStyle(document.querySelector('.zh-recgo')).fontFamily.includes('Grandstander')), 'Schrift Grandstander lokal geladen');
  chk(await page.locator('a#b-zurueck[href="../"]').isVisible(), 'Zurück-Knopf zur Startseite');
  chk(await page.evaluate(() => !!document.querySelector('[data-thema-knopf] svg')), 'Tag/Nacht-Knopf hat sein Symbol');

  // 2. Runde startet erst mit der ersten Antwort
  await page.click('#b-los'); await page.waitForTimeout(1200);
  chk(await page.textContent('#uhrzeit') === '1:00', 'Nach „Los!“ steht die Uhr noch bei 1:00');
  await page.click('#b-hilfe'); await page.waitForTimeout(1200);
  chk(await page.textContent('#uhrzeit') === '1:00' && await page.locator('.zh-frame').isVisible(), '„Zeig mir’s“ zeigt das Zwanzigerfeld und startet keine Runde');
  // falsche Antwort startet die Runde (Mitarbeit), richtige löst die Aufgabe
  await antworten(page, false); await page.waitForTimeout(1300);
  chk(await page.textContent('#uhrzeit') !== '1:00', 'Erste Antwort (auch falsch) startet die Runde (' + await page.textContent('#uhrzeit') + ')');
  chk(await page.evaluate(() => !!JSON.parse(localStorage.getItem('lernspiele:probe:numi')).runde), 'Runde steht im Probe-Speicher lernspiele:probe:numi');
  const l1 = await antworten(page, true); await page.waitForTimeout(300);
  chk(l1 != null && await page.locator('.zh-opt.right').count() === 1 && (await page.textContent('.zh-blank')).trim() === String(l1), 'Aufgabe per Tippen gelöst, Ergebnis erscheint');
  chk(await sterne(page) === 1, 'Richtige Aufgabe in der Runde: 1 Stern');
  await page.waitForTimeout(1500);
  chk(await page.textContent('.zh-doneN') === 'Aufgabe 2', 'Nächste Aufgabe kommt von selbst');
  for (let i = 0; i < 3; i++) { await antworten(page, true); await page.waitForTimeout(1500); }
  chk(await sterne(page) === 4, 'Vier richtige: 4 Sterne');
  const gespeichert = await page.evaluate(() => ({ ...JSON.parse(localStorage.getItem('lernspiele:probe:numi')), echt: localStorage.getItem('lernspiele:numi') }));
  chk(gespeichert.version === 1 && gespeichert.stars === 4 && gespeichert.stages.p10.att === 4 && !gespeichert.echt, 'Speicher: Version, Sterne, Lernstand; echter Speicher unberührt');

  // 3. „‹ Fertig“: Bericht ohne Konfetti, Runde macht Pause
  await page.click('#b-fertig'); await page.waitForTimeout(400);
  chk(await page.locator('.zh-report').isVisible() && await page.locator('.zh-confetti').count() === 0 && await page.locator('#lob').count() === 0, '„Fertig“ mitten in der Runde: Bericht ohne Konfetti und Lob');
  const u1 = await page.textContent('#uhrzeit'); await page.waitForTimeout(1500);
  chk(await page.textContent('#uhrzeit') === u1 && await page.locator('#uhr.pause').count() === 1, 'Außerhalb des Spiels hält die Uhr an');
  // Zweiter Knopf im Bericht: „Andere Stufe“ mit Bild und Text (vorher nur ein Numi-Gesicht), führt zu Numis Startbild
  chk((await page.textContent('#b-andere-stufe')).includes('Andere Stufe') && await page.locator('#b-andere-stufe svg.zh-stufenbild').count() === 1, 'Bericht: Knopf „Andere Stufe“ mit Stufen-Bild');
  await page.click('#b-andere-stufe'); await page.waitForTimeout(300);
  chk(await page.locator('.zh-stile').count() === 9, '„Andere Stufe“ führt zu allen Stufen');
  await page.click('.zh-stile >> nth=0'); await page.waitForTimeout(300);
  await antworten(page, true); await page.waitForTimeout(1300);
  chk(await page.textContent('#uhrzeit') !== u1, 'Nächste Antwort setzt die Runde fort');

  // 4. Ende der Runde: Lob und Konfetti (Runde mit 2 s Rest vorbereiten)
  await page.goto(BASE + 'numi/');
  await page.evaluate(() => {
    const z = JSON.parse(localStorage.getItem('lernspiele:probe:numi'));
    z.runde = { ende: Date.now() + 2000, pause: null, tag: '', zeitUm: false, sterne: 7, aufgaben: 7 };
    localStorage.setItem('lernspiele:probe:numi', JSON.stringify(z));
  });
  await page.reload(); await page.waitForTimeout(500);
  await page.click('#b-los'); await page.waitForTimeout(300);
  await antworten(page, true); await page.waitForTimeout(4200);
  chk(await page.locator('#lob').isVisible() && /Runde geschafft/.test(await page.textContent('#lob')), 'Nach der Runde: Lob von Numi „Runde geschafft!“');
  chk(/8 ⭐/.test(await page.textContent('#lob')), 'Lob nennt die Sterne der Runde (8)');
  chk(await page.locator('.zh-confetti span').count() > 10, 'Nach der Runde: Konfetti');
  chk(await page.evaluate(() => JSON.parse(localStorage.getItem('lernspiele:probe:numi')).runde === null), 'Runde ist beendet');
  await page.screenshot({ path: path.join(ROOT, 'screenshots', 'numi-lob.png') });

  // 5. Lernzeit um: freies Üben ohne Sterne, mit Lob
  await page.evaluate(t => localStorage.setItem('lernspiele:probe:lernzeit', JSON.stringify({ version: 1, tag: t, ms: 30 * 60 * 1000 })), heute());
  await page.reload(); await page.waitForTimeout(500);
  chk(/Lernzeit für heute ist um/.test(await page.textContent('.zh-main')) && await page.locator('#sterne.aus').count() === 1, 'Lernzeit um: Hinweis und blasser Sternzähler');
  const s0 = await sterne(page);
  const vorher = await page.evaluate(() => { const z = JSON.parse(localStorage.getItem('lernspiele:probe:numi')); return JSON.stringify({ stages: z.stages, history: z.history, last: z.last, best: z.best }); });
  await page.click('#b-los'); await page.waitForTimeout(300);
  await antworten(page, true); await page.waitForTimeout(300);
  chk(await page.locator('.zh-opt.right').count() === 1 && await sterne(page) === s0, 'Freies Üben: richtig gelöst, aber kein Stern');
  chk(await page.evaluate(() => JSON.parse(localStorage.getItem('lernspiele:probe:numi')).runde === null), 'Freies Üben startet keine Runde');
  await page.waitForTimeout(1300);
  for (let i = 0; i < 3; i++) { await antworten(page, true); await page.waitForTimeout(1500); }
  const nachher = await page.evaluate(() => { const z = JSON.parse(localStorage.getItem('lernspiele:probe:numi')); return JSON.stringify({ stages: z.stages, history: z.history, last: z.last, best: z.best }); });
  chk(nachher === vorher, 'Freies Üben ist nur Übung: Lernstand, Verlauf, Bestwert und „letztes Mal“ unverändert');
  await page.click('#b-fertig'); await page.waitForTimeout(400);
  chk(await page.locator('#nur-uebung').isVisible() && await page.locator('.zh-compare').count() === 0 && (await page.textContent('.zh-bignum')).startsWith('4'), 'Bericht nach freiem Üben: 4 geschafft, Satz zur Lernzeit, kein Vergleich');
  await page.screenshot({ path: path.join(ROOT, 'screenshots', 'numi-nur-uebung.png') });
  await page.evaluate(() => localStorage.removeItem('lernspiele:probe:lernzeit'));

  // 6. Manipulierter Speicher wird abgefangen
  await page.evaluate(() => localStorage.setItem('lernspiele:probe:numi', JSON.stringify({ version: 1, stars: -5, ton: 'ja',
    stages: { p10: { att: 'x', ok: 99, recent: [true, '<b>', 3], mastered: 1 }, boese: { att: 1 }, ['__proto__']: { att: 1 } },
    history: [{ ts: 1, stageId: '<img src=x>', done: 1 }, { ts: Date.now(), stageId: 'm10', done: 3, correct: 9, durationSec: -1 }], runde: { ende: 'bald' } })));
  await page.reload(); await page.waitForTimeout(500);
  chk(await sterne(page) === 0, 'Kaputte Sterne → 0');
  await page.click('#b-info'); await page.waitForTimeout(300);
  chk(await page.locator('.zh-histrow').count() === 1 && /3\/3 richtig/.test(await page.textContent('.zh-histrow')), 'Verlauf bereinigt (unbekannte Stufe weg, richtig ≤ geschafft)');
  chk(/Lernstand/.test(await page.textContent('.zh-main')) && await page.locator('#b-info[aria-expanded="true"]').count() === 1, '„?“ öffnet Numis Seite für Erwachsene');
  await page.evaluate(() => localStorage.setItem('lernspiele:probe:numi', '{kaputt'));
  await page.reload(); await page.waitForTimeout(500);
  chk(await page.locator('#b-los').isVisible() && await sterne(page) === 0, 'Kaputtes JSON → Standardwerte');

  // 7. Kachel auf der Startseite nur im Probe-Modus
  const kachel = page.locator('.kachel[href="numi/"]');
  await page.goto(BASE); await page.waitForTimeout(300);
  chk(await kachel.isVisible(), 'Probe-Modus: Kachel „Numi“ sichtbar');
  await kachel.click(); await page.waitForURL(/numi/); await page.waitForTimeout(300);
  chk(await page.locator('#b-los').isVisible(), 'Kachel öffnet Numi');
  const echt = await neueSeite();
  await echt.goto(BASE); await echt.waitForTimeout(300);
  chk(await echt.locator('.kachel[href="numi/"]').isHidden(), 'Ohne Probe-Modus: keine Numi-Kachel');
  await echt.context().close();

  // 8. Hoch- und Querformat, Knöpfe mindestens 48 px, alles im Bild, Nachtmodus
  const groessen = [[820, 1180], [1180, 820], [800, 1280], [1280, 800]];
  for (const [w, hh] of groessen) {
    const p = await neueSeite({ width: w, height: hh });
    await p.goto(BASE + 'numi/?probe'); await probeLeeren(p); await p.reload(); await p.waitForTimeout(500);
    await p.click('#b-los'); await p.waitForTimeout(300);
    const m = await p.evaluate(() => {
      const knoepfe = [...document.querySelectorAll('button, a.info-btn')].filter(k => k.offsetParent);
      const klein = knoepfe.filter(k => { const r = k.getBoundingClientRect(); return r.height < 47.5 || r.width < 47.5; }).map(k => k.id || k.className || k.textContent);
      const opts = [...document.querySelectorAll('.zh-opt')].map(o => o.getBoundingClientRect());
      return { klein, quer: document.documentElement.scrollWidth > innerWidth + 1, imBild: opts.length === 4 && opts.every(r => r.bottom <= innerHeight && r.right <= innerWidth) };
    });
    chk(!m.klein.length && !m.quer && m.imBild, `${w}×${hh}: Knöpfe ≥ 48 px, kein Querscrollen, alle Antworten im Bild ${m.klein.join(', ')}`);
    await p.screenshot({ path: path.join(ROOT, 'screenshots', `numi-${w}x${hh}.png`) });
    if (w === 820) {
      const hell = await p.evaluate(() => getComputedStyle(document.querySelector('.zh-card')).backgroundColor);
      const himmel = () => p.evaluate(() => getComputedStyle(document.querySelector('.app')).backgroundImage);
      const himmelHell = await himmel();
      chk(himmelHell.includes('linear-gradient') && himmelHell.includes('255, 233, 199'), 'Numis Himmel (Farbverlauf Pfirsich → Rosa → Himmelblau)');
      await p.click('[data-thema-knopf]'); await p.waitForTimeout(300);
      const d = await p.evaluate(() => ({ thema: document.documentElement.dataset.theme, karte: getComputedStyle(document.querySelector('.zh-card')).backgroundColor, svg: !!document.querySelector('[data-thema-knopf] svg') }));
      chk(d.thema === 'dark' && d.karte !== hell && d.svg, `Nachtmodus: dunkle Karten (${hell} → ${d.karte})`);
      const himmelNacht = await himmel();
      chk(himmelNacht.includes('linear-gradient') && himmelNacht !== himmelHell, 'Nachtmodus: Abendhimmel statt hellem Verlauf');
      await antworten(p, true); await p.waitForTimeout(200);
      await p.screenshot({ path: path.join(ROOT, 'screenshots', 'numi-nacht.png') });
      await p.reload(); await p.waitForTimeout(300);
      chk(await p.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'Nachtmodus bleibt nach Neuladen');
      await p.click('[data-thema-knopf]');
    }
    await p.context().close();
  }

  // 9. Schreiben (Teil 2): Einstellung im „?“, Schreibfeld statt Knöpfe, Gekritzel startet nichts, erkannte Zahl wie ein Tipp
  for (const [w, hh] of [[820, 1180], [1180, 820], [800, 1280], [1280, 800]]) {
    const p = await neueSeite({ width: w, height: hh });
    const tag = `Schreiben ${w}×${hh}: `;
    await p.goto(BASE + 'numi/?probe'); await probeLeeren(p); await p.reload(); await p.waitForTimeout(500);
    await p.click('#b-info');
    chk(await p.locator('[data-eingabe=tippen][aria-pressed=true]').count() === 1, tag + 'Standard ist „Tippen“');
    await p.click('[data-eingabe=schreiben]');
    chk(await p.evaluate(() => JSON.parse(localStorage.getItem('lernspiele:probe:numi')).eingabe) === 'schreiben', tag + 'Einstellung gespeichert');
    await p.click('#b-info'); await p.click('#b-los'); await p.waitForTimeout(1800);
    chk(await p.locator('.zh-opt').count() === 0 && await p.locator('#schreiben canvas').isVisible(), tag + 'Schreibfeld statt Zahlenknöpfen');
    const box = await p.locator('#schreiben canvas').boundingBox();
    const karte = await p.locator('.zh-problem').boundingBox();
    chk(Math.abs(box.width - karte.width) <= 8 && box.width >= 500 && box.height >= 120, tag + `Feld so breit wie die Aufgaben-Karte (${Math.round(box.width)}×${Math.round(box.height)})`);
    chk(!(await p.evaluate(() => document.documentElement.scrollHeight > innerHeight)), tag + 'Kein Scrollen vor dem Schreiben');
    chk(box.width >= 280 && box.height >= 120 && box.x >= 0 && box.x + box.width <= w && box.y + box.height <= hh, tag + 'Feld groß genug und im Bild');
    await p.mouse.move(box.x + box.width * .25, box.y + box.height * .3); await p.mouse.down();
    for (let i = 0; i < 24; i++) await p.mouse.move(box.x + box.width * (i % 2 ? .75 : .25), box.y + box.height * (.3 + .4 * i / 24), { steps: 3 });
    await p.mouse.up(); await p.waitForTimeout(2200);
    chk(await p.textContent('#uhrzeit') === '1:00', tag + 'Gekritzel startet keine Runde');
    await p.evaluate(() => document.querySelector('#schreiben .tag .clr')?.click());
    const t = await p.evaluate(() => [...document.querySelectorAll('#aufgabe span')].map(s => s.textContent));
    const loes = t[1] === '+' ? +t[0] + +t[2] : +t[0] - +t[2];
    const falsch = loes === 7 ? 4 : 7;
    await schreibe(p, '#schreiben canvas', falsch); await p.waitForTimeout(1400);
    chk(await p.evaluate(() => !!JSON.parse(localStorage.getItem('lernspiele:probe:numi')).runde), tag + 'Erste erkannte Zahl (falsch) startet die Runde');
    await p.waitForTimeout(900);
    chk(await p.locator('#schreiben .tag').isHidden() && await p.locator('.zh-blank').textContent() === '?', tag + 'Falsche Antwort: Feld geleert, Aufgabe offen');
    chk(await sterne(p) === 0, tag + 'Falsche Antwort gibt keinen Stern');
    chk(!(await p.evaluate(() => document.documentElement.scrollHeight > innerHeight)), tag + 'Kein Scrollen, auch mit aufgeklapptem Zwanzigerfeld');
    chk(await p.locator('.zh-frame').isVisible(), tag + 'Nach der falschen Antwort zeigt „Zeig mir’s“ das Zwanzigerfeld wie beim Tippen');
    await schreibe(p, '#schreiben canvas', loes); await p.waitForTimeout(1200);
    chk((await p.textContent('.zh-blank')).trim() === String(loes) && await sterne(p) === 1, tag + `Richtige Zahl ${loes} wie ein Tipp: gelöst, 1 Stern`);
    await p.waitForTimeout(1600);
    chk(await p.textContent('.zh-doneN') === 'Aufgabe 2' && await p.locator('#schreiben .tag').isHidden(), tag + 'Nächste Aufgabe mit leerem Feld');
    const spei = await p.evaluate(() => Object.keys(localStorage).map(k => k + '=' + localStorage.getItem(k)).join('\n'));
    chk(!/strokes|"x":|canvas/.test(spei), tag + 'Keine Handschrift im Speicher');
    await p.reload(); await p.waitForTimeout(500);
    chk(await p.evaluate(() => JSON.parse(localStorage.getItem('lernspiele:probe:numi')).eingabe) === 'schreiben', tag + 'Einstellung bleibt nach Neuladen');
    await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('lernspiele:probe:numi')); o.eingabe = '<img>'; localStorage.setItem('lernspiele:probe:numi', JSON.stringify(o)); });
    await p.reload(); await p.waitForTimeout(500); await p.click('#b-los'); await p.waitForTimeout(500);
    chk(await p.locator('.zh-opt').count() === 4, tag + 'Ungültiger Wert im Speicher: Tippen');
    await p.context().close();
  }

  // 10. Kugeln über Numis Himmel (Variante B): drei weiße, halb durchsichtige Kugeln, nachts blasser
  { const p = await neueSeite({ width: 820, height: 1180 });
    await p.goto(BASE + 'numi/?probe'); await probeLeeren(p); await p.reload(); await p.waitForTimeout(500);
    const kugel = () => p.evaluate(() => {
      const bg = getComputedStyle(document.querySelector('.app')).backgroundImage;
      const t = getComputedStyle(document.documentElement).getPropertyValue('--n-kugel').trim();
      const m = t.match(/rgba\(\s*255,\s*255,\s*255,\s*([\d.]+)\)/);
      return { n: (bg.match(/radial-gradient/g) || []).length, himmel: /linear-gradient/.test(bg), alpha: m ? +m[1] : -1 };
    });
    const hell = await kugel();
    chk(hell.n === 3 && hell.himmel, 'Kugeln hell: drei radial-gradient über dem Himmel');
    chk(hell.alpha >= .30 && hell.alpha <= .45, `Kugeln hell: Weiß mit ${hell.alpha} Deckkraft (30–45 %)`);
    await p.screenshot({ path: path.join(ROOT, 'screenshots', 'numi-kugeln-hell.png') });
    await p.click('[data-thema-knopf]'); await p.waitForTimeout(300);
    const nacht = await kugel();
    chk(nacht.n === 3 && nacht.alpha >= .05 && nacht.alpha <= .08, `Kugeln Nacht: Weiß mit ${nacht.alpha} Deckkraft (5–8 %)`);
    await p.screenshot({ path: path.join(ROOT, 'screenshots', 'numi-kugeln-nacht.png') });
    await p.context().close(); }

  // 11. Freunde-Knopf in der Kopfzeile
  { const p = await neueSeite({ width: 820, height: 1180 });
    await p.goto(BASE + 'numi/?probe'); await probeLeeren(p); await p.reload(); await p.waitForTimeout(500);
    const kn = p.locator('#b-freunde'); const kb = await kn.boundingBox();
    chk(await kn.getAttribute('aria-label') === 'Numis Freunde' && kb.width >= 48 && kb.height >= 48 && await kn.locator('svg').count() === 1 && await kn.evaluate(e => e.classList.contains('info-btn')), `Freunde-Knopf: info-btn, ${Math.round(kb.width)}×${Math.round(kb.height)} px, Bild, aria-label`);
    await kn.click(); await p.waitForTimeout(200);
    chk(await p.locator('.zh-cardc').count() === 12 && await p.locator('text=Deine Freunde').isVisible(), 'Freunde-Knopf öffnet die Freunde-Ansicht');
    await kn.click(); await p.waitForTimeout(200);
    chk(await p.locator('#b-los').isVisible(), 'Nochmal drücken: zurück zum Startbild');
    chk(await p.locator('.zh-collectbtn').textContent().then(t => /Meine Freunde \(0\/12\)/.test(t)), 'Knopf „Meine Freunde (x/12)“ bleibt auf dem Startbild');
    await p.click('#b-los'); await p.waitForTimeout(500); await antworten(p, true); await p.waitForTimeout(1600);
    await kn.click(); await p.waitForTimeout(500);
    chk(await p.locator('.zh-cardc').count() === 12 && await p.locator('#aufgabe').count() === 0, 'Im Spiel: beendet die Übung und öffnet die Freunde');
    await p.click('.zh-back'); await p.waitForTimeout(200);
    chk(await p.locator('#b-los').isVisible(), 'Aus den Freunden zurück zum Startbild');
    await p.context().close(); }

  chk(!probleme.length, 'Keine Fehler/CSP-Verstöße ' + probleme.join(' | '));
  chk(!fremd.length, 'Keine Anfragen an fremde Server ' + fremd.join(' '));
  await b.close();
  console.log(fehler ? `${fehler} FEHLER` : 'ALLES OK');
  process.exit(fehler ? 1 : 0);
})();
