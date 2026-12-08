import '@fontsource/anton/400.css';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/jetbrains-mono/index.css';
import './style.css';

import { initChorus } from './scenes/chorus.js';
import { initChroma } from './scenes/chroma.js';
import { initCoda } from './scenes/coda.js';
import { initHero } from './scenes/hero.js';
import { initMass } from './scenes/mass.js';
import { runPreloader } from './scenes/preloader.js';
import { initTremolo } from './scenes/tremolo.js';
import { initCursor, initMagnets, initRail } from './ui.js';
import { reduce } from './lib.js';

/** Reveals the page even if something in the title sequence failed. */
function emergencyReveal(error) {
  console.error('[syncope]', error);
  document.body.classList.remove('is-loading');
  // Hebt alle Inline-Startzustände auf, damit nie eine leere Seite bleibt.
  document.body.classList.add('is-emergency');
  document.getElementById('preloader')?.classList.add('is-gone');
}

async function boot() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  document.body.classList.add('is-loading');

  // Auf die Schriften warten, damit splitText die richtigen Masse nimmt.
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 1600)),
    ]);
  } catch {
    /* Schriften sind optional – weiter geht's trotzdem. */
  }

  initCursor();
  initMagnets();
  initRail();

  initTremolo();
  initChroma();
  initMass();
  initChorus();
  initCoda();

  const hero = initHero();

  // Reduzierte Bewegung: Vorspann überspringen, Inhalt sofort zeigen.
  if (reduce) {
    document.body.classList.remove('is-loading');
    document.getElementById('preloader')?.classList.add('is-gone');
    hero.play();
    return;
  }

  runPreloader({
    onReveal: () => {
      document.body.classList.remove('is-loading');
      hero.play();
    },
  });
}

// Nur während des Starts eingreifen. Ein späterer Fehler von aussen (z. B.
// ein Analytics-Skript) darf das fertige Bild nicht flachlegen.
window.addEventListener('error', (event) => {
  if (document.body.classList.contains('is-loading')) {
    emergencyReveal(event.error || event.message);
  }
});

boot().catch(emergencyReveal);
