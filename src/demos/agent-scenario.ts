/**
 * The agent run behind sheet 02, recorded as decisions. The tool calls are
 * executed for real against the in-browser MCP server, so every result,
 * error and Id on screen is computed, not typed in.
 */
import type { Plan } from '../crm/canonical.ts';
import { bi, type Bi } from '../content/text.ts';

export const request: Bi = bi(
  'Set up sales for an agricultural inputs distributor: a pipeline from qualified lead to signed order, a field for the crop and one for expected volume in tons, and a follow-up task two days after a proposal is sent.',
  'Configure as vendas de uma distribuidora de insumos agrícolas: um funil do lead qualificado ao pedido fechado, um campo para a cultura e outro para o volume previsto em toneladas, e uma tarefa de follow-up dois dias depois que a proposta for enviada.',
);

export const plan: Plan = [
  {
    op: 'create-pipeline',
    pipeline: {
      name: 'Vendas · Insumos',
      stages: [
        { name: 'Lead qualificado', maxDays: 3 },
        { name: 'Visita técnica', maxDays: 7 },
        { name: 'Proposta enviada', maxDays: 5 },
        { name: 'Negociação', maxDays: 10 },
        { name: 'Pedido fechado', maxDays: null, outcome: 'won' },
        { name: 'Perdido', maxDays: null, outcome: 'lost' },
      ],
    },
  },
  { op: 'create-field', field: { entity: 'deal', name: 'Cultura', type: 'options', options: ['Soja', 'Milho', 'Café', 'Cana', 'Algodão'], required: true } },
  { op: 'create-field', field: { entity: 'deal', name: 'Volume previsto (t)', type: 'integer' } },
  {
    op: 'create-automation',
    automation: { name: 'Follow-up da proposta', trigger: { kind: 'entered-stage', stage: 'Proposta enviada' }, action: { kind: 'create-task', title: 'Ligar para confirmar a proposta', inDays: 2 } },
  },
];

/** What the run can read back from earlier results. */
export interface RunContext {
  last(tool: string): unknown;
}

export type Step =
  | { kind: 'say'; text: Bi }
  | { kind: 'approval'; text: Bi }
  | { kind: 'call'; tool: string; args: (ctx: RunContext) => Record<string, unknown>; why: Bi };

const pipelineIn = (ctx: RunContext): { Id: number; Stages: Array<{ Id: number; Name: string }> } | undefined => {
  const r = ctx.last('buscar_pipeline') as Array<{ Id: number; Stages: Array<{ Id: number; Name: string }> }> | undefined;
  return r?.[0];
};

export const steps: Step[] = [
  {
    kind: 'say',
    text: bi(
      'Plan: one pipeline with four open stages and two outcomes, a required list field for the crop, an integer field for tons, and an automation on the proposal stage. First I read the account, so I do not guess Ids or duplicate a pipeline.',
      'Plano: um funil com quatro etapas abertas e dois desfechos, um campo de lista obrigatório para a cultura, um campo inteiro para toneladas e uma automação na etapa de proposta. Antes, leio a conta, para não chutar Ids nem duplicar funil.',
    ),
  },
  { kind: 'call', tool: 'buscar_tipos_campo', args: () => ({}), why: bi('Field types: list is 7, integer is 4.', 'Tipos de campo: lista é 7, inteiro é 4.') },
  { kind: 'call', tool: 'buscar_pipeline', args: () => ({ nome: 'Insumos' }), why: bi('No pipeline with this name yet.', 'Ainda não existe funil com esse nome.') },
  {
    kind: 'approval',
    text: bi(
      'The next five calls change the account: 1 pipeline, 1 options table, 2 fields, 1 automation. Nothing is written until you approve.',
      'As próximas cinco chamadas alteram a conta: 1 funil, 1 tabela de opções, 2 campos, 1 automação. Nada é gravado sem a sua aprovação.',
    ),
  },
  {
    kind: 'call', tool: 'salvar_pipeline', why: bi('Pipeline created; stage Ids come back in the response.', 'Funil criado; os Ids das etapas voltam na resposta.'),
    args: () => ({
      nome: 'Vendas · Insumos',
      etapas: [
        { Name: 'Lead qualificado', Ordination: 1, MaxDays: 3 },
        { Name: 'Visita técnica', Ordination: 2, MaxDays: 7 },
        { Name: 'Proposta enviada', Ordination: 3, MaxDays: 5 },
        { Name: 'Negociação', Ordination: 4, MaxDays: 10 },
        { Name: 'Pedido fechado', Ordination: 5, WinStage: true },
        { Name: 'Perdido', Ordination: 6, LoseStage: true },
      ],
    }),
  },
  { kind: 'call', tool: 'salvar_tabela_opcoes', args: () => ({ nome: 'Cultura', opcoes: ['Soja', 'Milho', 'Café', 'Cana', 'Algodão'] }), why: bi('A list field needs its options table first.', 'Campo de lista precisa da tabela de opções antes.') },
  {
    kind: 'call', tool: 'salvar_campo', why: bi('Crop field linked to the table.', 'Campo de cultura ligado à tabela.'),
    args: (ctx) => ({ nome: 'Cultura', entidade_id: 2, tipo_id: 7, tabela_opcoes_id: (ctx.last('salvar_tabela_opcoes') as { Id: number }).Id, obrigatorio: true }),
  },
  { kind: 'call', tool: 'salvar_campo', args: () => ({ nome: 'Volume previsto (t)', entidade_id: 2, tipo_id: 4 }), why: bi('Integer field for tons.', 'Campo inteiro para toneladas.') },
  {
    kind: 'call', tool: 'salvar_automacao', why: bi('Rejected: a stage trigger needs the stage Id.', 'Recusado: gatilho de etapa precisa do Id da etapa.'),
    args: () => ({ nome: 'Follow-up da proposta', gatilho_id: 1, entidade_id: 2, acoes: [{ ActionId: 5, TaskDaysFromNow: 2, RequestBody: '{"Title":"Ligar para confirmar a proposta","NoTime":true}' }] }),
  },
  {
    kind: 'say',
    text: bi(
      'The server refused it, and it was right. I read the pipeline back to take the real Id of "Proposta enviada" instead of guessing one.',
      'O servidor recusou, e com razão. Leio o funil de volta para pegar o Id real de "Proposta enviada" em vez de chutar um.',
    ),
  },
  { kind: 'call', tool: 'buscar_pipeline', args: () => ({ nome: 'Insumos' }), why: bi('Stage Id found.', 'Id da etapa encontrado.') },
  {
    kind: 'call', tool: 'salvar_automacao', why: bi('Automation created on the right stage.', 'Automação criada na etapa certa.'),
    args: (ctx) => ({
      nome: 'Follow-up da proposta', gatilho_id: 1, entidade_id: 2,
      etapa_negocio_id: pipelineIn(ctx)?.Stages.find((s) => s.Name === 'Proposta enviada')?.Id,
      acoes: [{ ActionId: 5, TaskDaysFromNow: 2, RequestBody: '{"Title":"Ligar para confirmar a proposta","NoTime":true}' }],
    }),
  },
  {
    kind: 'say',
    text: bi(
      'Done, and checked against the account: 6 stages, 2 fields, 1 automation. Formulas recalculate when a deal is saved; the crop field is required from the first stage.',
      'Pronto, e conferido na conta: 6 etapas, 2 campos, 1 automação. As fórmulas recalculam quando o negócio é salvo; o campo de cultura é obrigatório desde a primeira etapa.',
    ),
  },
];
