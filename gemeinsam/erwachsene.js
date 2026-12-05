// Gemeinsame Bausteine für die „?“-Felder (Einstellungen für Erwachsene) im Leuchttisch und bei den Burgen.
// Kein Inline-JavaScript, nur textContent; gespeichert wird über den übergebenen Zustand (gemeinsam/speicher.js).

/**
 * Infofeld: öffnet und schließt mit dem „?“, mit einem ×-Knopf im Feld und durch Tippen daneben.
 * @param {{knopf:HTMLElement, feld:HTMLElement, beimOeffnen?:()=>void, beimSchliessen?:()=>void}} o
 * @returns {{schliessen:()=>void, offen:()=>boolean}}
 */
export function infoFeld({ knopf, feld, beimOeffnen = () => {}, beimSchliessen = () => {} }) {
  // Im Hoch- und schmalen Querformat direkt unter die Kopfzeile (sie ist je nach Breite ein- oder zweizeilig), damit das „?“ frei bleibt
  const platzieren = () => {
    const kopf = document.querySelector('header'), app = feld.offsetParent || document.body;
    feld.style.top = !matchMedia('(orientation: landscape) and (min-width: 900px)').matches && kopf
      ? (kopf.getBoundingClientRect().bottom - app.getBoundingClientRect().top + 8) + 'px' : '';
  };
  const offen = () => !feld.hidden;
  function schliessen() {
    if (!offen()) return;
    feld.hidden = true; knopf.setAttribute('aria-expanded', 'false'); beimSchliessen();
  }
  const zu = document.createElement('button');
  zu.type = 'button'; zu.className = 'grown-zu'; zu.textContent = '×'; zu.setAttribute('aria-label', 'Schließen');
  feld.prepend(zu);
  zu.addEventListener('click', () => { schliessen(); knopf.focus(); });
  knopf.addEventListener('click', () => {
    if (offen()) { schliessen(); return; }
    feld.hidden = false; knopf.setAttribute('aria-expanded', 'true'); platzieren(); beimOeffnen();
  });
  // Tippen daneben schließt (Zeiger statt Klick: gilt auch, wenn gleich danach etwas anderes angetippt wird)
  document.addEventListener('pointerdown', e => {
    if (offen() && !feld.contains(e.target) && !knopf.contains(e.target)) schliessen();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') schliessen(); });
  return { schliessen, offen };
}

/**
 * Zwei Umschalter mit gleichem Aufbau: Knöpfe mit data-<attr> in einer Gruppe, aria-pressed zeigt den Wert.
 */
function umschalter(gruppe, attr, wert, setzen) {
  const knoepfe = [...document.querySelectorAll(`#${gruppe} button`)];
  const zeigen = () => knoepfe.forEach(b => b.setAttribute('aria-pressed', String(b.dataset[attr] === wert())));
  knoepfe.forEach(b => b.addEventListener('click', () => { setzen(b.dataset[attr]); zeigen(); }));
  zeigen();
  return zeigen;
}

/**
 * „Leiste im Querformat“ (links/rechts) und „Licht unter dem Tisch“ (ruhig/bewegt) mit Knöpfen #seite und #licht.
 * Der Zustand braucht die Felder seite und licht; speichern() sichert ihn.
 */
export function seiteUndLicht({ zustand, speichern, app, tisch }) {
  const seiteAnwenden = () => app.classList.toggle('leiste-rechts', zustand.seite === 'rechts');
  const lichtAnwenden = () => tisch.classList.toggle('bewegt', zustand.licht === 'bewegt');
  umschalter('seite', 'seite', () => zustand.seite, v => { zustand.seite = v === 'links' ? 'links' : 'rechts'; speichern(); seiteAnwenden(); });
  umschalter('licht', 'licht', () => zustand.licht, v => { zustand.licht = v === 'bewegt' ? 'bewegt' : 'ruhig'; speichern(); lichtAnwenden(); });
  seiteAnwenden(); lichtAnwenden();
}
