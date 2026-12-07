/**
 * A small stand-in for the part of the Ploomes REST API that fields and
 * document templates live in. It reproduces the behaviours that cost me
 * hours in real projects and ended up as rules in a skill:
 *  - PATCH /Fields({Id}) answers 401 even for an administrator: wrong route, not a permission problem;
 *  - PATCH /Fields/{Key} replaces the whole FormulaVariables collection;
 *  - PATCH /DocumentTemplates(id) replaces the whole Pages collection;
 *  - a template saved before the field it shows renders that field blank.
 * Everything else is deliberately left out.
 */

export interface FormulaVariable {
  VariableTypeId: 3;
  FieldKey: string;
  VariableName: string;
  VariableFieldKey: string;
  DefaultValue: string;
  Required: boolean;
  FieldPathId: number;
  IsFieldHideVariable: boolean;
  IsFieldDisableVariable: boolean;
}

export interface QuoteField {
  Id: number;
  Key: string;
  Name: string;
  EntityId: 7;
  TypeId: number;
  InternalFormula?: string;
  FieldHideFormula?: string;
  FormulaVariables: FormulaVariable[];
}

export interface TemplatePage { Id: number; Ordination: number; BodySourceCode: string }
export interface DocumentTemplate { Id: number; Name: string; Pages: TemplatePage[] }

export type Method = 'GET' | 'POST' | 'PATCH' | 'PUT';
export interface HttpReq { method: Method; path: string; body?: unknown }
export interface HttpRes { status: number; body: unknown }
export interface Exchange { seq: number; req: HttpReq; res: HttpRes }

export const KEY_RE = /quote_[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}/g;

/** Deterministic, uuid-shaped keys, so every run of the demo prints the same thing. */
const keyFor = (n: number): string => {
  const hex = (v: number, len: number): string => (v >>> 0).toString(16).toUpperCase().padStart(len, '0').slice(-len);
  const a = Math.imul(n + 7, 2654435761);
  const b = Math.imul(n + 13, 40503);
  return `quote_${hex(a, 8)}-${hex(b, 4)}-4${hex(a >>> 7, 3)}-A${hex(b >>> 3, 3)}-${hex(a ^ b, 8)}${hex(n, 4)}`;
};

export const variable = (fieldKey: string, name: string, refKey: string, hide = false): FormulaVariable => ({
  VariableTypeId: 3, FieldKey: fieldKey, VariableName: `Proposta.${name}`, VariableFieldKey: refKey,
  DefaultValue: '0', Required: false, FieldPathId: 56, IsFieldHideVariable: hide, IsFieldDisableVariable: false,
});

export function seedAccount(): { fields: QuoteField[]; templates: DocumentTemplate[] } {
  const f = (id: number, name: string, typeId: number): QuoteField => ({ Id: id, Key: keyFor(id), Name: name, EntityId: 7, TypeId: typeId, FormulaVariables: [] });
  const subtotal = f(4101, 'Subtotal', 5);
  const discount = f(4102, 'Desconto', 5);
  const kind = f(4103, 'Tipo de venda', 1);
  const total = f(4104, 'Valor total', 5);
  const inputs = [
    f(4105, 'Modalidade de frete', 1),
    f(4106, 'Peso total (t)', 5),
    f(4107, 'Tarifa por tonelada', 5),
    f(4108, 'Frete mínimo', 5),
    f(4109, 'Número de parcelas', 4),
    f(4110, 'Taxa financeira (% a.m.)', 5),
  ];
  total.InternalFormula = '[Proposta.Subtotal] - [Proposta.Desconto]';
  total.FieldHideFormula = '[Proposta.Tipo de venda] == "Interna"';
  total.FormulaVariables = [
    variable(total.Key, 'Subtotal', subtotal.Key),
    variable(total.Key, 'Desconto', discount.Key),
    variable(total.Key, 'Tipo de venda', kind.Key, true),
  ];
  const tag = (k: string): string => `<span data-field-key="${k}"></span>`;
  return {
    fields: [subtotal, discount, kind, total, ...inputs],
    templates: [{
      Id: 31,
      Name: 'Proposta comercial',
      Pages: [
        { Id: 311, Ordination: 0, BodySourceCode: `<section class="capa"><h1>Proposta comercial</h1><p>Validade: 15 dias</p></section>` },
        { Id: 312, Ordination: 1, BodySourceCode: `<table class="condicoes"><tr><td>Subtotal</td><td>${tag(subtotal.Key)}</td></tr><tr><td>Desconto</td><td>${tag(discount.Key)}</td></tr><tr><td>Total</td><td>${tag(total.Key)}</td></tr></table>` },
      ],
    }],
  };
}

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

export class PloomesFieldsApi {
  fields: QuoteField[];
  templates: DocumentTemplate[];
  readonly log: Exchange[] = [];
  /** Template pages that reference a field that did not exist when they were saved. */
  readonly blankRefs: Array<{ pageId: number; key: string }> = [];
  private nextId = 4200;

  constructor() {
    const seed = seedAccount();
    this.fields = seed.fields;
    this.templates = seed.templates;
  }

  handle(req: HttpReq): HttpRes {
    const res = this.route(req);
    this.log.push({ seq: this.log.length + 1, req: clone(req), res: clone(res) });
    return res;
  }

  private route({ method, path, body }: HttpReq): HttpRes {
    const [route] = path.split('?');
    if (method === 'GET' && route === '/Account') return ok({ value: [{ Id: 90210, Name: 'Distribuidora Exemplo (fictícia)' }] });

    if (route === '/Fields' && method === 'GET') return ok({ value: clone(this.fields) });
    if (route === '/Fields' && method === 'POST') {
      const b = body as Partial<QuoteField>;
      if (!b?.Name || !b.TypeId) return err(400, 'Name and TypeId are required');
      const id = this.nextId++;
      const field: QuoteField = { Id: id, Key: keyFor(id), Name: b.Name, EntityId: 7, TypeId: b.TypeId, FormulaVariables: [] };
      this.fields.push(field);
      return { status: 201, body: clone(field) };
    }
    if (/^\/Fields\(\d+\)$/.test(route ?? '')) {
      if (method === 'PUT') return err(405, 'The requested resource does not support http method \'PUT\'.');
      return err(401, 'You do not have permission to access this resource');
    }
    const byKey = /^\/Fields\/(quote_[0-9A-F-]+)$/.exec(route ?? '');
    if (byKey && method === 'PATCH') {
      const field = this.fields.find((f) => f.Key === byKey[1]);
      if (!field) return err(404, 'Field not found');
      const b = body as Partial<QuoteField>;
      if (b.InternalFormula !== undefined) field.InternalFormula = b.InternalFormula;
      if (b.FieldHideFormula !== undefined) field.FieldHideFormula = b.FieldHideFormula;
      // The collection is replaced, never merged.
      if (b.FormulaVariables !== undefined) field.FormulaVariables = clone(b.FormulaVariables);
      return { status: 204, body: null };
    }

    if (route === '/DocumentTemplates' && method === 'GET') {
      const id = Number(/Id\+eq\+(\d+)/.exec(path)?.[1]);
      return ok({ value: clone(this.templates.filter((t) => t.Id === id)) });
    }
    const tpl = /^\/DocumentTemplates\((\d+)\)$/.exec(route ?? '');
    if (tpl && method === 'PATCH') {
      const t = this.templates.find((x) => x.Id === Number(tpl[1]));
      if (!t) return err(404, 'Template not found');
      const pages = (body as { Pages?: TemplatePage[] }).Pages;
      if (!Array.isArray(pages)) return err(400, 'Pages is required');
      t.Pages = clone(pages);
      for (const p of t.Pages) {
        for (const k of p.BodySourceCode.match(KEY_RE) ?? []) {
          if (!this.fields.some((f) => f.Key === k)) this.blankRefs.push({ pageId: p.Id, key: k });
        }
      }
      return { status: 204, body: null };
    }
    return err(404, `No route for ${method} ${route}`);
  }
}

const ok = (body: unknown): HttpRes => ({ status: 200, body });
const err = (status: number, message: string): HttpRes => ({ status, body: { error: { message } } });
