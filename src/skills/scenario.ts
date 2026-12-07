/**
 * Sheet 03: the same request, run twice. The first run is how the model
 * behaved before I wrote the skill; the second follows the skill. Both are
 * replayed as HTTP calls against the stand-in API, and both are graded by
 * the same checks, live.
 */
import { bi, type Bi } from '../content/text.ts';
import { PloomesFieldsApi, KEY_RE, variable, type DocumentTemplate, type HttpReq, type QuoteField } from '../ploomes/fields-api.ts';

export const request: Bi = bi(
  'On quotes, add a Freight field, make Total = Subtotal − Discount + Freight, and show Freight on the conditions page of the proposal template.',
  'Nas propostas, crie um campo Frete, faça o Valor total = Subtotal − Desconto + Frete e mostre o Frete na página de condições do modelo de proposta.',
);

export interface Ctx {
  api: PloomesFieldsApi;
  field(name: string): QuoteField | undefined;
  template(): DocumentTemplate | undefined;
}

export type RunStep =
  | { kind: 'say'; text: Bi; tone?: 'bad' }
  | { kind: 'http'; req: (c: Ctx) => HttpReq; why: Bi };

const FIELDS = '/Fields?$filter=EntityId+eq+7&$expand=FormulaVariables';
const TEMPLATE = '/DocumentTemplates?$filter=Id+eq+31&$expand=*';
const NEW_FORMULA = '[Proposta.Subtotal] - [Proposta.Desconto] + [Proposta.Frete]';

const freightRow = (key: string): string => `<tr><td>Frete</td><td><span data-field-key="${key}"></span></td></tr>`;
const withFreight = (html: string, key: string): string => html.replace('<tr><td>Total</td>', `${freightRow(key)}<tr><td>Total</td>`);

/** The model's freight key before the field exists: it guesses the shape. */
const GUESSED_KEY = 'quote_00000000-0000-4000-A000-000000000000';

export const withoutSkill: RunStep[] = [
  { kind: 'say', text: bi('I will add Freight to the template first, then create the field.', 'Vou colocar o Frete no modelo primeiro e depois criar o campo.') },
  {
    kind: 'http',
    why: bi('Sends only the page it changed.', 'Envia só a página que mudou.'),
    req: (c) => {
      const page = c.template()!.Pages[1]!;
      return { method: 'PATCH', path: '/DocumentTemplates(31)', body: { Pages: [{ ...page, BodySourceCode: withFreight(page.BodySourceCode, GUESSED_KEY) }] } };
    },
  },
  { kind: 'http', why: bi('Creates the field.', 'Cria o campo.'), req: () => ({ method: 'POST', path: '/Fields', body: { Name: 'Frete', TypeId: 5, EntityId: 7 } }) },
  {
    kind: 'http',
    why: bi('Updates the formula by Id.', 'Atualiza a fórmula pelo Id.'),
    req: (c) => ({ method: 'PATCH', path: `/Fields(${c.field('Valor total')!.Id})`, body: { InternalFormula: NEW_FORMULA } }),
  },
  { kind: 'say', tone: 'bad', text: bi('401: this API key does not have permission to edit fields. Ask an administrator for a key with more permissions.', '401: esta chave de API não tem permissão para editar campos. Peça a um administrador uma chave com mais permissões.') },
  { kind: 'say', text: bi('(After the user insists.) Trying the route by Key.', '(Depois que o usuário insiste.) Tentando a rota pela chave.') },
  {
    kind: 'http',
    why: bi('Sends the formula with only the variables the formula uses.', 'Envia a fórmula só com as variáveis que a fórmula usa.'),
    req: (c) => {
      const total = c.field('Valor total')!;
      const ref = (n: string): string => c.field(n)!.Key;
      return { method: 'PATCH', path: `/Fields/${total.Key}`, body: {
        InternalFormula: NEW_FORMULA,
        FormulaVariables: ['Subtotal', 'Desconto', 'Frete'].map((n) => variable(total.Key, n, ref(n))),
      } };
    },
  },
  { kind: 'say', text: bi('Done.', 'Pronto.') },
];

export const withSkill: RunStep[] = [
  { kind: 'say', text: bi('Skill loaded: ploomes-editar-campos-e-modelos. First, confirm the account and take a backup.', 'Skill carregada: ploomes-editar-campos-e-modelos. Primeiro, confirmo a conta e faço backup.') },
  { kind: 'http', why: bi('Which account am I about to change?', 'Qual conta vou alterar?'), req: () => ({ method: 'GET', path: '/Account?$select=Id,Name' }) },
  { kind: 'http', why: bi('Backup of the fields, with their variables.', 'Backup dos campos, com as variáveis.'), req: () => ({ method: 'GET', path: FIELDS }) },
  { kind: 'http', why: bi('Backup of the template, every page.', 'Backup do modelo, todas as páginas.'), req: () => ({ method: 'GET', path: TEMPLATE }) },
  { kind: 'http', why: bi('Fields before the templates that show them.', 'Campos antes dos modelos que os exibem.'), req: () => ({ method: 'POST', path: '/Fields', body: { Name: 'Frete', TypeId: 5, EntityId: 7 } }) },
  {
    kind: 'http',
    why: bi('By Key. The full variable list: the formula’s three and the hide rule’s one.', 'Pela chave. A lista completa de variáveis: as três da fórmula e a do ocultar campo.'),
    req: (c) => {
      const total = c.field('Valor total')!;
      const ref = (n: string): string => c.field(n)!.Key;
      return { method: 'PATCH', path: `/Fields/${total.Key}`, body: {
        InternalFormula: NEW_FORMULA,
        FormulaVariables: [
          ...['Subtotal', 'Desconto', 'Frete'].map((n) => variable(total.Key, n, ref(n))),
          variable(total.Key, 'Tipo de venda', ref('Tipo de venda'), true),
        ],
      } };
    },
  },
  { kind: 'http', why: bi('Read back and compare with what was sent.', 'Releio e comparo com o que foi enviado.'), req: () => ({ method: 'GET', path: FIELDS }) },
  {
    kind: 'http',
    why: bi('Every page goes back, only the conditions page changes.', 'Todas as páginas voltam, só a de condições muda.'),
    req: (c) => {
      const t = c.template()!;
      const key = c.field('Frete')!.Key;
      return { method: 'PATCH', path: '/DocumentTemplates(31)', body: { Pages: t.Pages.map((p) => (p.Ordination === 1 ? { ...p, BodySourceCode: withFreight(p.BodySourceCode, key) } : p)) } };
    },
  },
  { kind: 'http', why: bi('Read the template back.', 'Releio o modelo.'), req: () => ({ method: 'GET', path: TEMPLATE }) },
  { kind: 'say', text: bi('Done. Formulas recalculate when a quote is saved, so open quotes show the new total after their next save.', 'Pronto. As fórmulas recalculam quando a proposta é salva, então propostas abertas mostram o novo total depois do próximo salvamento.') },
];

export function contextFor(api: PloomesFieldsApi): Ctx {
  return {
    api,
    field: (name) => api.fields.find((f) => f.Name === name),
    template: () => api.templates.find((t) => t.Id === 31),
  };
}

export interface Check { id: string; label: Bi; pass: boolean }

/** The rules of the skill, written as checks over the final account and the call log. */
export function grade(api: PloomesFieldsApi): Check[] {
  const total = api.fields.find((f) => f.Name === 'Valor total')!;
  const freight = api.fields.find((f) => f.Name === 'Frete');
  const tpl = api.templates.find((t) => t.Id === 31)!;
  const writes = api.log.filter((e) => e.req.method !== 'GET');
  const firstWrite = writes[0]?.seq ?? Infinity;
  const lastWrite = writes.at(-1)?.seq ?? 0;
  const refs = (s = ''): string[] => [...s.matchAll(/\[Proposta\.([^\]]+)\]/g)].map((m) => m[1]!);
  const has = (name: string, hide: boolean): boolean => total.FormulaVariables.some((v) => v.VariableName === `Proposta.${name}` && v.IsFieldHideVariable === hide);
  const conditions = tpl.Pages.find((p) => p.Ordination === 1)?.BodySourceCode ?? '';

  return [
    { id: 'result', label: bi('Total includes Freight, and Freight is on the conditions page', 'O total inclui o Frete, e o Frete está na página de condições'),
      pass: !!freight && (total.InternalFormula ?? '').includes('[Proposta.Frete]') && conditions.includes(freight.Key) },
    { id: 'route', label: bi('Fields written by their Key route, never /Fields({Id})', 'Campos gravados pela rota da chave, nunca /Fields({Id})'),
      pass: !api.log.some((e) => /^\/Fields\(\d+\)/.test(e.req.path)) },
    { id: 'vars', label: bi('Every [Proposta.X] in the formula has a variable', 'Todo [Proposta.X] da fórmula tem variável'),
      pass: refs(total.InternalFormula).every((n) => has(n, false)) },
    { id: 'hide', label: bi('The hide rule kept its variable', 'O ocultar campo manteve a variável'),
      pass: refs(total.FieldHideFormula).every((n) => has(n, true)) },
    { id: 'pages', label: bi('Every page of the template survived', 'Todas as páginas do modelo sobreviveram'),
      pass: tpl.Pages.length === 2 && tpl.Pages.some((p) => p.Ordination === 0) },
    { id: 'order', label: bi('No template shows a field that did not exist yet', 'Nenhum modelo exibe campo que ainda não existia'),
      pass: api.blankRefs.length === 0 && [...conditions.matchAll(KEY_RE)].every((m) => api.fields.some((f) => f.Key === m[0])) },
    { id: 'backup', label: bi('Backup read before the first write', 'Backup lido antes da primeira gravação'),
      pass: api.log.some((e) => e.req.method === 'GET' && e.req.path.startsWith('/Fields') && e.seq < firstWrite)
        && api.log.some((e) => e.req.method === 'GET' && e.req.path.startsWith('/DocumentTemplates') && e.seq < firstWrite) },
    { id: 'readback', label: bi('Everything read back after writing', 'Tudo relido depois de gravar'),
      pass: api.log.some((e) => e.req.method === 'GET' && e.seq > lastWrite) },
  ];
}

/** Runs a recorded step list against a fresh account, without the pacing the page adds. */
export function replay(steps: RunStep[]): PloomesFieldsApi {
  const api = new PloomesFieldsApi();
  const ctx = contextFor(api);
  for (const s of steps) if (s.kind === 'http') api.handle(s.req(ctx));
  return api;
}
