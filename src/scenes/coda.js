import {
  animate,
  createTimeline,
  scrambleText,
  set as animeSet,
  splitText,
  stagger,
} from 'animejs';
import { makeTicker, pauseOffscreen, reduce } from '../lib.js';
import { revealOnEnter } from '../reveal.js';

const FOOTER_WORDS = ['SYNCOPE', 'ANIME.JS', 'KEINE BILDER', 'NUR BEWEGUNG'];

/**
 * 05 · Coda — Schlussbild, Scramble-Zeile und der Neustart.
 */
export function initCoda() {
  const section = document.getElementById('coda');
  const title = document.getElementById('codaTitle');
  const line = document.getElementById('codaLine');
  const replay = document.getElementById('replayBtn');
  if (!section || !title) return;

  const footerTicker = document.getElementById('footerTicker');
  makeTicker(footerTicker, FOOTER_WORDS);

  if (footerTicker && !reduce) {
    const footerLoop = animate(footerTicker, {
      x: ['0%', '-25%'],
      duration: 30000,
      loop: true,
      ease: 'linear',
    });
    pauseOffscreen(section, [footerLoop]);
  }

  let chars = [];
  try {
    const split = splitText(title, { chars: true, words: { wrap: 'clip' } });
    chars = split.chars || [];
  } catch (error) {
    console.warn('[syncope] splitText für die Coda fehlgeschlagen.', error);
  }

  if (chars.length) {
    animeSet(chars, { opacity: 0, y: '115%', rotate: 6 });
    revealOnEnter(section, chars, {
      y: ['115%', '0%'],
      rotate: [6, 0],
      opacity: [0, 1],
      duration: 1100,
      delay: stagger(44, { from: 'center' }),
      ease: 'outExpo',
    });
  }

  // Die Scramble-Zeile hat keinen versteckten Startzustand: sie bleibt
  // lesbar, auch wenn jemand die Sektion direkt überspringt.
  if (line && !reduce) {
    const scrambleObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          scrambleObserver.disconnect();
          try {
            animate(line, {
              innerHTML: scrambleText({
                duration: 1400,
                chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ!?/\\—',
              }),
            });
          } catch (error) {
            console.warn('[syncope] scrambleText nicht verfügbar.', error);
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    scrambleObserver.observe(section);
  }

  revealOnEnter(section, '.coda__inner .idx, .magnet--coda', {
    opacity: [0, 1],
    y: [24, 0],
    duration: 900,
    delay: stagger(110),
    ease: 'outExpo',
  });

  // ── Neustart: Vorhang fällt, Seite lädt neu ────────────────
  replay?.addEventListener('click', () => {
    const preloader = document.getElementById('preloader');
    if (!preloader) {
      window.location.reload();
      return;
    }

    const curtains = Array.from(preloader.querySelectorAll('.preloader__curtains i'));
    const body = preloader.querySelector('.preloader__body');

    preloader.classList.remove('is-gone');
    animeSet(curtains, { y: '-101%' });
    animeSet(body, { opacity: 0 });

    createTimeline()
      .add(curtains, {
        y: ['-101%', '0%'],
        duration: 720,
        delay: stagger(55),
        ease: 'inOutQuint',
      })
      .call(() => window.location.reload(), 950);
  });
}
