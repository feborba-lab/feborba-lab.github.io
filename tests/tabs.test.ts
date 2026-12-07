import { describe, expect, it } from 'vitest';
import { panelForHash, renderTabs, tabs } from '../src/sections/tabs.ts';
import { systems } from '../src/content/systems.ts';

describe('sheet tabs', () => {
  it('marks exactly one tab as selected and keeps it in the tab order', () => {
    const html = renderTabs('en', 'skills');
    expect(html.match(/aria-selected="true"/g)?.length).toBe(1);
    expect(html).toMatch(/id="tab-skills"[^>]*aria-selected="true" tabindex="0"/);
    expect(html.match(/tabindex="-1"/g)?.length).toBe(tabs.length - 1);
  });

  it('translates the names', () => {
    expect(renderTabs('pt', 'overview')).toContain('Sistemas de negócio');
    expect(renderTabs('en', 'overview')).toContain('Business systems');
  });

  it('numbers each tab like the sheet it opens', () => {
    for (const s of systems.filter((x) => x.status === 'live')) {
      const no = String(s.sheet).padStart(2, '0');
      expect(tabs.some((t) => t.no === no), `sheet ${no}`).toBe(true);
    }
  });

  it('finds the panel for a panel hash, an inner anchor, or nothing', () => {
    const inner = { closest: () => ({ dataset: { panel: 'enterprise' } }) } as unknown as Element;
    const find = (id: string): Element | null => (id === 'demo-map' ? inner : null);
    expect(panelForHash('', find)).toBe('overview');
    expect(panelForHash('#panel-evals', find)).toBe('evals');
    expect(panelForHash('#demo-map', find)).toBe('enterprise');
    expect(panelForHash('#nope', find)).toBe('overview');
    expect(panelForHash('#panel-nope', find)).toBe('overview');
  });
});
