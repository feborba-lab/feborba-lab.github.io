import { describe, expect, it } from 'vitest';
import { PloomesFieldsApi } from '../src/ploomes/fields-api.ts';
import { grade, replay, withSkill, withoutSkill } from '../src/skills/scenario.ts';

describe('stand-in Ploomes fields API', () => {
  it('answers 401 on /Fields({Id}) even though the field exists, and 405 on PUT', () => {
    const api = new PloomesFieldsApi();
    const id = api.fields[0]!.Id;
    expect(api.handle({ method: 'PATCH', path: `/Fields(${id})`, body: {} }).status).toBe(401);
    expect(api.handle({ method: 'PATCH', path: '/Fields(999999)', body: {} }).status).toBe(401);
    expect(api.handle({ method: 'PUT', path: `/Fields(${id})`, body: {} }).status).toBe(405);
  });

  it('replaces FormulaVariables instead of merging them', () => {
    const api = new PloomesFieldsApi();
    const total = api.fields.find((f) => f.Name === 'Valor total')!;
    expect(total.FormulaVariables).toHaveLength(3);
    api.handle({ method: 'PATCH', path: `/Fields/${total.Key}`, body: { FormulaVariables: [] } });
    expect(total.FormulaVariables).toHaveLength(0);
  });

  it('replaces the Pages of a template and remembers references to missing fields', () => {
    const api = new PloomesFieldsApi();
    api.handle({ method: 'PATCH', path: '/DocumentTemplates(31)', body: { Pages: [{ Id: 312, Ordination: 1, BodySourceCode: '<span data-field-key="quote_00000000-0000-4000-A000-000000000000"></span>' }] } });
    expect(api.templates[0]!.Pages).toHaveLength(1);
    expect(api.blankRefs).toHaveLength(1);
  });
});

describe('sheet 03 runs', () => {
  it('the run without the skill fails the rules the skill was written for', () => {
    const failed = grade(replay(withoutSkill)).filter((c) => !c.pass).map((c) => c.id);
    expect(failed).toEqual(['result', 'route', 'vars', 'hide', 'pages', 'order', 'backup', 'readback']);
  });

  it('the run with the skill passes every check', () => {
    expect(grade(replay(withSkill)).filter((c) => !c.pass)).toEqual([]);
  });
});
