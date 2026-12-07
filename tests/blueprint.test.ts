import { describe, expect, it } from 'vitest';
import { byIdIn, compact, inside, modules, overlaps, wide } from '../src/blueprint/model.ts';
import { pointAt } from '../src/blueprint/animate.ts';
import { renderHeroDrawing } from '../src/blueprint/render.ts';

describe.each([['wide', wide], ['compact', compact]] as const)('hero drawing geometry, %s layout', (_name, layout) => {
  const { view, boxes: all, routes: lines } = layout;
  const outer = all.filter((b) => b.kind !== 'module');
  const mods = all.filter((b) => b.kind === 'module');
  const find = (id: string) => byIdIn(layout, id);

  it('keeps every box inside the sheet', () => {
    for (const b of all) {
      expect(b.x >= 0 && b.y >= 0 && b.x + b.w <= view.w && b.y + b.h <= view.h, b.id).toBe(true);
    }
  });

  it('places the modules inside the CRM without touching each other', () => {
    const crm = find('crm');
    expect(mods.length).toBe(modules.length);
    for (const m of mods) expect(inside(m, crm), m.id).toBe(true);
    for (let i = 0; i < mods.length; i++)
      for (let j = i + 1; j < mods.length; j++) expect(overlaps(mods[i]!, mods[j]!)).toBe(false);
  });

  it('keeps the outer systems apart', () => {
    for (let i = 0; i < outer.length; i++)
      for (let j = i + 1; j < outer.length; j++)
        expect(overlaps(outer[i]!, outer[j]!), `${outer[i]!.id} × ${outer[j]!.id}`).toBe(false);
  });

  it('draws routes only between boxes that exist, with straight segments', () => {
    expect(lines.filter((r) => r.kind === 'agent').length).toBe(1);
    expect(lines.filter((r) => r.kind === 'event').length).toBe(2);
    for (const r of lines) {
      expect(() => find(r.from)).not.toThrow();
      expect(() => find(r.to)).not.toThrow();
      for (let i = 1; i < r.points.length; i++) {
        const [a, b] = [r.points[i - 1]!, r.points[i]!];
        expect(a[0] === b[0] || a[1] === b[1], `${r.from}→${r.to} segment ${i}`).toBe(true);
      }
    }
  });

  it('routes never cut through a box they do not connect', () => {
    for (const r of lines) {
      for (const b of outer) {
        if (b.id === r.from || b.id === r.to || b.id === 'queue') continue;
        for (let i = 1; i < r.points.length; i++) {
          const [a, c] = [r.points[i - 1]!, r.points[i]!];
          const seg = { x: Math.min(a[0], c[0]), y: Math.min(a[1], c[1]), w: Math.abs(c[0] - a[0]) || 0.1, h: Math.abs(c[1] - a[1]) || 0.1 };
          const shrunk = { x: b.x + 1, y: b.y + 1, w: b.w - 2, h: b.h - 2 };
          expect(seg.x < shrunk.x + shrunk.w && shrunk.x < seg.x + seg.w && seg.y < shrunk.y + shrunk.h && shrunk.y < seg.y + seg.h, `${r.from}→${r.to} hits ${b.id}`).toBe(false);
        }
      }
    }
  });
});

describe('hero drawing', () => {
  it('walks a polyline end to end', () => {
    const pts = [[0, 0], [10, 0], [10, 10]] as const;
    expect(pointAt(pts, 0)).toEqual([0, 0]);
    expect(pointAt(pts, 15)).toEqual([10, 5]);
    expect(pointAt(pts, 99)).toEqual([10, 10]);
  });

  it('renders both languages and escapes text', () => {
    expect(renderHeroDrawing('en', 'a < b')).toContain('a &lt; b');
    expect(renderHeroDrawing('pt', 'x')).toContain('Negócios');
  });
});

describe('two drawings, one page', () => {
  it('ships both layouts with ids that do not collide', () => {
    const html = renderHeroDrawing('en', 'x');
    expect(html).toContain('bp--wide');
    expect(html).toContain('bp--compact');
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
