// „Meine Burg“: Bilder und Aussuchen (DOM). Gebraucht im Spiel (burgen/) und auf der Belohnungsseite (meine-burg/).
// Regeln: docs/burgen.md („Belohnung: Meine Burg“). Alle Texte mit textContent, keine gespeicherten Daten als HTML.
import { anordnen } from './burg-logik.js';
import { burgSvg } from './burg.js';
import { svg } from '../leuchttisch/steine.js';
import { BAUWERK, FARBNAME, burgAusBauwerken, waehlen, nochBauwerke } from './meine-burg-logik.js';

const el = (tag, klasse, text) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (text != null) e.textContent = text; return e; };
export const bauwerkName = b => `${BAUWERK[b.art].name}, ${FARBNAME[b.farbe] || ''}`.replace(/, $/, '');
const bauwerkeText = n => n === 1 ? 'Noch 1 Bauwerk' : `Noch ${n} Bauwerke`;
export { bauwerkeText };

/**
 * Burg aus Bauwerken als Bild auf einem kleinen Leuchttisch. neu: Nummer des Bauwerks, das gerade dazukam (leuchtet kurz auf).
 * Ohne Bauwerke: leerer Tisch mit gestricheltem Boden („Hier wächst deine Burg“).
 */
export function burgBild(bauwerke, { neu = -1, label = '' } = {}) {
  const tisch = el('div', 'mb-tisch');
  if (!bauwerke.length) {
    const s = svg('svg', { viewBox: '0 0 200 100', class: 'tisch-svg mb-leer', role: 'img', 'aria-label': label || 'Hier wächst deine Burg' });
    s.append(svg('line', { x1: 20, y1: 82, x2: 180, y2: 82 }));
    tisch.append(s);
    return tisch;
  }
  const s = burgSvg(anordnen(burgAusBauwerken(bauwerke)));
  s.setAttribute('aria-label', label || `Burg aus ${bauwerke.length === 1 ? 'einem Bauwerk' : bauwerke.length + ' Bauwerken'}`);
  if (neu >= 0) s.querySelectorAll(`.teil[data-bereich="${neu}"]`).forEach(t => t.classList.add('mb-neu'));
  tisch.append(s);
  return tisch;
}

/** Ein einzelnes Bauwerk (Angebot, Album). */
export const bauwerkBild = b => burgBild([b], { label: bauwerkName(b) });

/** Drei Knöpfe zum Aussuchen. onWahl(i) bekommt die Nummer im Angebot. */
export function wahlKnoepfe(angebot, onWahl) {
  const box = el('div', 'mb-wahl');
  angebot.forEach((b, i) => {
    const k = el('button', 'mb-wahl-knopf'); k.type = 'button'; k.dataset.art = b.art;
    k.setAttribute('aria-label', bauwerkName(b));
    k.append(bauwerkBild(b), el('span', 'mb-wahl-name', BAUWERK[b.art].name));
    k.addEventListener('click', () => { box.querySelectorAll('button').forEach(x => { x.disabled = true; }); onWahl(i); }, { once: true });
    box.append(k);
  });
  return box;
}

/** Nach dem Aussuchen: was passiert ist, als Bild und kurzer Satz (für Dialog und Seite). */
export function wahlErgebnis(erg, z) {
  const box = el('div', 'mb-ergebnis');
  box.append(el('h2', null, erg.fertig ? 'Deine Burg ist fertig!' : 'Deine Burg wächst!'));
  box.append(burgBild(erg.burg, { neu: erg.burg.length - 1 }));
  box.append(el('p', null, erg.fertig ? 'Sie steht jetzt bei deinen fertigen Burgen. Jetzt beginnt eine neue.'
    : `${bauwerkeText(nochBauwerke(z))}, dann ist sie fertig.`));
  if (erg.neu) box.append(el('p', 'mb-album-neu', `Neu in deinem Album: ${BAUWERK[erg.bauwerk.art].name}.`));
  return box;
}

/**
 * Fenster zum Aussuchen (im Spiel, nach der Runde oder wenn noch etwas offen ist).
 * titel/text: Überschrift und Satz über den Bildern; nachher: Satz unter dem Ergebnis (z. B. „Deine Lernzeit ist um“).
 * speichern: speichert den Zustand; onAenderung: Spiel aktualisiert die kleine Burg.
 */
export function wahlDialog(z, { speichern, onAenderung = () => {}, titel = 'Runde geschafft!', nachher = '', burgUrl = '../meine-burg/' }) {
  const d = el('dialog', 'mb-dialog');
  d.setAttribute('aria-labelledby', 'mb-dialog-titel');
  const zu = () => { d.close(); d.remove(); };
  d.addEventListener('close', () => d.remove());
  const aussuchen = (t) => {
    const h = el('h2', null, t); h.id = 'mb-dialog-titel'; h.tabIndex = -1;   // Fokus auf die Überschrift, nicht auf das erste Bauwerk (sähe ausgewählt aus)
    d.replaceChildren(h, el('p', null, 'Such dir ein Bauwerk für deine Burg aus.'), wahlKnoepfe(z.angebot, i => {
      const erg = waehlen(z, i);
      if (!erg) return zu();
      speichern(); onAenderung(erg);
      const e = wahlErgebnis(erg, z); e.querySelector('h2').id = 'mb-dialog-titel';
      d.replaceChildren(e);
      if (nachher && !z.offen) d.append(el('p', 'note', nachher));
      const knoepfe = el('div', 'knoepfe');
      if (z.offen > 0) {
        const noch = el('button', 'btn primary', 'Noch eins aussuchen'); noch.type = 'button';
        noch.addEventListener('click', () => { aussuchen('Du darfst noch ein Bauwerk aussuchen!'); d.querySelector('h2')?.focus(); });
        knoepfe.append(noch);
      } else {
        const burg = el('a', 'btn', 'Zu meiner Burg'); burg.href = burgUrl;
        const weiter = el('button', 'btn primary', 'Weiter'); weiter.type = 'button';
        weiter.addEventListener('click', zu);
        knoepfe.append(burg, weiter);
      }
      d.append(knoepfe);
      knoepfe.querySelector('.primary')?.focus();
    }));
  };
  aussuchen(titel);
  document.body.append(d);
  d.showModal();
  d.querySelector('h2')?.focus();
  return d;
}
