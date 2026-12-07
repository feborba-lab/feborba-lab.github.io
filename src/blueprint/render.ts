import type { Lang } from '../content/i18n.ts';
import { pathD, wide, compact, type Box, type Layout } from './model.ts';

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function box(b: Box, lang: Lang): string {
  const cx = b.x + b.w / 2;
  if (b.kind === 'core') {
    return `<g class="bp-core" data-id="${b.id}">
      <rect class="draw" pathLength="1" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" />
      <text class="bp-title" x="${b.x + 18}" y="${b.y + 34}">${esc(b.label[lang])}</text>
      ${b.note ? `<text class="bp-note" x="${b.x + b.w - 18}" y="${b.y + 34}" text-anchor="end">${esc(b.note[lang])}</text>` : ''}
    </g>`;
  }
  const labelY = b.note ? b.y + b.h / 2 - 4 : b.y + b.h / 2 + 6;
  const stroke = b.kind === 'queue' ? 'class="fade"' : 'class="draw" pathLength="1"';
  return `<g class="bp-box bp-${b.kind}" data-id="${b.id}">
    <rect ${stroke} x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" />
    <text class="bp-label" x="${cx}" y="${labelY}" text-anchor="middle">${esc(b.label[lang])}</text>
    ${b.note ? `<text class="bp-note" x="${cx}" y="${b.y + b.h / 2 + 18}" text-anchor="middle">${esc(b.note[lang])}</text>` : ''}
  </g>`;
}

function renderLayout(lang: Lang, title: string, layout: Layout, cls: string): string {
  const { view, boxes, routes } = layout;
  const routeSvg = routes
    .map((r, i) => {
      const label = r.label
        ? `<text class="bp-route-label" x="${(r.points[0]![0] + 10)}" y="${(r.points[0]![1] + r.points[1]![1]) / 2 + 4}">${esc(r.label[lang])}</text>`
        : '';
      const stroke = r.kind === 'agent' ? 'class="fade bp-route bp-route-agent"' : `class="draw bp-route bp-route-${r.kind}" pathLength="1"`;
      return `<path id="route-${cls}-${i}" ${stroke} d="${pathD(r.points)}" marker-end="url(#arrow-${r.kind}-${cls})" />${label}`;
    })
    .join('');

  return `<svg class="bp ${cls}" viewBox="0 0 ${view.w} ${view.h}" role="img" aria-labelledby="bp-title-${cls}">
    <title id="bp-title-${cls}">${esc(title)}</title>
    <defs>
      ${(['data', 'agent', 'event'] as const)
        .map(
          (k) => `<marker id="arrow-${k}-${cls}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path class="bp-arrow bp-arrow-${k}" d="M0 0 L10 5 L0 10 z"/></marker>`,
        )
        .join('')}
    </defs>
    ${routeSvg}
    ${boxes.map((b) => box(b, lang)).join('')}
    <circle class="bp-pulse bp-pulse-agent" r="6" cx="-20" cy="-20" />
    <circle class="bp-pulse bp-pulse-event" r="6" cx="-20" cy="-20" />
  </svg>`;
}

/** Both layouts; CSS shows the one that fits the screen. */
export function renderHeroDrawing(lang: Lang, title: string): string {
  return renderLayout(lang, title, wide, 'bp--wide') + renderLayout(lang, title, compact, 'bp--compact');
}
