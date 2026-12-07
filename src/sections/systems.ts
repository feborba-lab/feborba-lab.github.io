import { t, type Lang } from '../content/i18n.ts';
import { systems } from '../content/systems.ts';

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function renderSystems(lang: Lang): string {
  return systems
    .map((s) => {
      const status = s.status === 'live' ? t(lang, 'sys.status.live') : `${t(lang, 'sys.status.drafting')} · ${t(lang, 'sys.phase')} ${s.phase}`;
      return `<li class="sheet sheet--${s.status}" id="sheet-${s.id}">
        <span class="sheet__no" aria-hidden="true">${String(s.sheet).padStart(2, '0')}</span>
        <div class="sheet__body">
          <h3>${s.status === 'live' ? `<a href="#${s.anchor ?? `demo-${s.id}`}">${esc(t(lang, s.title))}</a>` : esc(t(lang, s.title))}</h3>
          <p>${esc(t(lang, s.body))}</p>
        </div>
        <span class="sheet__status">${esc(status)}</span>
      </li>`;
    })
    .join('');
}
