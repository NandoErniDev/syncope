import {
  animate,
  createDrawable,
  createMotionPath,
  onScroll,
  stagger,
} from 'animejs';
import { pauseOffscreen, reduce } from '../lib.js';

const NS = 'http://www.w3.org/2000/svg';
const CX = 500;
const CY = 500;

const node = (tag, attrs) => {
  const el = document.createElementNS(NS, tag);
  for (const key in attrs) el.setAttribute(key, String(attrs[key]));
  return el;
};

const ring = (r) =>
  `M ${CX} ${CY - r} A ${r} ${r} 0 1 1 ${CX} ${CY + r} A ${r} ${r} 0 1 1 ${CX} ${CY - r}`;

/** Builds the generative line figure for movement 02. */
function buildFigure(svg) {
  const fragment = document.createDocumentFragment();

  // Zwei Ringe, aus je zwei Bögen zusammengesetzt.
  fragment.appendChild(node('path', { d: ring(472), class: 'chroma-line' }));
  fragment.appendChild(node('path', { d: ring(296), class: 'chroma-line' }));

  // 72 radiale Striche, jeder sechste länger.
  for (let i = 0; i < 72; i += 1) {
    const angle = (i / 72) * Math.PI * 2 - Math.PI / 2;
    const inner = i % 6 === 0 ? 396 : 428;
    const outer = 468;
    const x1 = CX + Math.cos(angle) * inner;
    const y1 = CY + Math.sin(angle) * inner;
    const x2 = CX + Math.cos(angle) * outer;
    const y2 = CY + Math.sin(angle) * outer;
    fragment.appendChild(
      node('path', {
        d: `M ${x1.toFixed(2)} ${y1.toFixed(2)} L ${x2.toFixed(2)} ${y2.toFixed(2)}`,
        class: 'chroma-tick',
      }),
    );
  }

  // Welle quer durch die Figur.
  let wave = '';
  for (let x = 90; x <= 910; x += 10) {
    const y = CY + Math.sin(((x - 90) / 820) * Math.PI * 3) * 74;
    wave += `${x === 90 ? 'M' : 'L'} ${x} ${y.toFixed(2)} `;
  }
  fragment.appendChild(node('path', { d: wave.trim(), class: 'chroma-line' }));

  // Zweite Welle, gegenläufig, in Signalrot.
  let wave2 = '';
  for (let x = 90; x <= 910; x += 10) {
    const y = CY + Math.sin(((x - 90) / 820) * Math.PI * 2 + 1.4) * 132;
    wave2 += `${x === 90 ? 'M' : 'L'} ${x} ${y.toFixed(2)} `;
  }
  fragment.appendChild(node('path', { d: wave2.trim(), class: 'chroma-line chroma-line--accent' }));

  // Waagerechte und senkrechte Achse.
  fragment.appendChild(
    node('path', { d: 'M 90 500 L 910 500', class: 'chroma-tick' }),
  );

  // Unsichtbare Bahn für den umlaufenden Punkt.
  const guide = node('path', {
    d: ring(344),
    id: 'chromaGuide',
    fill: 'none',
    stroke: 'none',
  });
  fragment.appendChild(guide);

  // Der Punkt selbst sitzt bei 0/0 und wird auf die Bahn gesetzt.
  const dotGroup = node('g', { id: 'chromaDot' });
  dotGroup.appendChild(node('circle', { cx: 0, cy: 0, r: 9, class: 'chroma-dot' }));
  dotGroup.appendChild(
    node('circle', { cx: 0, cy: 0, r: 22, class: 'chroma-dot', opacity: 0.18 }),
  );
  fragment.appendChild(dotGroup);

  svg.appendChild(fragment);
}

/**
 * 02 · Chroma — SVG-Linien, die sich beim Scrollen selbst zeichnen,
 * dazu ein Punkt auf einer Bewegungsspur und getrennte Farbkanäle.
 */
export function initChroma() {
  const svg = document.getElementById('chromaSvg');
  const section = document.getElementById('chroma');
  if (!svg || !section) return;

  buildFigure(svg);

  const observer = {
    target: section,
    enter: '88%',
    leave: '30%',
    sync: 0.65,
  };

  const lines = createDrawable('.chroma-line');
  const ticks = createDrawable('.chroma-tick');

  // Reduzierte Bewegung: die Figur steht fertig gezeichnet da.
  if (reduce) {
    animate(lines, { draw: '0 1', duration: 1 });
    animate(ticks, { draw: '0 1', duration: 1 });
    return;
  }

  animate(lines, {
    draw: ['0 0', '0 1'],
    duration: 2400,
    delay: stagger(160),
    ease: 'inOutQuart',
    autoplay: onScroll({ ...observer }),
  });

  animate(ticks, {
    draw: ['0 0', '0 1'],
    duration: 1200,
    delay: stagger(7, { from: 'center' }),
    ease: 'inOutQuad',
    autoplay: onScroll({ ...observer }),
  });

  // Umlaufender Punkt auf der Kreisspur.
  const dot = animate('#chromaDot', {
    ...createMotionPath('#chromaGuide'),
    duration: 16000,
    loop: true,
    ease: 'linear',
  });

  pauseOffscreen(section, [dot]);

  // Farbkanäle driften beim Scrollen auseinander.
  [
    ['.chroma__word--c', [-11, 6]],
    ['.chroma__word--m', [11, -6]],
  ].forEach(([selector, x]) => {
    animate(selector, {
      x,
      ease: 'linear',
      autoplay: onScroll({
        target: section,
        enter: 'start 80%',
        leave: 'end 30%',
        sync: true,
      }),
    });
  });
}
