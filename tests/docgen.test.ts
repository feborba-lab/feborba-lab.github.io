import { describe, expect, it } from 'vitest';
import { evaluate, parse, round, tokenize, FormulaError } from '../src/formula/engine.ts';
import { render } from '../src/docgen/render.ts';
import { cases } from '../src/docgen/cases.ts';
import { versions } from '../src/docgen/versions.ts';
import { check, evaluateVersion } from '../src/docgen/checks.ts';

const ev = (f: string, scope: Record<string, unknown> = {}) => evaluate(parse(f), scope);

describe('formula engine', () => {
  it('respects precedence and associativity', () => {
    expect(ev('2 + 3 * 4')).toBe(14);
    expect(ev('(2 + 3) * 4')).toBe(20);
    expect(ev('10 - 4 - 3')).toBe(3);
    expect(ev('-2 * 3')).toBe(-6);
    expect(ev('1 + 2 > 2 && 3 <= 3')).toBe(true);
  });

  it('rounds half up despite binary floating point', () => {
    expect(round(1.005, 2)).toBe(1.01);
    expect(round(100.005, 2)).toBe(100.01);
    expect(round(-1.005, 2)).toBe(-1.01);
    expect(ev('ROUND(3 * 33.335, 2)')).toBe(100.01);
  });

  it('reads fields, maps over lists and sums them', () => {
    expect(ev('SUM(lines.total)', { lines: [{ total: 1.5 }, { total: 2 }] })).toBe(3.5);
    expect(ev('IF(tons > 0, total / tons, 0)', { tons: 0, total: 10 })).toBe(0);
  });

  it('explains errors instead of throwing something opaque', () => {
    expect(() => ev('frete + 1', {})).toThrowError(/Unknown field "frete"/);
    expect(() => parse('ROUND(1, 2')).toThrowError(FormulaError);
    expect(() => tokenize('1 # 2')).toThrowError(/Unexpected "#"/);
    expect(() => ev('"a" * 2')).toThrowError(/needs a number/);
  });

  it('cannot reach anything outside its scope', () => {
    expect(() => ev('constructor', {})).toThrowError(/Unknown field/);
    expect(() => ev('EVAL(1)')).toThrowError(/Unknown function/);
  });
});

describe('template', () => {
  it('escapes {{ }} and leaves {{{ }}} raw', () => {
    expect(render('{{ a }}|{{{ a }}}', { a: '<b>' })).toBe('&lt;b&gt;|<b>');
  });
  it('repeats each with the row in scope', () => {
    expect(render('{{#each xs}}[{{ n }}:{{ v | brl }}]{{/each}}', { xs: [{ v: 1234.5 }, { v: 2 }] })).toBe('[1:R$ 1.234,50][2:R$ 2,00]');
  });
});

describe('skill versions against the test set', () => {
  const quotes = cases.map((c) => c.quote);
  it('each version passes more cases than the one before, and v3 passes all', () => {
    expect(versions.map((v) => evaluateVersion(v, quotes).casesPassed)).toEqual([0, 2, 5, 6]);
  });

  it('each case fails the check it was written to catch, in the version that still has that bug', () => {
    const fails = (vi: number, ci: number) => check(versions[vi]!, quotes[ci]!).filter((c) => !c.pass).map((c) => c.id);
    expect(fails(0, 1)).toContain('bounds');
    expect(fails(1, 2)).toEqual(['reconcile']);
    expect(fails(1, 3)).toEqual(['escape']);
    expect(fails(1, 4)).toContain('finite');
    expect(fails(2, 5)).toEqual(['print']);
  });
});

import { library, route, sampleTasks, THRESHOLD } from '../src/skills/library.ts';

describe('skill routing by description', () => {
  it('sends each sample task to the skill written for it, in both languages', () => {
    const expected = ['proposal-documents', 'ploomes-editar-campos-e-modelos', 'invoice-extraction', 'sql-analyst', 'support-answers', 'ticket-triage'];
    for (const lang of ['en', 'pt'] as const) {
      expected.forEach((name, i) => expect(route(sampleTasks[i]![lang])[0]!.skill.name, `${lang}: ${sampleTasks[i]![lang]}`).toBe(name));
    }
  });

  it('loads no skill when nothing matches', () => {
    for (const lang of ['en', 'pt'] as const) expect(route(sampleTasks[6]![lang])[0]!.score).toBeLessThan(THRESHOLD);
  });

  it('every skill has a description short enough to sit in context next to all the others', () => {
    for (const s of library) expect(s.description.length).toBeLessThan(200);
  });
});
