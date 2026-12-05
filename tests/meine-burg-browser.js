// Prüft die Belohnung der Burgen („Meine Burg“): Runde und Uhr, automatisch weiter, Bauwerk nur ab 2 richtigen Burgen,
// Aussuchen im Fenster und auf der Seite „Meine Burg“, fertige Burg, Album, Lernzeit um, Speicher bereinigen, Layout.
// Aufruf: python3 -m http.server 8123 (im Projektordner), dann: node tests/meine-burg-browser.js
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8123/';
const SHOTS = process.env.SHOTS || '/tmp';

const heute = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const B = (art, farbe = '#2E9BFF') => ({ art, farbe });
const stand = extra => ({ version: 1, stufe: 0, eingabe: 'tippen', licht: 'ruhig', seite: 'rechts', stat: {}, bauwerkeProBurg: 7, meineBurg: [], burgenFertig: [], offen: 0, angebot: [], ...extra });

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
    await p.addInitScript(() => document.addEventListener('securitypolicyviolation', e => console.error('CSP: ' + e.violatedDirective + ' ' + e.blockedURI)));
    // Speicher von außen setzen: erst auf die Startseite, sonst speichert eine laufende Runde beim Verlassen den alten Stand
    const setzen = async (burgen, seite = 'burgen/', lernzeit = null) => {
      await p.goto(BASE + '?probe');
      await p.evaluate(([s, l]) => { localStorage.setItem('lernspiele:probe:burgen', JSON.stringify(s)); if (l) localStorage.setItem('lernspiele:probe:lernzeit', JSON.stringify(l)); else localStorage.removeItem('lernspiele:probe:lernzeit'); }, [burgen, lernzeit]);
      await p.goto(BASE + seite); await p.waitForTimeout(500);
    };
    const antwort = () => p.evaluate(() => {
      const f = document.querySelector('#frage'), teile = [...document.querySelectorAll('#tisch .burg-svg > .teil')];
      return f.dataset.art === 'turm' ? teile.filter(t => t.dataset.bereich === '0').length : f.dataset.art === 'farbe' ? teile.filter(t => t.dataset.farbe === f.dataset.farbe).length : teile.length;
    });
    const gespeichert = () => p.evaluate(() => JSON.parse(localStorage.getItem('lernspiele:probe:burgen')));

    // Kachel „Meine Burg“ nur im Probe-Modus (wie die Burgen)
    await p.goto(BASE); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
    chk(!(await p.isVisible('.kachel[href="meine-burg/"]')), `${name}: ohne Probe-Modus keine Kachel „Meine Burg“`);
    await p.goto(BASE + '?probe'); await p.waitForTimeout(300);
    chk(await p.isVisible('.kachel[href="meine-burg/"]'), `${name}: im Probe-Modus ist die Kachel „Meine Burg“ da`);

    // Burgen: Uhr, leere Burg unten, Knopf zur Seite „Meine Burg“
    await p.click('.kachel[href="burgen/"]'); await p.waitForURL(/burgen/); await p.waitForTimeout(500);
    const start = await p.evaluate(() => ({ uhr: document.querySelector('#uhrzeit').textContent, text: document.querySelector('#burg-platz').textContent,
      zahl: document.querySelector('#kistezahl').textContent, link: document.querySelector('#kiste').getAttribute('href'), dlg: !!document.querySelector('dialog') }));
    chk(start.uhr === '1:00' && /Hier wächst deine Burg/.test(start.text) && start.zahl === '0' && start.link === '../meine-burg/?probe' && !start.dlg, `${name}: Uhr, leere Burg, Knopf zu „Meine Burg“ ${JSON.stringify(start)}`);
    const lay = await p.evaluate(() => {
      const knoepfe = [...document.querySelectorAll('button, a.info-btn, a.kiste')].filter(k => k.offsetParent);
      return { kl: knoepfe.filter(k => k.getBoundingClientRect().height < 44).map(k => k.id || k.className), raus: knoepfe.some(k => k.getBoundingClientRect().bottom > innerHeight + 1 || k.getBoundingClientRect().right > innerWidth + 1),
        scroll: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1 };
    });
    chk(!lay.kl.length && !lay.raus && !lay.scroll, `${name}: mit Uhr und Burg passt alles, Knöpfe ≥ 44 px ${JSON.stringify(lay)}`);

    // Erste Antwort startet die Runde; richtig zählt für die Runde; nach etwa 3 s kommt von selbst die nächste Burg
    const vorher = await p.evaluate(() => document.querySelector('#tisch .burg-svg').outerHTML.length + '-' + document.querySelector('#optionen').textContent);
    await p.click(`.opt[data-wert="${await antwort()}"]`); await p.waitForTimeout(300);
    let z = await gespeichert();
    chk(z.runde && z.runde.geloest === 1 && /Stimmt/.test(await p.textContent('#hinweis')), `${name}: erste Antwort startet die Runde, richtig zählt (${JSON.stringify(z.runde)})`);
    await p.waitForTimeout(3000);
    const nachher = await p.evaluate(() => document.querySelector('#tisch .burg-svg').outerHTML.length + '-' + document.querySelector('#optionen').textContent);
    chk(nachher !== vorher && !/Stimmt/.test(await p.textContent('#hinweis')), `${name}: automatisch weiter zur nächsten Burg`);
    await p.screenshot({ path: `${SHOTS}/meine-burg-spiel-${name}.png` });

    // Runde vorbei mit nur 1 richtigen Burg: kein Bauwerk, freundlicher Hinweis
    await setzen(stand({ runde: { ende: Date.now() - 1000, tag: heute(), pause: null, zeitUm: false, geloest: 1 } }));
    z = await gespeichert();
    chk(!(await p.$('dialog.mb-dialog')) && /2 richtige Burgen/.test(await p.textContent('#hinweis')) && z.runde === null && z.offen === 0, `${name}: mit 1 richtigen Burg kein Bauwerk`);

    // Runde vorbei mit 2 richtigen: Fenster mit drei Bauwerken (Turm, Mauer, Mitte)
    await setzen(stand({ runde: { ende: Date.now() - 1000, tag: heute(), pause: null, zeitUm: false, geloest: 2 } }));
    const dlg = await p.evaluate(() => {
      const d = document.querySelector('dialog.mb-dialog');
      return d && { offen: d.open, titel: d.querySelector('h2').textContent, knoepfe: [...d.querySelectorAll('.mb-wahl-knopf')].map(k => ({ art: k.dataset.art, h: k.getBoundingClientRect().height, label: k.getAttribute('aria-label'), teile: k.querySelectorAll('.teil').length })) };
    });
    chk(dlg?.offen && /Runde geschafft/.test(dlg.titel) && dlg.knoepfe.length === 3 && dlg.knoepfe.every(k => k.h >= 48 && k.teile > 0 && k.label), `${name}: Fenster nach der Runde mit drei Bauwerken ${JSON.stringify(dlg?.knoepfe.map(k => k.art))}`);
    z = await gespeichert();
    chk(z.offen === 1 && z.angebot.length === 3 && JSON.stringify(z.angebot.map(a => a.art)) === JSON.stringify(dlg.knoepfe.map(k => k.art)), `${name}: Angebot ist gespeichert`);
    await p.screenshot({ path: `${SHOTS}/meine-burg-wahl-${name}.png` });
    await p.click('.mb-wahl-knopf >> nth=0'); await p.waitForTimeout(400);
    const erg = await p.evaluate(() => ({ titel: document.querySelector('dialog.mb-dialog h2')?.textContent, text: document.querySelector('dialog.mb-dialog')?.textContent, neu: document.querySelectorAll('dialog .mb-neu').length }));
    chk(/Deine Burg wächst/.test(erg.titel) && /Noch 6 Bauwerke/.test(erg.text) && /Neu in deinem Album/.test(erg.text) && erg.neu > 0, `${name}: ausgesucht: Burg wächst, neu im Album ${JSON.stringify(erg.titel)}`);
    await p.screenshot({ path: `${SHOTS}/meine-burg-gewaehlt-${name}.png` });
    await p.click('dialog.mb-dialog .btn.primary'); await p.waitForTimeout(300);
    z = await gespeichert();
    chk(!(await p.$('dialog.mb-dialog')) && z.offen === 0 && z.meineBurg.length === 1 && z.meineBurg[0].art === dlg.knoepfe[0].art
      && await p.evaluate(() => document.querySelectorAll('#burg-platz .teil').length > 0 && /Noch 6 Bauwerke/.test(document.querySelector('#burg-platz').textContent)), `${name}: Weiter schließt, Burg unten hat das Bauwerk`);

    // Noch etwas offen beim Öffnen der Burgen: Fenster kommt gleich; letzte Lücke füllen → Burg fertig, Zahl oben 1
    await setzen(stand({ offen: 1, meineBurg: Array(6).fill(B('mauer')) }));
    chk(/aussuchen/.test(await p.textContent('dialog.mb-dialog h2')), `${name}: offenes Bauwerk: Fenster beim Öffnen`);
    await p.click('.mb-wahl-knopf >> nth=2'); await p.waitForTimeout(300);
    chk(/Deine Burg ist fertig/.test(await p.textContent('dialog.mb-dialog h2')), `${name}: siebtes Bauwerk: Burg fertig`);
    await p.click('dialog.mb-dialog .btn.primary'); await p.waitForTimeout(200);
    chk(await p.textContent('#kistezahl') === '1' && /Hier wächst/.test(await p.textContent('#burg-platz')), `${name}: fertige Burg zählt oben, neue Burg beginnt`);

    // Lernzeit für heute um: Burg blass, „Morgen baust du weiter!“, keine Runde
    await setzen(stand({ meineBurg: [B('tor')] }), 'burgen/', { version: 1, tag: heute(), ms: 60 * 60 * 1000 });
    await p.click(`.opt[data-wert="${await antwort()}"]`); await p.waitForTimeout(300);
    z = await gespeichert();
    chk(await p.evaluate(() => document.querySelector('#burg-platz').classList.contains('heute-fertig') && /Morgen baust du weiter/.test(document.querySelector('#burg-platz').textContent)) && !z.runde,
      `${name}: Lernzeit um: freies Üben ohne Runde, Burg blass`);

    // Seite „Meine Burg“: zwei offen, angefangene Burg mit 6 von 7, eine fertige Burg
    await setzen(stand({ offen: 2, meineBurg: [B('spitzturm'), B('mauer', '#22C973'), B('tor', '#FFC400'), B('mauer', '#22C973'), B('rundturm'), B('bogenmauer')], burgenFertig: [Array(7).fill(B('palast', '#FF6B1A'))] }), 'meine-burg/');
    let s = await p.evaluate(() => ({ wahl: !document.querySelector('#wahl').hidden, knoepfe: document.querySelectorAll('#wahl .mb-wahl-knopf').length, sub: document.querySelector('#anzahl').textContent,
      jetzt: document.querySelector('#jetzt-text').textContent, teile: document.querySelectorAll('#jetzt .teil').length, fertig: document.querySelectorAll('#fertig .karte').length,
      album: document.querySelectorAll('#album .karte').length, fehlt: document.querySelectorAll('#album .karte.fehlt').length, zahl: document.querySelector('#album-zahl').textContent,
      zurueck: document.querySelector('#b-spiel').getAttribute('href'), scroll: document.documentElement.scrollWidth > innerWidth + 1 }));
    chk(s.wahl && s.knoepfe === 3 && s.sub === '1 Burg fertig' && /Noch 1 Bauwerk,/.test(s.jetzt) && s.teile > 10 && s.fertig === 1 && s.album === 12 && s.fehlt === 6 && /6 von 12/.test(s.zahl) && s.zurueck === '../burgen/?probe' && !s.scroll,
      `${name}: Seite „Meine Burg“: Aussuchen, angefangene Burg, fertige Burg, Album ${JSON.stringify(s)}`);
    await p.screenshot({ path: `${SHOTS}/meine-burg-seite-${name}.png`, fullPage: true });
    await p.click('#wahl .mb-wahl-knopf >> nth=1'); await p.waitForTimeout(300);
    s = await p.evaluate(() => ({ text: document.querySelector('#wahl').textContent, knoepfe: document.querySelectorAll('#wahl .mb-wahl-knopf').length, sub: document.querySelector('#anzahl').textContent, fertig: document.querySelectorAll('#fertig .karte').length }));
    chk(/Deine Burg ist fertig/.test(s.text) && /noch ein Bauwerk/.test(s.text) && s.knoepfe === 3 && s.sub === '2 Burgen fertig' && s.fertig === 2, `${name}: auf der Seite ausgesucht: Burg fertig, noch eins offen`);
    await p.click('#wahl .mb-wahl-knopf >> nth=0'); await p.waitForTimeout(300);
    s = await p.evaluate(() => ({ text: document.querySelector('#wahl').textContent, knoepfe: document.querySelectorAll('#wahl .mb-wahl-knopf').length, jetzt: document.querySelectorAll('#jetzt .teil').length }));
    z = await gespeichert();
    chk(/Deine Burg wächst/.test(s.text) && !s.knoepfe && s.jetzt > 0 && z.offen === 0 && z.meineBurg.length === 1 && z.burgenFertig.length === 2, `${name}: zweites ausgesucht: neue Burg hat ein Bauwerk, nichts mehr offen`);
    await p.reload(); await p.waitForTimeout(400);
    chk(await p.isHidden('#wahl'), `${name}: nach dem Neuladen nichts mehr zum Aussuchen`);

    // Manipulierter Speicher wird bereinigt
    await setzen(stand({ offen: '<b>', meineBurg: [{ art: '<img src=x onerror=alert(1)>', farbe: '#2E9BFF' }, B('tor', 'url(javascript:1)'), B('tor')], burgenFertig: [[B('mauer')], 'x'], bauwerkeProBurg: 3 }), 'meine-burg/');
    s = await p.evaluate(() => ({ img: !!document.querySelector('main img'), jetzt: document.querySelectorAll('#jetzt .teil').length, fertig: document.querySelectorAll('#fertig .karte').length, wahl: document.querySelector('#wahl').hidden, text: document.querySelector('#jetzt-text').textContent }));
    chk(!s.img && s.jetzt === 3 && !s.fertig && s.wahl && /Noch 6 Bauwerke/.test(s.text), `${name}: manipulierter Speicher wird bereinigt ${JSON.stringify(s)}`);

    chk(!probleme.length, `${name}: keine Fehler/CSP-Verstöße ${probleme.join(' | ')}`);
    chk(!fremd.length, `${name}: keine Anfragen an fremde Server ${fremd.join(' ')}`);
    await ctx.close();
  }
  await b.close();
  console.log(fehler ? `${fehler} FEHLER` : 'ALLES OK');
  process.exit(fehler ? 1 : 0);
})();
