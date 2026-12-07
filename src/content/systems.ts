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
  /** Where the index links to, when the sheet's first section is not demo-{id}. */
  anchor?: string;
}

export const systems: readonly SystemSheet[] = [
  { id: 'enterprise', sheet: 1, title: 'sys.enterprise.title', body: 'sys.enterprise.body', phase: 2, status: 'live', anchor: 'demo-map' },
  { id: 'skills', sheet: 2, title: 'sys.skills.title', body: 'sys.skills.body', phase: 3, status: 'live' },
  { id: 'documents', sheet: 3, title: 'sys.documents.title', body: 'sys.documents.body', phase: 4, status: 'live' },
  { id: 'support', sheet: 4, title: 'sys.support.title', body: 'sys.support.body', phase: 4, status: 'drafting' },
  { id: 'analyst', sheet: 5, title: 'sys.analyst.title', body: 'sys.analyst.body', phase: 4, status: 'drafting' },
  { id: 'triage', sheet: 6, title: 'sys.triage.title', body: 'sys.triage.body', phase: 4, status: 'drafting' },
  { id: 'team', sheet: 7, title: 'sys.team.title', body: 'sys.team.body', phase: 4, status: 'drafting' },
  { id: 'injection', sheet: 8, title: 'sys.injection.title', body: 'sys.injection.body', phase: 3, status: 'live' },
  { id: 'evals', sheet: 9, title: 'sys.evals.title', body: 'sys.evals.body', phase: 3, status: 'live' },
];
