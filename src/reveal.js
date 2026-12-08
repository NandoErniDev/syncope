import { animate } from 'animejs';
import { reduce } from './lib.js';

/**
 * Markiert Elemente, die einen animierten Startzustand bekommen. Der
 * Notfall-Stil (`body.is-emergency`) setzt darüber alles sichtbar.
 */
export function markEntrance(targets) {
  const list =
    typeof targets === 'string'
      ? document.querySelectorAll(targets)
      : targets instanceof Element
        ? [targets]
        : Array.from(targets || []);

  list.forEach((el) => {
    if (el instanceof Element) el.dataset.entrance = '';
  });
}

/**
 * Spielt eine Animation, sobald `trigger` das Bild betritt — und zwar genau
 * einmal. Wird der Auslöser übersprungen (Anker-Sprung, wiederhergestellte
 * Scrollposition, sehr schnelles Scrollen), wird die Animation sofort
 * abgeschlossen. So bleibt niemals Inhalt unsichtbar zurück.
 */
export function revealOnEnter(trigger, targets, params) {
  const animation = animate(targets, { ...params, autoplay: false });
  markEntrance(targets);

  if (reduce || !trigger) {
    animation.complete();
    return animation;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          animation.play();
          observer.disconnect();
          return;
        }
        if (entry.boundingClientRect.bottom < 0) {
          animation.complete();
          observer.disconnect();
          return;
        }
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0 },
  );

  observer.observe(trigger);
  return animation;
}
