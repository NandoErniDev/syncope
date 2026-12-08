import {
  animate,
  createAnimatable,
  createTimeline,
  set as animeSet,
  splitText,
  stagger,
} from 'animejs';
import { makeTicker, pauseOffscreen, reduce } from '../lib.js';
import { markEntrance } from '../reveal.js';

const TICKER_WORDS = ['BEWEGUNG', 'RHYTHMUS', 'SPANNUNG', 'ZITTERN', 'STILLE'];

const all = (sel) => Array.from(document.querySelectorAll(sel));

export function initHero() {
  const line = document.getElementById('heroLine');
  if (!line) return { play() {} };

  makeTicker(document.getElementById('heroTicker'), TICKER_WORDS);

  const orbit = document.querySelector('.hero__orbit');
  const rules = all('.hero__rules i');
  const eyebrow = document.querySelector('.hero__eyebrow');
  const lede = document.querySelector('.hero__lede');
  const specs = all('.hero__specs > div');
  const magnet = document.querySelector('.hero__base .magnet');
  const ticker = document.querySelector('.ticker--hero');

  let chars = [];
  try {
    const split = splitText(line, { chars: true, words: { wrap: 'clip' } });
    chars = split.chars || [];
  } catch (error) {
    console.warn('[syncope] splitText fehlgeschlagen, Fallback ohne Splitting.', error);
  }

  // Reduzierte Bewegung: keine Startzustände, kein Auftritt, keine Loops.
  if (reduce) return { play() {} };

  // ── Grundzustand (der Vorspann verdeckt ihn) ────────────────
  markEntrance([orbit, eyebrow, lede, magnet, ticker, ...specs, ...chars]);

  if (chars.length) animeSet(chars, { opacity: 0, y: '115%', rotate: 7 });
  animeSet(eyebrow, { opacity: 0, y: 16 });
  animeSet(lede, { opacity: 0, y: 26 });
  animeSet(specs, { opacity: 0, x: -14 });
  animeSet(magnet, { opacity: 0, scale: 0.55 });
  animeSet(ticker, { opacity: 0 });
  animeSet(rules, { scaleY: 0 });
  animeSet(orbit, { opacity: 0, rotate: -18 });

  // ── Endlos-Loops ────────────────────────────────────────────
  const loops = [
    animate('.orbit--dash', {
      rotate: [0, 360],
      duration: 34000,
      loop: true,
      ease: 'linear',
    }),
    animate('#orbitTiltA', {
      rotate: [0, 360],
      duration: 62000,
      loop: true,
      ease: 'linear',
    }),
    animate('#orbitTiltB', {
      rotate: [0, -360],
      duration: 48000,
      loop: true,
      ease: 'linear',
    }),
    animate('#heroTicker', {
      x: ['0%', '-25%'],
      duration: 26000,
      loop: true,
      ease: 'linear',
    }),
    animate('.orbit-core', {
      scale: [1, 2.4, 1],
      opacity: [1, 0.5, 1],
      duration: 3800,
      loop: true,
      ease: 'inOutQuad',
    }),
  ];

  pauseOffscreen(document.getElementById('overture'), loops);

  // ── Parallaxe zum Zeiger ────────────────────────────────────
  if (orbit && window.matchMedia('(pointer: fine)').matches) {
    const orbitMove = createAnimatable(orbit, {
      x: 1400,
      y: 1400,
      rotate: 2400,
      ease: 'out(3)',
    });
    const titleMove = createAnimatable(line, { x: 900, y: 900, ease: 'out(3)' });

    window.addEventListener(
      'mousemove',
      (event) => {
        const nx = event.clientX / window.innerWidth - 0.5;
        const ny = event.clientY / window.innerHeight - 0.5;
        orbitMove.x(nx * 64);
        orbitMove.y(ny * 50);
        orbitMove.rotate(nx * 10);
        titleMove.x(nx * -18);
        titleMove.y(ny * -10);
      },
      { passive: true },
    );
  }

  // ── Auftritt ────────────────────────────────────────────────
  const tl = createTimeline({ autoplay: false, defaults: { ease: 'outExpo' } });

  tl.add(rules, { scaleY: [0, 1], duration: 1100, delay: stagger(70) }, 0);

  if (chars.length) {
    tl.add(
      chars,
      {
        y: ['115%', '0%'],
        rotate: [7, 0],
        opacity: [0, 1],
        duration: 1250,
        delay: stagger(34, { from: 'center' }),
      },
      60,
    );
  } else {
    tl.add(line, { opacity: [0, 1], y: [40, 0], duration: 1200 }, 60);
  }

  tl.add(orbit, { opacity: [0, 0.58], rotate: [-18, 0], duration: 1800 }, 120)
    .add(eyebrow, { opacity: [0, 1], y: [16, 0], duration: 900 }, 260)
    .add(lede, { opacity: [0, 1], y: [26, 0], duration: 1000 }, 520)
    .add(specs, { opacity: [0, 1], x: [-14, 0], duration: 800, delay: stagger(80) }, 640)
    .add(magnet, { opacity: [0, 1], scale: [0.55, 1], duration: 1100 }, 700)
    .add(ticker, { opacity: [0, 1], duration: 900 }, 780);

  return {
    play() {
      tl.play();
    },
  };
}
