// ============================================================================
// Plotly-Tooltip per Tipp – Touch-Hilfe fuer custom:plotly-graph
// ----------------------------------------------------------------------------
// Art:           ressource
// Bereich:       allgemein
// Status:        aktiv
// Einfuegen:     nach /config/www/,
//                Ressource /local/plotly-tipp.js (JavaScript-Modul)
// Platzhalter:   keine
// ============================================================================
/*
 * Auf dem Handy zeigt ein Tipp auf ein plotly-graph-Diagramm den Tooltip nur
 * fuer einen Augenblick. Grund: Die Diagramme laufen mit dragmode false
 * (DESIGN.md, "Bekannte Fallen"), damit ein Wischen die Seite scrollt. Dann
 * ruft Plotly bei touchend kein preventDefault auf, und der Browser schickt
 * nach dem Tipp Maus-Ersatzereignisse (mousemove, mousedown, mouseup, click).
 * Zuletzt meldet er ein mouseout von der Plotflaeche (.nsewdrag) mit
 * relatedTarget body, gemessen in Chromium-Touch-Emulation 7 bis 12 ms nach
 * dem click. Darauf schliesst Plotly den Tooltip (plotly_unhover).
 *
 * Dieses Modul ruft bei einem Tipp auf eine Plotflaeche (ein Finger, weniger
 * als 10 px Bewegung) preventDefault auf touchend auf. Laut Spezifikation
 * (Touch Events, "compatibility mouse events") entfallen damit die
 * Ersatzereignisse, der Tooltip bleibt stehen. touchstart und touchmove
 * bleiben unberuehrt (passive Listener), Wischen und Scrollen ueber dem
 * Diagramm funktionieren wie vorher.
 *
 * Die naechste Beruehrung irgendwo schliesst den Tooltip; ein Tipp auf eine
 * andere Stelle des Diagramms zeigt dort einen neuen.
 *
 * Gemessen (plotly-graph 4.0.2, 402 px, Touch-Emulation): Tooltip nach 2 s
 * noch sichtbar (vorher nach 30 ms weg), Seitenscroll bei feinem Wischen ueber
 * dem Diagramm 106 bis 108 px (vorher 105 bis 107 px). Auf einem echten
 * iPhone (Companion-App) bestaetigt: Tooltip bleibt stehen (05.12.2026).
 * Android noch nicht auf einem Geraet geprueft.
 *
 * Voraussetzung: plotly-graph (HACS) ab 4.0.
 */
(() => {
  if (window.__plotlyTipp) return;
  window.__plotlyTipp = true;
  const SCHWELLE = 10; // px Bewegung, ab der eine Beruehrung kein Tipp mehr ist
  const offen = new Set();
  let tipp = null;
  const flaeche = (e) =>
    e.composedPath().find((n) => n.classList && n.classList.contains('nsewdrag'));

  document.addEventListener('touchstart', (e) => {
    // Neue Beruehrung: offene Tooltips schliessen (Plotly: mouseout -> unhover)
    for (const d of offen) d.dispatchEvent(new MouseEvent('mouseout'));
    offen.clear();
    const f = e.touches.length === 1 ? flaeche(e) : undefined;
    tipp = f ? { f, x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { capture: true, passive: true });

  document.addEventListener('touchmove', (e) => {
    if (!tipp) return;
    const t = e.touches[0];
    if (Math.hypot(t.clientX - tipp.x, t.clientY - tipp.y) >= SCHWELLE) tipp = null;
  }, { capture: true, passive: true });

  document.addEventListener('touchend', (e) => {
    if (!tipp || e.touches.length) return;
    const t = e.changedTouches[0];
    if (e.cancelable && Math.hypot(t.clientX - tipp.x, t.clientY - tipp.y) < SCHWELLE) {
      e.preventDefault();
      offen.add(tipp.f);
    }
    tipp = null;
  }, { capture: true, passive: false });
})();
