// Antwort tippen oder schreiben: gemeinsam für Leuchttisch und Burgen.
// Tippen: Zahlenknöpfe in `optionen`; Schreiben: Schreibfeld mit Zahlenerkennung (läuft im Browser, nichts wird gespeichert).
import { ladeModell } from './ziffern.js';
import { Schreibfeld } from './schreibfeld.js';

/**
 * @param {{zustand:{eingabe:string}, speichern:()=>void, optionen:HTMLElement, box:HTMLElement,
 *   onZahl:(wert:number)=>void, onStart?:()=>void, hinweis:(text:string, art?:string)=>void, gesperrt:()=>boolean}} o
 * `gesperrt()` ist wahr, solange eine Aufgabe gelöst ist (dann kein „Schreib die Zahl“-Hinweis).
 * @returns {{zeigen:()=>void, feld:()=>(Schreibfeld|null), neueAufgabe:()=>void}}
 */
export function eingabeEinrichten({ zustand, speichern, optionen, box, onZahl, onStart = () => {}, hinweis, gesperrt }) {
  let feld = null, modellLaedt = null;
  function feldBereit() {
    if (feld) return;
    feld = new Schreibfeld(box, {
      id: 'antwort', kind: 'box',
      // Die Runde beginnt erst mit einer erkannten Zahl: Gekritzel und Bemalen starten nichts
      onErkannt: f => { if (f.value != null && !f.wartet) onZahl(f.value); },
      onStart,
    });
    requestAnimationFrame(() => feld.groesseAnpassen());
  }
  function zeigen() {
    const schreibe = zustand.eingabe === 'schreiben';
    optionen.hidden = schreibe; box.hidden = !schreibe;
    document.querySelectorAll('#eingabe button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.eingabe === zustand.eingabe)));
    if (!schreibe) return;
    feldBereit();
    requestAnimationFrame(() => feld.groesseAnpassen());
    if (!modellLaedt) {
      hinweis('Einen Moment, die Zahlenerkennung lädt …');
      modellLaedt = ladeModell()
        .then(() => { if (!gesperrt()) hinweis('Schreib die Zahl in das Feld.'); })
        .catch(() => { modellLaedt = null; hinweis('Die Zahlenerkennung konnte nicht geladen werden. Bitte die Seite neu laden.', 'bad'); });
    }
  }
  document.querySelectorAll('#eingabe button').forEach(b => b.addEventListener('click', () => {
    zustand.eingabe = b.dataset.eingabe === 'schreiben' ? 'schreiben' : 'tippen'; speichern(); zeigen();
  }));
  return { zeigen, feld: () => feld, neueAufgabe: () => { feld?.freigeben(); feld?.el.classList.remove('ok', 'no'); } };
}
