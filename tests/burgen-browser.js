// Prüft die Burgen: Kachel für alle sichtbar, vier Stufen, breite Burgen, andere Fragen, „Licht aus“, „Zeig mir's“,
// Statistik je Stufe, Speicher, Layout. Aufruf: python3 -m http.server 8123 (im Projektordner), dann: node tests/burgen-browser.js
const { chromium } = require('playwright');
const { schreibe } = require('./hilfen.js');
const BASE = process.env.BASE || 'http://localhost:8123/';
const SHOTS = process.env.SHOTS || '/tmp';

(async () => {
  const b = await chromium.launch();
  let fehler = 0; const chk = (c, m) => { console.log((c ? 'ok     ' : 'FEHLER ') + m); if (!c) fehler++; };

  for (const [name, viewport] of [['hoch', { width: 820, height: 1180 }], ['quer', { width: 1280, height: 800 }], ['handy', { width: 390, height: 844 }]]) {
    const ctx = await b.newContext({ viewport });
    const p = await ctx.newPage();
    const probleme = [], fremd = [];
    p.on('console', m => { if (m.type() === 'error') probleme.push(m.text()); });
    p.on('pageerror', e => probleme.push(e.message));
    p.on('request', r => { if (!r.url().startsWith(BASE)) fremd.push(r.url()); });

    // Kachel für alle sichtbar (seit 06.12.), auch im Probe-Modus
    await p.goto(BASE); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
    chk(await p.isVisible('.kachel[href="burgen/"]'), `${name}: ohne Probe-Modus ist die Burgen-Kachel da`);
    await p.goto(BASE + '?probe'); await p.waitForTimeout(300);
    chk(await p.isVisible('.kachel[href="burgen/"]'), `${name}: im Probe-Modus ist die Burgen-Kachel da`);
    await p.click('.kachel[href="burgen/"]'); await p.waitForURL(/burgen/); await p.waitForTimeout(500);
    // Beim ersten Besuch fragt „Meine Burg“, welche Burg das Kind bauen möchte (geprüft in tests/meine-burg-browser.js)
    const ersteBurg = async () => { if (await p.$('dialog.mb-dialog[open]')) { await p.click('dialog .mb-wahl-knopf >> nth=0'); await p.click('dialog button.btn.primary'); await p.waitForTimeout(150); } };
    await ersteBurg();

    // Was gerade gefragt ist und die richtige Antwort (aus dem Bild gezählt)
    const lage = () => p.evaluate(() => {
      const f = document.querySelector('#frage'), teile = [...document.querySelectorAll('#tisch .burg-svg > .teil')];
      const spalten = [...new Set(teile.map(t => +t.dataset.bereich))].sort((a, b) => a - b).map(b => teile.filter(t => +t.dataset.bereich === b).length);
      const art = f.dataset.art;
      const antwort = art === 'turm' ? spalten[0] : art === 'farbe' ? teile.filter(t => t.dataset.farbe === f.dataset.farbe).length : teile.length;
      return { art, antwort, n: teile.length, spalten, l: spalten[0], r: spalten.at(-1), dunkel: !!document.querySelector('.burg-svg .licht-aus'),
        fleck: !!f.querySelector('.farbfleck'), text: f.textContent };
    });
    const stat = () => p.evaluate(() => ['s-geloest', 's-gleich', 's-hilfe', 's-fehler'].map(id => +document.getElementById(id).textContent));
    const stufe = async i => { await p.click(`#stufen [data-stufe="${i}"]`); await p.waitForTimeout(250); await ersteBurg(); };   // erster Besuch: Form aussuchen
    // Speicher von außen setzen: erst weg von den Burgen, sonst speichert die laufende Runde beim Verlassen den alten Stand
    const speicherSetzen = async obj => { await p.goto(BASE); await p.evaluate(o => localStorage.setItem('lernspiele:probe:burgen', JSON.stringify(o)), obj); await p.goto(BASE + 'burgen/'); await p.waitForTimeout(400); await ersteBurg(); };

    // Stufe 1 Klein (Standard)
    let L = await lage();
    chk(await p.getAttribute('#stufen [data-stufe="0"]', 'aria-pressed') === 'true' && L.n >= 6 && L.n <= 10 && L.spalten.length === 3 && L.l === L.r, `${name}: Klein ist Standard, 6–10 Teile, Turm · Mitte · Turm, Türme gleich (${L.spalten.join('+')})`);
    const info = await p.evaluate(() => ({
      schein: document.querySelectorAll('.lichtschein .teil').length, scheinDa: document.querySelectorAll('.lichtschein > g').length,
      platte: !!document.querySelector('#tisch .platte + .burg-svg'),
    }));
    chk(!info.schein && info.scheinDa === L.n && info.platte, `${name}: Lichtschein pro Teil zählt nicht als Teil, Burg auf der Milchglas-Platte`);
    const opts = await p.$$eval('.opt', o => o.map(x => +x.textContent));
    chk(opts.length === 4 && opts.filter(o => o === L.antwort).length === 1, `${name}: vier Antworten, eine richtig ${opts}`);
    const lay = await p.evaluate(() => {
      const r = s => document.querySelector(s).getBoundingClientRect();
      const knoepfe = [...document.querySelectorAll('button, a.info-btn')].filter(k => k.offsetParent);
      return { tisch: Math.round(Math.min(r('#tisch').width, r('#tisch').height)), kl: knoepfe.some(k => k.getBoundingClientRect().height < 44),
        raus: knoepfe.some(k => k.getBoundingClientRect().bottom > innerHeight + 1 || k.getBoundingClientRect().right > innerWidth + 1),
        scroll: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1 };
    });
    chk(lay.tisch >= (name === 'handy' ? 300 : 380) && !lay.kl && !lay.raus && !lay.scroll, `${name}: Tisch groß, alles sichtbar, Knöpfe ≥ 44 px ${JSON.stringify(lay)}`);

    // Falsch, dann „Zeig mir's“, dann richtig
    await p.click(`.opt:not([data-wert="${L.antwort}"])`); await p.waitForTimeout(200);
    chk((await stat())[3] === 1 && !new RegExp('=\\s*' + L.antwort + '\\b').test(await p.textContent('#hinweis')), `${name}: falsch zählt einen Fehlversuch, verrät nichts`);
    await p.click('#b-hilfe'); await p.waitForTimeout(250 + L.n * 560 + 1500);
    const hilfe = await p.evaluate(() => ({ zahlen: document.querySelectorAll('.zaehl').length, ringe: document.querySelectorAll('.zaehl-ring').length,
      frei: !document.querySelector('#b-hilfe').disabled, text: document.querySelector('#hinweis').textContent }));
    if (L.art === 'alle') chk(hilfe.zahlen === L.n && /\?/.test(hilfe.text) && hilfe.frei, `${name}: Zeig mir's zählt alle ${L.n} Teile, Ergebnis offen`);
    else chk(hilfe.ringe === L.antwort && hilfe.zahlen === 0 && hilfe.frei, `${name}: Zeig mir's (${L.art}) umkreist ${L.antwort} Teile ohne Zahlen`);
    await p.click(`.opt[data-wert="${L.antwort}"]`); await p.waitForTimeout(200);
    chk(await p.$eval('#tisch', t => t.classList.contains('jubel')) && /Stimmt/.test(await p.textContent('#hinweis')), `${name}: richtig, Tisch leuchtet auf`);
    chk(JSON.stringify(await stat()) === '[1,0,1,1]', `${name}: Statistik Klein: gelöst 1, mit Hilfe 1, Fehlversuch 1`);

    // Andere Fragen in Klein: ein Turm und eine Farbe kommen vor und lassen sich lösen
    const gesehen = new Set();
    for (let i = 0; i < 60 && gesehen.size < 3; i++) {
      await p.click('#b-neu'); await p.waitForTimeout(80);
      L = await lage();
      if (gesehen.has(L.art)) continue;
      gesehen.add(L.art);
      if (L.art === 'farbe') chk(L.fleck && /Wie viele \S+ Bausteine\?/.test(L.text), `${name}: Farbfrage mit Farbfleck („${L.text}“)`);
      if (L.art === 'turm') chk(/ein Turm/.test(L.text), `${name}: Frage nach einem Turm`);
      await p.click(`.opt[data-wert="${L.antwort}"]`); await p.waitForTimeout(150);
      chk(/Stimmt/.test(await p.textContent('#hinweis')), `${name}: Frage „${L.art}“ richtig beantwortet (${L.antwort})`);
      if (L.art === 'farbe') await p.screenshot({ path: `${SHOTS}/burgen-farbe-${name}.png` });
    }
    chk(gesehen.has('turm') && gesehen.has('farbe'), `${name}: in Klein kommen auch andere Fragen vor ${[...gesehen]}`);

    // Stufe 2 Groß
    await stufe(1); L = await lage();
    chk(L.n >= 10 && L.n <= 20 && [4, 5].includes(L.spalten.length) && JSON.stringify(L.spalten) === JSON.stringify([...L.spalten].reverse()) && !L.dunkel && JSON.stringify(await stat()) === '[0,0,0,0]', `${name}: Groß breit (4 oder 5 Spalten), 10–20 Teile, Spiegelbild, eigene Statistik (${L.spalten.join('+')})`);
    await p.screenshot({ path: `${SHOTS}/burgen-gross-${name}.png` });
    // Stufe 3 Ungleich
    await stufe(2); L = await lage();
    chk(L.n >= 8 && L.n <= 15 && L.spalten.length === 3 && L.l !== L.r && L.art === 'alle', `${name}: Ungleich 8–15 Teile, Türme verschieden (${L.spalten.join('+')})`);
    await p.click(`.opt[data-wert="${L.antwort}"]`); await p.waitForTimeout(150);
    chk(JSON.stringify(await stat()) === '[1,1,0,0]', `${name}: Ungleich gleich richtig gezählt`);
    // Stufe 4 Versteckt: erst die ganze Burg, dann rechts Licht aus; Zeig mir's zählt nur, was man sieht; richtig → Licht an
    await stufe(3); L = await lage();
    chk(!L.dunkel && [4, 5].includes(L.spalten.length) && L.art === 'versteckt' && /Schau/.test(L.text), `${name}: Versteckt: erst ist die ganze Burg zu sehen (${L.spalten.join('+')})`);
    await p.waitForTimeout(1500); L = await lage();
    chk(L.dunkel && /Licht aus/.test(L.text) && JSON.stringify(L.spalten) === JSON.stringify([...L.spalten].reverse()), `${name}: Versteckt: dann ist rechts das Licht aus`);
    const deckt = await p.evaluate(() => {
      const f = document.querySelector('.licht-aus .la-flaeche').getBBox(), teile = [...document.querySelectorAll('.burg-svg > .teil')];
      const n = new Set(teile.map(t => t.dataset.bereich)).size, ab = n - 2;
      const box = t => t.getBBox();
      const versteckt = teile.filter(t => +t.dataset.bereich >= ab), sichtbar = teile.filter(t => +t.dataset.bereich < ab);
      return { versteckt: versteckt.every(t => box(t).x >= f.x - 0.01), sichtbar: sichtbar.every(t => box(t).x + box(t).width <= f.x - 2),
        farbe: getComputedStyle(document.querySelector('.licht-aus .la-flaeche')).fill };
    });
    chk(deckt.versteckt && deckt.sichtbar, `${name}: das Dunkel deckt genau die rechte Hälfte (Mauer und Turm), links bleibt alles sichtbar`);
    await p.screenshot({ path: `${SHOTS}/burgen-versteckt-${name}.png` });
    const sichtbar = L.spalten.slice(0, -2).reduce((a, b) => a + b, 0);
    await p.click('#b-hilfe'); await p.waitForTimeout(250 + sichtbar * 400 + 6 * 420 + 1000);
    const h2 = await p.evaluate(() => ({ zahlen: document.querySelectorAll('.zaehl').length, text: document.querySelector('#hinweis').textContent }));
    chk(h2.zahlen === sichtbar && /Dunkeln/.test(h2.text) && (h2.text.match(/\?/g) || []).length >= 3, `${name}: Zeig mir's zählt nur die ${sichtbar} sichtbaren Teile, im Dunkeln steht ?`);
    await p.click(`.opt[data-wert="${L.antwort}"]`); await p.waitForTimeout(900);
    chk(!(await p.$('.burg-svg .licht-aus')) && /Stimmt/.test(await p.textContent('#hinweis')), `${name}: richtig: das Licht geht wieder an`);
    await p.screenshot({ path: `${SHOTS}/burgen-versteckt-geloest-${name}.png` });

    // Speicher: Stufe und Statistik je Stufe, nur im Probe-Speicher, bleibt nach Neuladen, wird bereinigt
    const sp = await p.evaluate(() => ({ probe: JSON.parse(localStorage.getItem('lernspiele:probe:burgen')), echt: localStorage.getItem('lernspiele:burgen') }));
    chk(sp.echt === null && sp.probe?.stufe === 3 && sp.probe.stat.klein.geloest >= 3 && sp.probe.stat.ungleich.geloest === 1 && sp.probe.stat.versteckt.geloest === 1, `${name}: Stufe und Statistik je Stufe im Probe-Speicher`);
    await p.reload(); await p.waitForTimeout(300);
    chk(await p.getAttribute('#stufen [data-stufe="3"]', 'aria-pressed') === 'true' && (await stat())[0] === 1, `${name}: Stufe und Statistik bleiben nach Neuladen`);
    await speicherSetzen({ version: 1, stufe: '<img src=x onerror=alert(1)>', stat: { klein: { geloest: '<b>x</b>', fehlversuche: -3 } } });
    chk(await p.getAttribute('#stufen [data-stufe="0"]', 'aria-pressed') === 'true' && JSON.stringify(await stat()) === '[0,0,0,0]' && !(await p.$('#statistik b, img')), `${name}: manipulierter Speicher wird bereinigt`);

    // Einstellungen wie am Leuchttisch: Infofeld, Leiste, Licht, Antwort schreiben
    await p.click('#b-info');
    chk(await p.isVisible('#grown') && await p.isVisible('.grown-zu'), `${name}: Infofeld geht auf, mit ×-Knopf`);
    await p.click('.grown-zu'); chk(await p.isHidden('#grown') && await p.getAttribute('#b-info', 'aria-expanded') === 'false', `${name}: × schließt das Infofeld`);
    await p.click('#b-info'); await p.mouse.click(4, viewport.height - 4); chk(await p.isHidden('#grown'), `${name}: Tippen daneben schließt das Infofeld`);
    await p.click('#b-info'); await p.click('#b-info'); chk(await p.isHidden('#grown'), `${name}: das „?“ schließt weiterhin`);
    await p.click('#b-info');
    await p.click('[data-seite=links]');
    chk(!(await p.evaluate(() => document.getElementById('app').classList.contains('leiste-rechts'))), `${name}: Leiste links`);
    if (name === 'quer') {
      const x = await p.evaluate(() => ({ tisch: document.getElementById('tisch').getBoundingClientRect().x, antwort: document.getElementById('optionen').getBoundingClientRect().x }));
      chk(x.antwort < x.tisch, `${name}: Querformat, Leiste links: Antworten links vom Tisch`);
    }
    await p.click('[data-seite=rechts]'); chk(await p.evaluate(() => document.getElementById('app').classList.contains('leiste-rechts')), `${name}: Leiste wieder rechts`);
    await p.click('[data-licht=bewegt]');
    chk(await p.evaluate(() => document.getElementById('tisch').classList.contains('bewegt') && getComputedStyle(document.querySelector('#tisch .lichtspiel')).display === 'block'), `${name}: bewegtes Licht an`);
    await p.click('#b-info'); await stufe(3); await p.waitForTimeout(1600);
    const dunkelLicht = await p.evaluate(() => {   // Auf der dunklen Seite liegt über dem Lichtspiel die deckende Fläche
      const f = document.querySelector('.licht-aus .la-flaeche'); if (!f) return null;
      const r = f.getBoundingClientRect(), t = document.getElementById('tisch').getBoundingClientRect(), el = document.elementFromPoint((Math.max(r.x, t.x) + t.right) / 2, t.y + t.height / 2);
      return { dunkel: !!el?.closest('.licht-aus'), deckend: getComputedStyle(f).opacity === '1' && f.getAttribute('fill').startsWith('url(') };
    });
    chk(dunkelLicht?.dunkel && dunkelLicht.deckend, `${name}: bewegtes Licht, aber auf der dunklen Seite liegt die deckende Fläche darüber`);
    await p.screenshot({ path: `${SHOTS}/burgen-bewegt-${name}.png` });
    await p.click('#b-info'); await p.click('[data-licht=ruhig]'); await p.click('.grown-zu');
    await stufe(0); await p.click('#b-info'); await p.click('[data-eingabe=schreiben]'); await p.click('.grown-zu'); await p.waitForTimeout(1500);
    chk(await p.isVisible('#schreiben') && await p.isHidden('#optionen'), `${name}: Antwort schreiben: Schreibfeld statt Zahlenknöpfe`);
    L = await lage();
    await schreibe(p, '#schreiben canvas', L.antwort); await p.waitForTimeout(2200);
    chk(/Stimmt|Tipp:/.test(await p.textContent('#hinweis')), `${name}: geschriebene Zahl ${L.antwort} wird erkannt und geprüft (richtig oder mit Tipp)`);
    const gespeichert = await p.evaluate(() => JSON.parse(localStorage.getItem('lernspiele:probe:burgen')));
    chk(gespeichert.eingabe === 'schreiben' && gespeichert.licht === 'ruhig' && gespeichert.seite === 'rechts', `${name}: Antwort, Licht und Leiste im Speicher`);
    await p.click('#b-neu'); await p.waitForTimeout(300);
    chk(await p.evaluate(() => !document.querySelector('#schreiben .field').classList.contains('ok')), `${name}: neue Burg: Feld ist frei`);
    await speicherSetzen({ version: 1, stufe: 0, eingabe: '<b>', licht: 5, seite: 'oben', stat: {} });
    chk(await p.isVisible('#optionen') && await p.getAttribute('#licht [data-licht=ruhig]', 'aria-pressed') === 'true' && await p.getAttribute('#seite [data-seite=rechts]', 'aria-pressed') === 'true', `${name}: ungültige Einstellungen werden bereinigt`);

    chk(!probleme.length, `${name}: keine Fehler/CSP-Verstöße ${probleme.join(' | ')}`);
    chk(!fremd.length, `${name}: keine Anfragen an fremde Server ${fremd.join(' ')}`);
    await ctx.close();
  }
  await b.close();
  console.log(fehler ? `${fehler} FEHLER` : 'ALLES OK');
  process.exit(fehler ? 1 : 0);
})();
