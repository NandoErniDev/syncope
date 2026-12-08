/**
 * Shared helpers for the SYNCOPE motion study.
 */

export const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 0 → "000" */
export const pad3 = (n) => String(Math.round(n)).padStart(3, '0');

/** Keep a value inside 0…1, tolerating undefined. */
export const clamp01 = (v) => Math.min(1, Math.max(0, Number(v) || 0));

/**
 * Stops endless loops while their section is out of view. Without this every
 * loop keeps running at the bottom of the page, on the phone battery too.
 */
export function pauseOffscreen(section, animations) {
  const list = animations.filter(Boolean);
  if (!section || !list.length || typeof IntersectionObserver === 'undefined') return;

  const set = (running) => {
    list.forEach((animation) => (running ? animation.play() : animation.pause()));
  };

  new IntersectionObserver(([entry]) => set(entry.isIntersecting), {
    rootMargin: '150px 0px',
  }).observe(section);
}

/**
 * Builds a marquee strip. The content is repeated so that a -25 %
 * translate loops seamlessly.
 */
export function makeTicker(el, words) {
  if (!el) return;
  const unit = words
    .map((word) => `<span class="ticker__item"><b>${word}</b><i>•</i></span>`)
    .join('');
  el.innerHTML = unit.repeat(4);
}
