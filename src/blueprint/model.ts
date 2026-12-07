/**
 * The hero drawing as data: boxes, the routes between them and the path an
 * event takes. Kept free of the DOM so its geometry can be tested.
 */
import type { Lang } from '../content/i18n.ts';

export interface Box {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: Record<Lang, string>;
  note?: Record<Lang, string>;
  kind: 'core' | 'module' | 'system' | 'agent' | 'queue';
}

export interface Route {
  from: string;
  to: string;
  /** Orthogonal polyline, absolute coordinates. */
  points: ReadonlyArray<readonly [number, number]>;
  kind: 'data' | 'agent' | 'event';
  label?: Record<Lang, string>;
}

export const VIEW = { w: 1200, h: 660 } as const;

const L = (en: string, pt: string): Record<Lang, string> => ({ en, pt });

const CORE = { x: 400, y: 150, w: 400, h: 330 } as const;
const CELL = { w: 118, h: 68, gap: 13 } as const;

const moduleNames: Array<Record<Lang, string>> = [
  L('Contacts', 'Clientes'),
  L('Deals', 'Negócios'),
  L('Pipelines', 'Funis'),
  L('Quotes', 'Propostas'),
  L('Orders', 'Vendas'),
  L('Documents', 'Documentos'),
  L('Tasks', 'Tarefas'),
  L('Automations', 'Automações'),
  L('Fields', 'Campos'),
];

export const modules: Box[] = moduleNames.map((label, i) => {
  const col = i % 3;
  const row = Math.floor(i / 3);
  const gridW = 3 * CELL.w + 2 * CELL.gap;
  return {
    id: `m${i}`,
    kind: 'module',
    label,
    x: CORE.x + (CORE.w - gridW) / 2 + col * (CELL.w + CELL.gap),
    y: CORE.y + 62 + row * (CELL.h + CELL.gap),
    w: CELL.w,
    h: CELL.h,
  };
});

export const boxes: Box[] = [
  { id: 'crm', kind: 'core', ...CORE, label: L('CRM', 'CRM'), note: L('Ploomes · HubSpot · Salesforce · RD Station', 'Ploomes · HubSpot · Salesforce · RD Station') },
  ...modules,
  { id: 'agent', kind: 'agent', x: 470, y: 22, w: 260, h: 64, label: L('AI agent', 'Agente de IA'), note: L('skills · tests · approval', 'skills · testes · aprovação') },
  { id: 'forms', kind: 'system', x: 60, y: 150, w: 210, h: 64, label: L('Web forms', 'Formulários') },
  { id: 'whats', kind: 'system', x: 60, y: 283, w: 210, h: 64, label: L('WhatsApp', 'WhatsApp') },
  { id: 'mail', kind: 'system', x: 60, y: 416, w: 210, h: 64, label: L('Email', 'E-mail') },
  { id: 'erp', kind: 'system', x: 930, y: 150, w: 210, h: 90, label: L('ERP', 'ERP'), note: L('TOTVS · Omie · Bling · SAP', 'TOTVS · Omie · Bling · SAP') },
  { id: 'bi', kind: 'system', x: 930, y: 390, w: 210, h: 90, label: L('BI', 'BI'), note: L('OData feed', 'feed OData') },
  { id: 'queue', kind: 'queue', x: 440, y: 560, w: 320, h: 64, label: L('Webhook queue', 'Fila de webhooks'), note: L('retry · idempotency key', 'nova tentativa · chave de idempotência') },
];

const mid = (b: Box, side: 'l' | 'r' | 't' | 'b'): readonly [number, number] => {
  switch (side) {
    case 'l': return [b.x, b.y + b.h / 2];
    case 'r': return [b.x + b.w, b.y + b.h / 2];
    case 't': return [b.x + b.w / 2, b.y];
    case 'b': return [b.x + b.w / 2, b.y + b.h];
  }
};

export const byId = (id: string): Box => {
  const b = boxes.find((x) => x.id === id);
  if (!b) throw new Error(`Unknown box ${id}`);
  return b;
};

const crm = byId('crm');

export const routes: Route[] = [
  { from: 'forms', to: 'crm', kind: 'data', points: [mid(byId('forms'), 'r'), [crm.x, mid(byId('forms'), 'r')[1]]] },
  { from: 'whats', to: 'crm', kind: 'data', points: [mid(byId('whats'), 'r'), [crm.x, mid(byId('whats'), 'r')[1]]] },
  { from: 'mail', to: 'crm', kind: 'data', points: [mid(byId('mail'), 'r'), [crm.x, mid(byId('mail'), 'r')[1]]] },
  { from: 'agent', to: 'crm', kind: 'agent', label: L('MCP tools', 'ferramentas MCP'), points: [mid(byId('agent'), 'b'), [600, crm.y]] },
  { from: 'crm', to: 'bi', kind: 'data', points: [[crm.x + crm.w, 435], mid(byId('bi'), 'l')] },
  // The event: a won deal leaves the CRM, waits in the queue, reaches the ERP.
  {
    from: 'crm', to: 'erp', kind: 'event', label: L('deal.won', 'negócio.ganho'),
    points: [
      [600, crm.y + crm.h],
      [600, 560],
    ],
  },
  {
    from: 'queue', to: 'erp', kind: 'event',
    points: [
      mid(byId('queue'), 'r'),
      [870, 592],
      [870, 195],
      mid(byId('erp'), 'l'),
    ],
  },
];

export function overlaps(a: Box, b: Box): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

export function inside(inner: Box, outer: Box): boolean {
  return inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.w <= outer.x + outer.w && inner.y + inner.h <= outer.y + outer.h;
}

export function pathD(points: Route['points']): string {
  return points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
}

export function pathLength(points: Route['points']): number {
  let n = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    n += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  return n;
}
