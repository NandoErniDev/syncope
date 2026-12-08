import { createAnimatable } from 'animejs';

/** Ein weich nachlaufender Zeiger mit kontextueller Beschriftung. */
export function initCursor() {
  const el = document.getElementById('cursor');
  const label = document.getElementById('cursorLabel');
  if (!el || window.matchMedia('(pointer: coarse)').matches) return;

  document.body.classList.add('has-cursor');

  const move = createAnimatable(el, { x: 260, y: 260, ease: 'out(3)' });
  let alive = false;

  window.addEventListener(
    'mousemove',
    (event) => {
      move.x(event.clientX);
      move.y(event.clientY);
      if (!alive) {
        alive = true;
        el.classList.add('is-live');
      }
    },
    { passive: true },
  );

  const clear = () => {
    el.classList.remove('is-hover');
    if (label) label.textContent = '';
  };

  document.addEventListener('mouseover', (event) => {
    const hit = event.target.closest?.('a, button, .puck, [data-cursor]');
    if (!hit) return clear();
    el.classList.add('is-hover');
    if (label) label.textContent = hit.dataset.cursor || '';
  });

  document.addEventListener('mouseleave', clear);
  window.addEventListener('scroll', clear, { passive: true });
}

/** Buttons, die dem Zeiger ein Stück entgegenkommen. */
export function initMagnets() {
  document.querySelectorAll('[data-magnet]').forEach((el) => {
    const pull = createAnimatable(el, { x: 520, y: 520, ease: 'out(3)' });

    el.addEventListener('mousemove', (event) => {
      const rect = el.getBoundingClientRect();
      const nx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const ny = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      pull.x(nx * 13);
      pull.y(ny * 13);
    });

    el.addEventListener('mouseleave', () => {
      pull.x(0);
      pull.y(0);
    });
  });
}

/** Satz-Navigation, Cursor-Thema und die Farbe der festen Kopfzeile. */
export function initRail() {
  const sections = Array.from(document.querySelectorAll('[data-section]'));
  const cursor = document.getElementById('cursor');
  const items = new Map(
    Array.from(document.querySelectorAll('.rail__item')).map((el) => [el.dataset.rail, el]),
  );

  const toneOf = (section) => {
    if (!section) return 'void';
    if (section.classList.contains('movement--coda')) return 'acid';
    return section.classList.contains('on-light') ? 'bone' : 'void';
  };

  const apply = (id) => {
    items.forEach((el, key) => {
      const active = key === id;
      el.classList.toggle('is-active', active);
      // Damit Screenreader den aktuellen Satz ansagen können.
      if (active) el.setAttribute('aria-current', 'true');
      else el.removeAttribute('aria-current');
    });
    const target = document.getElementById(id);
    const light = Boolean(target && target.classList.contains('on-light'));
    document.body.classList.toggle('is-light', light);
    cursor?.classList.toggle('is-light', light);
  };

  // Die Kopfzeile folgt der Sektion, die wirklich unter ihr liegt — nicht der
  // Sektion in der Bildmitte. Sonst kippt der Schleier an Sektionsgrenzen.
  let frame = 0;
  const syncHeader = () => {
    frame = 0;
    // Genau auf der Zeile der Wortmarke messen — dort muss der Text lesbar sein.
    const y = Math.min(26, window.innerHeight * 0.05);
    const x = window.innerWidth * 0.5;
    const stack = document.elementsFromPoint
      ? document.elementsFromPoint(x, y)
      : [document.elementFromPoint(x, y)];
    const section = stack
      .map((node) => node && node.closest && node.closest('[data-section]'))
      .find(Boolean);

    const next = toneOf(section);
    // Nur schreiben, wenn sich wirklich etwas ändert — sonst startet der
    // Farbübergang der Kopfzeile bei jedem Scrollframe neu.
    if (next !== document.body.dataset.bg) document.body.dataset.bg = next;
  };

  const scheduleHeader = () => {
    if (!frame) frame = requestAnimationFrame(syncHeader);
  };

  apply('overture');
  syncHeader();

  window.addEventListener('scroll', scheduleHeader, { passive: true });
  window.addEventListener('resize', scheduleHeader);

  if (!sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) apply(entry.target.dataset.section);
      });
    },
    { rootMargin: '-46% 0px -46% 0px', threshold: 0 },
  );

  sections.forEach((section) => observer.observe(section));
}
