import { t, type Key, type Lang } from '../content/i18n.ts';

export interface Tab { id: string; no: string; label: Key }

/** One tab per sheet of the drawing set. The numbers match the sheet index. */
export const tabs: readonly Tab[] = [
  { id: 'overview', no: '00', label: 'tab.overview' },
  { id: 'enterprise', no: '01', label: 'tab.enterprise' },
  { id: 'skills', no: '02', label: 'tab.skills' },
  { id: 'documents', no: '03', label: 'tab.documents' },
  { id: 'support', no: '04', label: 'tab.support' },
  { id: 'analyst', no: '05', label: 'tab.analyst' },
  { id: 'triage', no: '06', label: 'tab.triage' },
  { id: 'team', no: '07', label: 'tab.team' },
  { id: 'injection', no: '08', label: 'tab.injection' },
  { id: 'evals', no: '09', label: 'tab.evals' },
  { id: 'about', no: '', label: 'tab.about' },
];

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function renderTabs(lang: Lang, active: string): string {
  return tabs
    .map((tab) => {
      const on = tab.id === active;
      return `<a class="tab" role="tab" id="tab-${tab.id}" href="#panel-${tab.id}" aria-controls="panel-${tab.id}" aria-selected="${on}" tabindex="${on ? 0 : -1}"><span class="tab__no">${tab.no}</span><span class="tab__name">${esc(t(lang, tab.label))}</span></a>`;
    })
    .join('');
}

/** The panel a URL hash points at: a panel id, or any element inside a panel. */
export function panelForHash(hash: string, find: (id: string) => Element | null): string {
  const id = decodeURIComponent(hash.replace(/^#/, ''));
  if (!id) return tabs[0]!.id;
  const direct = id.startsWith('panel-') ? id.slice(6) : null;
  if (direct && tabs.some((tab) => tab.id === direct)) return direct;
  const el = find(id);
  const panel = el?.closest<HTMLElement>('[data-panel]');
  return panel?.dataset.panel ?? tabs[0]!.id;
}
