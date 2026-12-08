import { animate, createTimer, createTimeline, stagger } from 'animejs';

const WORDS = ['BEWEGUNG', 'RHYTHMUS', 'STÖRUNG', 'STILLE'];

/**
 * The title sequence: a counter, a rotating word, then four bone
 * curtains lift away from the hero.
 */
export function runPreloader({ onReveal, onDone } = {}) {
  const root = document.getElementById('preloader');
  if (!root) {
    onReveal?.();
    onDone?.();
    return;
  }

  const body = root.querySelector('.preloader__body');
  const count = document.getElementById('loaderCount');
  const pct = document.getElementById('loaderPct');
  const bar = document.getElementById('loaderBar');
  const word = document.getElementById('loaderWord');
  const curtains = Array.from(root.querySelectorAll('.preloader__curtains i'));

  const counter = { value: 0 };
  let lastWord = -1;

  const wordTimer = createTimer({
    duration: 2800,
    loop: true,
    onUpdate: (self) => {
      const index = Math.floor(self.iterationCurrentTime / 700) % WORDS.length;
      if (index === lastWord) return;
      lastWord = index;
      word.textContent = WORDS[index];
      animate(word, {
        opacity: [0.1, 0.55],
        x: [-10, 0],
        duration: 420,
        ease: 'outExpo',
      });
    },
  });

  const tl = createTimeline({ defaults: { ease: 'outQuad' } });

  tl.add(
    counter,
    {
      value: 100,
      duration: 1650,
      ease: 'inOutQuart',
      onUpdate: () => {
        const v = Math.round(counter.value);
        count.textContent = String(v).padStart(3, '0');
        pct.textContent = `${v} %`;
      },
    },
    0,
  )
    .add(bar, { scaleX: [0, 1], duration: 1650, ease: 'inOutQuart' }, 0)
    .add(body, { opacity: [1, 0], duration: 460, ease: 'outQuad' }, 1720)
    .call(
      () => {
        onReveal?.();
      },
      1820,
    )
    .add(
      curtains,
      {
        y: ['0%', '-101%'],
        duration: 1000,
        ease: 'inOutQuint',
        delay: stagger(65),
      },
      1780,
    )
    .call(
      () => {
        wordTimer.pause();
        root.classList.add('is-gone');
        onDone?.();
      },
      2900,
    );

  return tl;
}
