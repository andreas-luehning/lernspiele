// Prüft die Belohnung der Burgen („Meine Burg“): erste Burg aussuchen, Runde und Uhr, automatisch weiter, Bauteil für Bauteil,
// fertige Burg mit nächster Wahl, Schmuck nur ab 2 richtigen Burgen, Schatztruhe, Seite „Meine Burg“, Album, Lernzeit um,
// Speicher bereinigen, Layout.
// Aufruf: python3 -m http.server 8123 (im Projektordner), dann: node tests/meine-burg-browser.js
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8123/';
const SHOTS = process.env.SHOTS || '/tmp';

const heute = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
// Eine angefangene Burg (Baustelle); stand({ burg, fortschritt }) legt sie auf „Klein“
const BURG = (teile = 0, extra = {}) => ({ form: 'schloss', dach: 'rosa', teile, schmuck: {}, wahl: [], ...extra });
const stand = ({ burg = BURG(), fortschritt = 0, ...extra } = {}) => ({ version: 1, stufe: 0, eingabe: 'tippen', licht: 'ruhig', seite: 'rechts', stat: {}, schritteProTeil: 2,
  baustellen: { klein: { ...burg, fortschritt } }, burgenFertig: [], truhe: [], schmuckOffen: 0, schmuckAngebot: [], ...extra });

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

    // Kachel „Meine Burg“ für alle sichtbar (seit 06.12., wie die Burgen)
    await p.goto(BASE); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
    chk(await p.isVisible('.kachel[href="meine-burg/"]'), `${name}: ohne Probe-Modus ist die Kachel „Meine Burg“ da`);
    await p.goto(BASE + '?probe'); await p.waitForTimeout(300);
    chk(await p.isVisible('.kachel[href="meine-burg/"]'), `${name}: im Probe-Modus ist die Kachel „Meine Burg“ da`);

    // Erster Besuch der Burgen: Fenster „Welche Burg möchtest du bauen?“ mit drei Burgen
    await p.click('.kachel[href="burgen/"]'); await p.waitForURL(/burgen/); await p.waitForTimeout(500);
    let dlg = await p.evaluate(() => { const d = document.querySelector('dialog.mb-dialog');
      return d && { offen: d.open, titel: d.querySelector('h2').textContent, k: [...d.querySelectorAll('.mb-wahl-knopf')].map(k => ({ wert: k.dataset.wert, h: k.getBoundingClientRect().height, svg: !!k.querySelector('svg.mb-burg.fertig'), label: k.getAttribute('aria-label') })) }; });
    chk(dlg?.offen && /Welche Burg möchtest du bauen/.test(dlg.titel) && dlg.k.map(k => k.wert).join() === 'schloss,ritter,wasser' && dlg.k.every(k => k.h >= 48 && k.svg && k.label),
      `${name}: erster Besuch: drei Burgen zur Wahl ${JSON.stringify(dlg?.k.map(k => k.label))}`);
    await p.screenshot({ path: `${SHOTS}/meine-burg-erste-wahl-${name}.png` });
    await p.click('.mb-wahl-knopf >> nth=1'); await p.waitForTimeout(300);
    chk(/Los geht/.test(await p.textContent('dialog.mb-dialog h2')) && /eine Ritterburg/.test(await p.textContent('dialog.mb-dialog')), `${name}: Ritterburg ausgesucht`);
    await p.click('dialog.mb-dialog button.btn.primary'); await p.waitForTimeout(200);
    let z = await gespeichert();
    const start = await p.evaluate(() => ({ uhr: document.querySelector('#uhrzeit').textContent, text: document.querySelector('#burg-platz').textContent,
      zahl: document.querySelector('#kistezahl').textContent, link: document.querySelector('#kiste').getAttribute('href'), dlg: !!document.querySelector('dialog'),
      teile: document.querySelectorAll('#burg-platz .mb-teil').length, punkte: document.querySelectorAll('#burg-platz .mb-punkte i').length }));
    chk(start.uhr === '1:00' && /Noch 10 Bauteile/.test(start.text) && start.zahl === '0' && start.link === '../meine-burg/?probe' && !start.dlg && start.teile === 0 && start.punkte === 2
      && z.baustellen.klein.form === 'ritter' && !z.baustellen.klein.wahl.length, `${name}: Uhr, leere Burg, Punkte, Knopf zu „Meine Burg“ ${JSON.stringify(start)}`);
    const lay = await p.evaluate(() => {
      const knoepfe = [...document.querySelectorAll('button, a.info-btn, a.kiste')].filter(k => k.offsetParent);
      return { kl: knoepfe.filter(k => k.getBoundingClientRect().height < 44).map(k => k.id || k.className), raus: knoepfe.some(k => k.getBoundingClientRect().bottom > innerHeight + 1 || k.getBoundingClientRect().right > innerWidth + 1),
        scroll: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1 };
    });
    chk(!lay.kl.length && !lay.raus && !lay.scroll, `${name}: mit Uhr und Burg passt alles, Knöpfe ≥ 44 px ${JSON.stringify(lay)}`);

    // Erste Antwort startet die Runde; zwei richtige Burgen = ein Bauteil (fliegt herein); nach etwa 3 s kommt die nächste Burg
    const vorher = await p.evaluate(() => document.querySelector('#tisch .burg-svg').outerHTML.length + '-' + document.querySelector('#optionen').textContent);
    await p.click(`.opt[data-wert="${await antwort()}"]`); await p.waitForTimeout(300);
    z = await gespeichert();
    chk(z.runde && z.runde.geloest === 1 && z.baustellen.klein.fortschritt === 1 && z.baustellen.klein.teile === 0 && /Stimmt/.test(await p.textContent('#hinweis'))
      && await p.evaluate(() => document.querySelectorAll('#burg-platz .mb-punkte i.voll').length === 1), `${name}: erste Antwort startet die Runde, ein Punkt (${JSON.stringify(z.runde)})`);
    await p.waitForTimeout(3000);
    const nachher = await p.evaluate(() => document.querySelector('#tisch .burg-svg').outerHTML.length + '-' + document.querySelector('#optionen').textContent);
    chk(nachher !== vorher && !/Stimmt/.test(await p.textContent('#hinweis')), `${name}: automatisch weiter zur nächsten Burg`);
    await p.click(`.opt[data-wert="${await antwort()}"]`); await p.waitForTimeout(300);
    z = await gespeichert();
    const bau = await p.evaluate(() => ({ teile: document.querySelectorAll('#burg-platz .mb-teil').length, neu: document.querySelectorAll('#burg-platz .mb-neu').length, text: document.querySelector('#burg-platz').textContent }));
    chk(z.baustellen.klein.teile === 1 && z.baustellen.klein.fortschritt === 0 && bau.teile === 1 && bau.neu === 1 && /Noch 9 Bauteile/.test(bau.text), `${name}: zweite richtige Burg: erstes Bauteil ${JSON.stringify(bau)}`);
    await p.screenshot({ path: `${SHOTS}/meine-burg-spiel-${name}.png` });

    // Letztes Bauteil: Burg fertig → Fenster mit der fertigen Burg und der nächsten Wahl, Zahl oben 1
    await setzen(stand({ burg: BURG(9, { schmuck: { fahne: 'fahne-herz' } }), truhe: ['fahne-herz'], fortschritt: 1, runde: { ende: Date.now() + 120000, tag: heute(), pause: null, zeitUm: false, geloest: 3 } }));
    await p.click(`.opt[data-wert="${await antwort()}"]`); await p.waitForTimeout(400);
    dlg = await p.evaluate(() => { const d = document.querySelector('dialog.mb-dialog');
      return d && { titel: [...d.querySelectorAll('h2')].map(h => h.textContent), fertig: !!d.querySelector('.mb-bild svg.mb-burg.fertig .mb-fahne'), k: d.querySelectorAll('.mb-wahl-knopf').length }; });
    z = await gespeichert();
    chk(dlg && /Deine Burg ist fertig/.test(dlg.titel[0]) && /als Nächstes/.test(dlg.titel[1]) && dlg.fertig && dlg.k === 3 && z.burgenFertig.length === 1 && z.baustellen.klein.teile === 0
      && await p.textContent('#kistezahl') === '1', `${name}: zehntes Bauteil: Burg fertig, nächste aussuchen ${JSON.stringify(dlg)}`);
    await p.screenshot({ path: `${SHOTS}/meine-burg-fertig-${name}.png` });
    await p.click('.mb-wahl-knopf >> nth=2'); await p.waitForTimeout(300);
    await p.click('dialog.mb-dialog button.btn.primary'); await p.waitForTimeout(200);
    z = await gespeichert();
    chk(!(await p.$('dialog.mb-dialog')) && z.baustellen.klein.form === 'wasser' && z.baustellen.klein.schmuck.fahne === 'fahne-herz' && !z.baustellen.klein.wahl.length, `${name}: Wasserburg als nächste, Fahne bleibt`);

    // Stufenwechsel: jede Stufe hat ihre eigene Burg; erster Besuch auf „Versteckt“: Form aussuchen; zurück: die alte Burg ist noch da
    await setzen(stand({ burg: BURG(4), fortschritt: 1 }));
    const steine = await p.evaluate(() => [...document.querySelectorAll('#stufen button')].map(b => getComputedStyle(b, '::before').content !== 'none'));
    chk(steine.length === 4 && steine.every(Boolean), `${name}: Stufen-Knöpfe mit Stein`);
    await p.click('#stufen [data-stufe="3"]'); await p.waitForTimeout(400);
    chk(/Welche Burg möchtest du bauen/.test(await p.textContent('dialog.mb-dialog h2') || '') && await p.evaluate(() => document.querySelectorAll('dialog .mb-wahl-knopf svg').length === 3),
      `${name}: erster Besuch auf Versteckt: Form aussuchen`);
    await p.click('.mb-wahl-knopf >> nth=0'); await p.click('dialog.mb-dialog button.btn.primary'); await p.waitForTimeout(200);
    let mini = await p.evaluate(() => ({ label: document.querySelector('#burg-platz svg.mb-burg').getAttribute('aria-label'), text: document.querySelector('#burg-platz').textContent }));
    z = await gespeichert();
    chk(/Kristall/.test(mini.label) && /Noch 10 Bauteile/.test(mini.text) && z.baustellen.versteckt?.teile === 0 && z.baustellen.klein.teile === 4 && z.baustellen.klein.fortschritt === 1,
      `${name}: Versteckt hat seine eigene Kristallburg ${mini.label}`);
    await p.click('#stufen [data-stufe="0"]'); await p.waitForTimeout(300);
    mini = await p.evaluate(() => ({ label: document.querySelector('#burg-platz svg.mb-burg').getAttribute('aria-label'), dlg: !!document.querySelector('dialog'), voll: document.querySelectorAll('#burg-platz .mb-punkte i.voll').length }));
    chk(/Sandstein, 4 von 10/.test(mini.label) && !mini.dlg && mini.voll === 1, `${name}: zurück auf Klein: alte Burg mit Punkt, kein Fenster ${mini.label}`);

    // Runde mit 2 richtigen auf „Versteckt“: besondere Stücke zur Wahl
    await setzen(stand({ stufe: 3, runde: { ende: Date.now() - 1000, tag: heute(), pause: null, zeitUm: false, geloest: 2, schwer: 2 } }));
    dlg = await p.evaluate(() => { const d = document.querySelector('dialog.mb-dialog');
      return d && { text: d.textContent, k: [...d.querySelectorAll('.mb-wahl-knopf')].map(k => k.dataset.wert), titel: [...d.querySelectorAll('h2')].map(h => h.textContent), kristall: d.querySelectorAll('.mb-besonders').length }; });
    chk(dlg && /Welche Burg möchtest du bauen/.test(dlg.titel[0]), `${name}: Versteckt zum ersten Mal: erst die Form`);
    await p.click('.mb-wahl-knopf >> nth=2'); await p.waitForTimeout(200); await p.click('dialog.mb-dialog button.btn.primary'); await p.waitForTimeout(200);
    dlg = await p.evaluate(() => { const d = document.querySelector('dialog.mb-dialog');
      return d && { text: d.textContent, k: [...d.querySelectorAll('.mb-wahl-knopf')].map(k => k.dataset.wert), kristall: d.querySelectorAll('.mb-besonders').length }; });
    chk(dlg && /ganz Besonderes/.test(dlg.text) && dlg.k.join() === 'fahne-krone,einhorn,leuchtpilze' && dlg.kristall === 3, `${name}: besonderes Angebot ${JSON.stringify(dlg?.k)}`);
    await p.screenshot({ path: `${SHOTS}/meine-burg-besonders-${name}.png` });
    await p.click('.mb-wahl-knopf >> nth=1'); await p.waitForTimeout(300);
    z = await gespeichert();
    chk(z.truhe.includes('einhorn') && z.baustellen.versteckt.schmuck.tier === 'einhorn' && z.baustellen.versteckt.form === 'wasser' && !z.besondersOffen, `${name}: Einhorn an der Kristallburg`);
    await p.click('dialog.mb-dialog button.btn.primary'); await p.waitForTimeout(200);

    // Runde vorbei mit nur 1 richtigen Burg: kein Schmuck, freundlicher Hinweis
    await setzen(stand({ runde: { ende: Date.now() - 1000, tag: heute(), pause: null, zeitUm: false, geloest: 1 } }));
    z = await gespeichert();
    chk(!(await p.$('dialog.mb-dialog')) && /2 richtige Burgen/.test(await p.textContent('#hinweis')) && z.runde === null && z.schmuckOffen === 0, `${name}: mit 1 richtigen Burg kein Schmuck`);

    // Runde vorbei mit 2 richtigen: Fenster mit drei Schmuckstücken (Fahne, Tier, Fantasie)
    await setzen(stand({ burg: BURG(8), runde: { ende: Date.now() - 1000, tag: heute(), pause: null, zeitUm: false, geloest: 2 } }));
    dlg = await p.evaluate(() => { const d = document.querySelector('dialog.mb-dialog');
      return d && { offen: d.open, titel: d.querySelector('h2').textContent, k: [...d.querySelectorAll('.mb-wahl-knopf')].map(k => ({ wert: k.dataset.wert, h: k.getBoundingClientRect().height, svg: !!k.querySelector('svg') })) }; });
    z = await gespeichert();
    chk(dlg?.offen && /Runde geschafft/.test(dlg.titel) && dlg.k.length === 3 && dlg.k.every(k => k.h >= 48 && k.svg) && z.schmuckOffen === 1
      && JSON.stringify(z.schmuckAngebot) === JSON.stringify(dlg.k.map(k => k.wert)), `${name}: Fenster nach der Runde mit drei Schmuckstücken ${JSON.stringify(dlg?.k.map(k => k.wert))}`);
    await p.screenshot({ path: `${SHOTS}/meine-burg-wahl-${name}.png` });
    await p.click('.mb-wahl-knopf >> nth=1'); await p.waitForTimeout(400);
    const erg = await p.evaluate(() => ({ titel: document.querySelector('dialog.mb-dialog h2')?.textContent, text: document.querySelector('dialog.mb-dialog')?.textContent, tier: !!document.querySelector('dialog .mb-bild svg .mb-schmuck') }));
    chk(/Schön/.test(erg.titel) && /Neu in deiner Schatztruhe/.test(erg.text) && /noch eine Runde/.test(erg.text) && erg.tier, `${name}: ausgesucht: an der Burg, neu in der Truhe ${JSON.stringify(erg.titel)}`);
    await p.screenshot({ path: `${SHOTS}/meine-burg-gewaehlt-${name}.png` });
    await p.click('dialog.mb-dialog button.btn.primary'); await p.waitForTimeout(300);
    z = await gespeichert();
    chk(!(await p.$('dialog.mb-dialog')) && z.schmuckOffen === 0 && z.truhe.length === 1 && z.baustellen.klein.schmuck.tier === dlg.k[1].wert
      && await p.evaluate(() => document.querySelectorAll('#burg-platz .mb-schmuck').length > 0), `${name}: Weiter schließt, Tier sitzt an der kleinen Burg`);

    // Schmuck offen beim Öffnen der Burgen: Fenster kommt gleich
    await setzen(stand({ schmuckOffen: 1 }));
    chk(/aussuchen/.test(await p.textContent('dialog.mb-dialog h2')), `${name}: offener Schmuck: Fenster beim Öffnen`);

    // Lernzeit für heute um: Burg blass, „Morgen baust du weiter!“, keine Runde, kein Bauteil
    await setzen(stand({ burg: BURG(3), fortschritt: 1 }), 'burgen/', { version: 1, tag: heute(), ms: 60 * 60 * 1000 });
    await p.click(`.opt[data-wert="${await antwort()}"]`); await p.waitForTimeout(300);
    z = await gespeichert();
    chk(await p.evaluate(() => document.querySelector('#burg-platz').classList.contains('heute-fertig') && /Morgen baust du weiter/.test(document.querySelector('#burg-platz').textContent)) && !z.runde
      && z.baustellen.klein.teile === 3 && z.baustellen.klein.fortschritt === 1, `${name}: Lernzeit um: freies Üben ohne Runde und ohne Bauteile`);

    // Einstellung „Richtige Burgen pro Bauteil“ im „?“
    await setzen(stand({ fortschritt: 1, schritteProTeil: 3 }));
    await p.click('#b-info'); await p.click('#schritte button[data-schritte="1"]'); await p.waitForTimeout(100);
    z = await gespeichert();
    chk(z.schritteProTeil === 1 && z.baustellen.klein.fortschritt === 0 && !(await p.$('#burg-platz .mb-punkte')), `${name}: 1 richtige Burg pro Bauteil, keine Punkte`);
    await p.click('#b-info');

    // Seite „Meine Burg“: Schmuck offen, angefangene Burg (8 von 10) mit Tier, Truhe, eine fertige Burg
    await setzen(stand({ schmuckOffen: 1, burg: BURG(8, { form: 'ritter', schmuck: { tier: 'eule' } }), truhe: ['eule', 'fahne-stern', 'mond'],
      burgenFertig: [{ form: 'wasser', material: 'marmor', dach: 'gruen', schmuck: { fahne: 'fahne-stern' } }] }), 'meine-burg/');
    let s = await p.evaluate(() => ({ wahl: !document.querySelector('#wahl').hidden, knoepfe: document.querySelectorAll('#wahl .mb-wahl-knopf').length, sub: document.querySelector('#anzahl').textContent,
      titel: document.querySelector('#t-jetzt').textContent, jetzt: document.querySelector('#jetzt-text').textContent, teile: document.querySelectorAll('#jetzt .mb-teil').length,
      truhe: [...document.querySelectorAll('#truhe .truhe-knopf')].map(k => k.dataset.id + ':' + k.getAttribute('aria-pressed')),
      fertig: document.querySelectorAll('#fertig .karte').length, steine: document.querySelectorAll('#album .karte.fehlt .mb-stein').length, album: document.querySelectorAll('#album .karte').length, fehlt: document.querySelectorAll('#album .karte.fehlt').length,
      zahl: document.querySelector('#album-zahl').textContent, zurueck: document.querySelector('#b-spiel').getAttribute('href'), scroll: document.documentElement.scrollWidth > innerWidth + 1 }));
    chk(s.wahl && s.knoepfe === 3 && s.sub === '1 Burg fertig' && s.titel === 'Deine Ritterburg' && /Noch 2 Bauteile,/.test(s.jetzt) && s.teile === 8
      && s.truhe.join() === 'fahne-stern:false,eule:true,mond:false' && s.fertig === 1 && s.album === 27 && s.fehlt === 23 && s.steine === 11 + 3 && /4 von 27/.test(s.zahl) && s.zurueck === '../burgen/?probe' && !s.scroll,
      `${name}: Seite „Meine Burg“: Aussuchen, angefangene Burg, Truhe, fertige Burg, Album ${JSON.stringify(s)}`);
    await p.screenshot({ path: `${SHOTS}/meine-burg-seite-${name}.png`, fullPage: true });
    // Truhe: Mond an, Eule ab
    await p.click('#truhe .truhe-knopf[data-id="mond"]'); await p.click('#truhe .truhe-knopf[data-id="eule"]'); await p.waitForTimeout(100);
    z = await gespeichert();
    chk(z.baustellen.klein.schmuck.fantasie === 'mond' && z.baustellen.klein.schmuck.tier === '' && await p.getAttribute('#truhe .truhe-knopf[data-id="mond"]', 'aria-pressed') === 'true', `${name}: Truhe: an- und ablegen`);
    // Aussuchen auf der Seite
    const id = await p.getAttribute('#wahl .mb-wahl-knopf >> nth=0', 'data-wert');
    await p.click('#wahl .mb-wahl-knopf >> nth=0'); await p.waitForTimeout(300);
    s = await p.evaluate(() => ({ text: document.querySelector('#wahl').textContent, truhe: document.querySelectorAll('#truhe .truhe-knopf').length }));
    z = await gespeichert();
    chk(/Schön/.test(s.text) && z.schmuckOffen === 0 && z.truhe.includes(id) && z.baustellen.klein.schmuck.fahne === id && s.truhe === (id === 'fahne-stern' ? 3 : 4), `${name}: auf der Seite ausgesucht: ${id}`);
    await p.click('#wahl .btn.primary'); await p.waitForTimeout(100);
    chk(await p.isHidden('#wahl'), `${name}: „Fertig“ schließt das Aussuchen`);
    await p.reload(); await p.waitForTimeout(400);
    chk(await p.isHidden('#wahl'), `${name}: nach dem Neuladen nichts mehr zum Aussuchen`);

    // Zwei Burgen im Bau: die zuletzt gespielte groß, die andere klein; antippen wechselt, die Truhe wirkt auf die große
    await setzen(stand({ stufe: 3, truhe: ['mond'], baustellen: { klein: { ...BURG(3), fortschritt: 0 }, versteckt: { ...BURG(5, { form: 'wasser', dach: 'blau' }), fortschritt: 0 } } }), 'meine-burg/');
    s = await p.evaluate(() => ({ da: !document.querySelector('#baustellen').hidden, knoepfe: [...document.querySelectorAll('#baustellen .baustelle')].map(k => k.dataset.stufe + ':' + k.getAttribute('aria-pressed')),
      titel: document.querySelector('#t-jetzt').textContent, label: document.querySelector('#jetzt svg.mb-burg').getAttribute('aria-label'), h: document.querySelector('#baustellen .baustelle').getBoundingClientRect().height }));
    chk(s.da && s.knoepfe.join() === 'klein:false,versteckt:true' && s.titel === 'Deine Wasserburg' && /Kristall/.test(s.label) && s.h >= 48, `${name}: zwei Burgen im Bau ${JSON.stringify(s)}`);
    await p.screenshot({ path: `${SHOTS}/meine-burg-zwei-${name}.png`, fullPage: true });
    await p.click('#baustellen .baustelle[data-stufe="klein"]'); await p.click('#truhe .truhe-knopf[data-id="mond"]'); await p.waitForTimeout(100);
    z = await gespeichert();
    chk(await p.textContent('#t-jetzt') === 'Dein Märchenschloss' && z.baustellen.klein.schmuck.fantasie === 'mond' && z.baustellen.versteckt.schmuck.fantasie === '', `${name}: Klein angetippt, Mond an ihre Burg`);

    // Manipulierter Speicher wird bereinigt
    await setzen(stand({ schmuckOffen: '<b>', burg: { form: 'ritter', material: '<img src=x onerror=alert(1)>', dach: 'blau', teile: 3, schmuck: { tier: 'drache', fahne: '<b>' } },
      burgenFertig: [{ form: 'x' }, 'x'], truhe: ['<img src=x>'], schritteProTeil: 9 }), 'meine-burg/');
    s = await p.evaluate(() => ({ img: !!document.querySelector('main img'), jetzt: document.querySelectorAll('#jetzt .mb-teil').length, fertig: document.querySelectorAll('#fertig .karte').length,
      wahl: document.querySelector('#wahl').hidden, text: document.querySelector('#jetzt-text').textContent, schmuck: document.querySelectorAll('#jetzt .mb-schmuck').length }));
    chk(!s.img && s.jetzt === 3 && !s.fertig && s.wahl && /Noch 7 Bauteile/.test(s.text) && !s.schmuck, `${name}: manipulierter Speicher wird bereinigt ${JSON.stringify(s)}`);

    chk(!probleme.length, `${name}: keine Fehler/CSP-Verstöße ${probleme.join(' | ')}`);
    chk(!fremd.length, `${name}: keine Anfragen an fremde Server ${fremd.join(' ')}`);
    await ctx.close();
  }
  await b.close();
  console.log(fehler ? `${fehler} FEHLER` : 'ALLES OK');
  process.exit(fehler ? 1 : 0);
})();
