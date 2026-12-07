import type { Key } from './i18n.ts';

export type SystemStatus = 'drafting' | 'live';

export interface SystemSheet {
  id: string;
  /** Sheet number in the drawing set: the order a real project meets each system. */
  sheet: number;
  title: Key;
  body: Key;
  /** Delivery phase from the plan. */
  phase: number;
  status: SystemStatus;
}

export const systems: readonly SystemSheet[] = [
  { id: 'map', sheet: 1, title: 'sys.map.title', body: 'sys.map.body', phase: 2, status: 'drafting' },
  { id: 'agent', sheet: 2, title: 'sys.agent.title', body: 'sys.agent.body', phase: 2, status: 'drafting' },
  { id: 'skills', sheet: 3, title: 'sys.skills.title', body: 'sys.skills.body', phase: 3, status: 'drafting' },
  { id: 'multi', sheet: 4, title: 'sys.multi.title', body: 'sys.multi.body', phase: 4, status: 'drafting' },
  { id: 'rag', sheet: 5, title: 'sys.rag.title', body: 'sys.rag.body', phase: 4, status: 'drafting' },
  { id: 'discovery', sheet: 6, title: 'sys.discovery.title', body: 'sys.discovery.body', phase: 4, status: 'drafting' },
  { id: 'injection', sheet: 7, title: 'sys.injection.title', body: 'sys.injection.body', phase: 3, status: 'drafting' },
  { id: 'evals', sheet: 8, title: 'sys.evals.title', body: 'sys.evals.body', phase: 3, status: 'drafting' },
];
