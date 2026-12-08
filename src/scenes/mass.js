import { animate, createDraggable, eases, stagger } from 'animejs';
import { reduce } from '../lib.js';
import { revealOnEnter } from '../reveal.js';

/**
 * 03 · Masse — vier Scheiben, die man wirklich ziehen kann.
 * anime.js createDraggable übernimmt Trägheit, Grenzen und Rückfederung.
 */
export function initMass() {
  const arena = document.getElementById('arena');
  const log = document.getElementById('dragLog');
  if (!arena) return;

  const pucks = Array.from(arena.querySelectorAll('.puck'));
  let moves = 0;

  const updateLog = () => {
    if (!log) return;
    log.textContent = `${moves} BEWEGUNG${moves === 1 ? '' : 'EN'}`;
  };

  pucks.forEach((puck) => {
    createDraggable(puck, {
      container: arena,
      containerPadding: 8,
      dragSpeed: 0.92,
      releaseEase: eases.outElastic(1, 0.42),
      onGrab: (self) => {
        animate(self.target, { scale: 1.07, duration: 320, ease: 'outExpo' });
        arena.classList.add('is-grabbed');
      },
      onRelease: (self) => {
        animate(self.target, { scale: 1, duration: 620, ease: 'outElastic' });
        arena.classList.remove('is-grabbed');
        moves += 1;
        updateLog();
      },
    });
  });

  // Eintritt: die Scheiben landen nacheinander.
  if (!reduce) {
    revealOnEnter(arena, pucks, {
      opacity: [0, 1],
      scale: [0.4, 1],
      rotate: [18, 0],
      duration: 1100,
      delay: stagger(120, { from: 'center' }),
      ease: eases.outElastic(1, 0.6),
    });
  }

  revealOnEnter(arena, '.mass__base > *', {
    opacity: [0, 1],
    y: [20, 0],
    duration: 800,
    delay: stagger(90),
    ease: 'outExpo',
  });
}
