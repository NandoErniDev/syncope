import { animate, onScroll, stagger } from 'animejs';
import { clamp01, pad3, reduce } from '../lib.js';
import { revealOnEnter } from '../reveal.js';

/**
 * 01 · Tremolo — a horizontal track pinned inside a tall section.
 * Scroll progress drives the translation, the counter and the bar.
 */
export function initTremolo() {
  const section = document.getElementById('tremolo');
  const track = document.getElementById('tremoloTrack');
  const bar = document.getElementById('tremoloBar');
  const count = document.getElementById('tremoloCount');
  if (!section || !track) return;

  // Reduzierte Bewegung: keine Scroll-Kopplung, keine 330vh-Scrollstrecke.
  // Die Panels stehen dann untereinander (siehe Media-Query in style.css).
  if (reduce) {
    revealOnEnter(section, '.pin__head > *', {
      opacity: [0, 1],
      y: [30, 0],
      duration: 900,
      delay: stagger(80),
      ease: 'outExpo',
    });
    return;
  }

  const observerParams = {
    target: section,
    enter: 'start start',
    leave: 'end end',
    sync: true,
  };

  animate(track, {
    x: ['0vw', '-200vw'],
    ease: 'linear',
    autoplay: onScroll({
      ...observerParams,
      onUpdate: (self) => {
        const progress = clamp01(self.progress);
        if (count) count.textContent = pad3(progress * 100);
        if (bar) bar.style.transform = `scaleX(${progress})`;
      },
    }),
  });

  // Die Wörter driften gegen die Fahrtrichtung — Tiefe entsteht.
  document.querySelectorAll('.panel').forEach((panel, index) => {
    animate(panel.querySelector('.panel__word'), {
      x: [index % 2 === 0 ? 70 : -70, index % 2 === 0 ? -70 : 70],
      ease: 'linear',
      autoplay: onScroll({ ...observerParams }),
    });
  });

  // Die Kopfzeile steigt ein, sobald die Sektion ins Bild kommt.
  revealOnEnter(section, '.pin__head > *', {
    opacity: [0, 1],
    y: [30, 0],
    duration: 900,
    delay: stagger(80),
    ease: 'outExpo',
  });
}
