import { animate, stagger } from 'animejs';
import { pauseOffscreen, reduce } from '../lib.js';
import { revealOnEnter } from '../reveal.js';

/**
 * 04 · Chorus — sechs Kacheln, sechs Endlosschleifen,
 * ein einziger Scrollimpuls für den Auftritt.
 */
export function initChorus() {
  const grid = document.getElementById('chorusGrid');
  if (!grid) return;

  const tiles = Array.from(grid.querySelectorAll('.tile'));

  revealOnEnter(grid, tiles, {
    opacity: [0, 1],
    y: [56, 0],
    rotateX: [-16, 0],
    duration: 1000,
    delay: stagger(80),
    ease: 'outExpo',
  });

  if (reduce) return;

  const loops = [
    // 01 — Balken atmen, jeder in seinem eigenen Tempo.
    animate('.art-bars i', {
      scaleY: [0.18, 1],
      duration: (el, index) => 620 + index * 115,
      loop: true,
      alternate: true,
      ease: 'inOutQuad',
    }),

    // 02 — Quadrat dreht sich.
    animate('.art-spin i', {
      rotate: [0, 360],
      duration: 6200,
      loop: true,
      ease: 'linear',
    }),

    // 03 — Ringe laufen nach außen aus, jeder etwas langsamer.
    animate('.art-pulse i', {
      scale: [0.66, 1.28],
      opacity: [0.9, 0.05],
      duration: (el, index) => 2300 + index * 420,
      loop: true,
      ease: 'inOutQuad',
    }),

    // 04 — ein Block wandert über die Linie.
    animate('.art-sweep i', {
      x: ['-110%', '330%'],
      duration: 2400,
      loop: true,
      ease: 'inOutQuart',
    }),

    // 05 — zwei Ringe gegenläufig.
    animate('.art-ring i:first-child', {
      rotate: [0, 360],
      duration: 12000,
      loop: true,
      ease: 'linear',
    }),
    animate('.art-ring i:last-child', {
      rotate: [0, -360],
      duration: 7000,
      loop: true,
      ease: 'linear',
    }),

    // 06 — drei Ebenen verschieben sich gegeneinander.
    animate('.art-glitch i', {
      x: [-9, 9],
      y: [-6, 6],
      duration: 1400,
      delay: stagger(180),
      loop: true,
      alternate: true,
      ease: 'inOutQuad',
    }),
  ];

  pauseOffscreen(document.getElementById('chorus'), loops);
}
