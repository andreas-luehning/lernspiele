// „Meine Burg“: Oberfläche zum Aussuchen (nächste Burg, Schmuck) und Burg-Bilder. Gebraucht im Spiel (burgen/, als Fenster)
// und auf der Belohnungsseite (meine-burg/, direkt auf der Seite). Regeln: docs/burgen.md. Texte nur mit textContent.
import { burgSvg, schmuckSvg, DACHNAME } from './meine-burg-bild.js';
import { FORM, MATERIAL, SCHMUCK_INFO, ANZAHL_TEILE, STUFEN_IDS, burgWaehlen, schmuckWaehlen, nochTeile, burgDaten, offeneWahl, aktuelleStufe } from './meine-burg-logik.js';
import { STUFEN } from './burg-logik.js';

const el = (tag, klasse, text) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (text != null) e.textContent = text; return e; };
export const teileText = n => n === 1 ? 'Noch 1 Bauteil' : `Noch ${n} Bauteile`;
export const burgName = b => `${FORM[b.form].name} aus ${MATERIAL[b.material].name}`;

/** Burg als Bild in einem Rahmen (.mb-bild). neu: Nummer des Bauteils, das gerade dazukam. */
export function burgBild(b, opt = {}) {
  const box = el('div', 'mb-bild');
  box.append(burgSvg(b, opt));
  return box;
}
/** Name der Stufe zu einer Baustelle, z. B. „Versteckt“. */
export const stufenName = sid => STUFEN[STUFEN_IDS.indexOf(sid)]?.name || '';
/** Schmuckstück als Bild in einem Rahmen; besondere Stücke (nur auf schweren Stufen) tragen einen Kristall. */
export function schmuckBild(id) {
  const box = el('div', 'mb-bild mb-schmuck-rahmen' + (SCHMUCK_INFO[id]?.besonders ? ' mb-besonders' : ''));
  box.append(schmuckSvg(id));
  return box;
}

/** Drei Knöpfe zum Aussuchen; jeder mit Bild und Namen. onWahl(i). */
function knoepfe(eintraege, onWahl) {
  const box = el('div', 'mb-wahl');
  eintraege.forEach(({ bild, name, label, wert }, i) => {
    const k = el('button', 'mb-wahl-knopf'); k.type = 'button'; k.dataset.wert = wert;
    k.setAttribute('aria-label', label);
    k.append(bild, el('span', 'mb-wahl-name', name));
    k.addEventListener('click', () => { box.querySelectorAll('button').forEach(x => { x.disabled = true; }); onWahl(i); }, { once: true });
    box.append(k);
  });
  return box;
}
const titel = t => { const h = el('h2', 'mb-titel', t); h.tabIndex = -1; return h; };
const knopf = (text, f, klasse = 'btn primary') => { const k = el('button', klasse, text); k.type = 'button'; k.addEventListener('click', f); return k; };

/**
 * Was gerade zum Aussuchen offen ist, Schritt für Schritt in einen Behälter zeichnen:
 * erst die fertige Burg (falls gerade fertig geworden), dann die Form der Burgen (je Stufe), dann Schmuck.
 * Schmuck kommt an die Burg der Stufe opt.sid (im Spiel: aktuelle Stufe; auf der Seite: die große Burg).
 * Nach jeder Wahl kurz zeigen, was passiert ist; ist noch etwas offen, geht es mit „Weiter“ zum nächsten Schritt.
 * opt: { speichern, onAenderung, sid, nurDiese (nur die Form dieser Stufe), titel (erste Überschrift beim Schmuck, z. B. „Runde geschafft!“), fertigeBurg,
 *        nachher (Satz am Schluss), ende (Knöpfe am Schluss) }.
 */
export function aussuchen(box, z, opt) {
  let fertige = opt.fertigeBurg || null, ersterTitel = opt.titel || '';
  const sid = opt.sid || aktuelleStufe(z);
  const wahlen = () => offeneWahl(z, sid).filter(x => !opt.nurDiese || x === sid);   // im Spiel nur die Burg der aktuellen Stufe
  const offen = () => wahlen().length > 0 || z.schmuckOffen > 0;
  const fokus = () => box.querySelector('.mb-titel')?.focus();
  function wahlZeigen() {
    const teile = [];
    if (fertige) {
      teile.push(titel('Deine Burg ist fertig!'), burgBild({ ...fertige, teile: ANZAHL_TEILE }, { label: burgName(fertige) + ', fertig' }),
        el('p', null, 'Sie steht jetzt bei deinen fertigen Burgen.'));
      fertige = null;
    }
    const wahlSid = wahlen()[0];
    if (wahlSid) {
      const b = z.baustellen[wahlSid], daten = burgDaten(z, wahlSid);
      teile.push(titel(teile.length ? 'Welche Burg baust du als Nächstes?' : 'Welche Burg möchtest du bauen?'));
      // Mehrere Stufen: dazuschreiben, für welche Burg (die Bilder zeigen das Material)
      if (Object.keys(z.baustellen).length > 1 || wahlSid !== sid) teile.push(el('p', 'note', `${MATERIAL[daten.material].name} · Stufe ${stufenName(wahlSid)}`));
      teile.push(knoepfe(b.wahl.map(w => ({ wert: w.form, name: FORM[w.form].name, label: `${FORM[w.form].name}, Dach ${DACHNAME[w.dach]}`,
        bild: burgBild({ ...daten, form: w.form, dach: w.dach, teile: ANZAHL_TEILE, schmuck: {} }, { label: FORM[w.form].name }) })), i => {
        const w = burgWaehlen(z, wahlSid, i); if (!w) return schritt();
        opt.speichern(); opt.onAenderung?.({ burg: wahlSid });
        ergebnisZeigen([titel('Los geht’s!'), burgBild(burgDaten(z, wahlSid)), el('p', null, `Du baust ${FORM[w.form].akk}. ${teileText(nochTeile(z, wahlSid))}, dann ist deine Burg fertig.`)]);
      }));
    } else if (z.schmuckOffen > 0) {
      if (!teile.length && ersterTitel) teile.push(titel(ersterTitel), el('p', null, 'Such dir etwas für deine Burg aus.'));
      else teile.push(titel('Such dir etwas für deine Burg aus!'));
      if (z.angebotBesonders && z.schmuckAngebot.some(id => SCHMUCK_INFO[id].besonders)) teile.push(el('p', 'mb-album-neu', 'Heute ist etwas ganz Besonderes dabei!'));
      ersterTitel = '';
      teile.push(knoepfe(z.schmuckAngebot.map(id => ({ wert: id, name: SCHMUCK_INFO[id].name, label: SCHMUCK_INFO[id].name, bild: schmuckBild(id) })), i => {
        const erg = schmuckWaehlen(z, i, sid); if (!erg) return schritt();
        opt.speichern(); opt.onAenderung?.({ schmuck: erg.id });
        const e = [titel('Schön!'), burgBild(burgDaten(z, sid)), el('p', null, `${SCHMUCK_INFO[erg.id].name}: jetzt an deiner Burg.`)];
        if (erg.neu) e.push(el('p', 'mb-album-neu', 'Neu in deiner Schatztruhe!'));
        ergebnisZeigen(e);
      }));
    }
    return teile;
  }
  function ergebnisZeigen(teile) {
    const k = el('div', 'knoepfe');
    if (offen()) k.append(knopf('Weiter', schritt));
    else { k.append(...(opt.ende?.() || [])); if (opt.nachher) teile.push(el('p', 'note', opt.nachher)); }
    box.replaceChildren(...teile, ...(k.childElementCount ? [k] : []));
    fokus();
  }
  function schritt() {
    const teile = wahlZeigen();
    if (!offen() && teile.length) return ergebnisZeigen(teile);    // nur die fertige Burg, nichts mehr zu wählen
    box.replaceChildren(...teile);
    fokus();
  }
  schritt();
}

/** Fenster im Spiel: zeigt alles, was offen ist; am Ende „Zu meiner Burg“ und „Weiter“. Gibt das Fenster zurück. */
export function wahlDialog(z, { speichern, onAenderung, titel: t = '', nachher = '', fertigeBurg = null, burgUrl = '../meine-burg/', sid }) {
  const d = el('dialog', 'mb-dialog');
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  aussuchen(d, z, { speichern, onAenderung, titel: t, fertigeBurg, nachher, sid, nurDiese: true, ende: () => {
    const burg = el('a', 'btn', 'Zu meiner Burg'); burg.href = burgUrl;
    return [burg, knopf('Weiter', () => d.close())];
  } });
  d.showModal();
  d.querySelector('.mb-titel')?.focus();
  return d;
}
