/**
 * An MCP server that runs in the browser, modelled on the Ploomes connector I
 * use in production: same tool names, same argument names, same rules (for
 * example, a stage trigger needs the stage Id). It answers JSON-RPC 2.0
 * `tools/list` and `tools/call` and keeps a fictional account in memory.
 */

export interface JsonSchema {
  type: 'object';
  properties: Record<string, { type: 'string' | 'integer' | 'boolean' | 'array' | 'object'; description?: string }>;
  required: string[];
}

export interface ToolDef {
  name: string;
  description: string;
  inputSchema: JsonSchema;
  /** Tools that change the account wait for a person's approval. */
  writes: boolean;
}

export interface RpcRequest {
  jsonrpc: '2.0';
  id: number;
  method: 'tools/list' | 'tools/call';
  params?: { name: string; arguments: Record<string, unknown> };
}

export interface RpcResponse {
  jsonrpc: '2.0';
  id: number;
  result?: { tools?: Omit<ToolDef, 'writes'>[]; content?: Array<{ type: 'text'; text: string }>; isError?: boolean };
  error?: { code: number; message: string };
}

interface Stage { Id: number; Name: string; Ordination: number; MaxDays: number | null; WinStage: boolean; LoseStage: boolean }
interface Pipeline { Id: number; Name: string; Stages: Stage[] }
interface Field { Id: number; Key: string; Name: string; EntityId: number; TypeId: number; OptionsTableId?: number; Required: boolean }
interface OptionsTable { Id: number; Name: string; Options: Array<{ Id: number; Name: string }> }
interface Automation { Id: number; Name: string; TriggerId: number; EntityId: number; TriggerDealStageId?: number; Actions: unknown[] }

export interface Account {
  name: string;
  pipelines: Pipeline[];
  fields: Field[];
  optionsTables: OptionsTable[];
  automations: Automation[];
}

export const fieldTypes = [
  { Id: 1, Name: 'Texto simples', NativeType: 'String' },
  { Id: 2, Name: 'Texto multilinha', NativeType: 'BigString' },
  { Id: 4, Name: 'Número inteiro', NativeType: 'Integer' },
  { Id: 5, Name: 'Moeda', NativeType: 'Decimal' },
  { Id: 7, Name: 'Lista de opções', NativeType: 'Integer' },
  { Id: 8, Name: 'Data', NativeType: 'DateTime' },
  { Id: 10, Name: 'Sim/Não', NativeType: 'Boolean' },
  { Id: 13, Name: 'Porcentagem', NativeType: 'Decimal' },
];

const STAGE_TRIGGERS = new Set([1, 2, 3, 4, 25]);

export const tools: ToolDef[] = [
  {
    name: 'buscar_tipos_campo', writes: false,
    description: 'Lista os tipos de campo personalizado (TypeId).',
    inputSchema: { type: 'object', properties: {}, required: [] },
  },
  {
    name: 'buscar_pipeline', writes: false,
    description: 'Lista funis com as etapas e seus Ids. Filtra por nome quando informado.',
    inputSchema: { type: 'object', properties: { nome: { type: 'string' } }, required: [] },
  },
  {
    name: 'salvar_pipeline', writes: true,
    description: 'Cria um funil com as etapas (Name, Ordination, MaxDays, WinStage, LoseStage).',
    inputSchema: { type: 'object', properties: { nome: { type: 'string' }, etapas: { type: 'array' } }, required: ['nome', 'etapas'] },
  },
  {
    name: 'salvar_tabela_opcoes', writes: true,
    description: 'Cria uma tabela de opções para campos de lista (TypeId 7).',
    inputSchema: { type: 'object', properties: { nome: { type: 'string' }, opcoes: { type: 'array' } }, required: ['nome', 'opcoes'] },
  },
  {
    name: 'salvar_campo', writes: true,
    description: 'Cria um campo personalizado. Lista (TypeId 7) exige tabela_opcoes_id.',
    inputSchema: {
      type: 'object',
      properties: { nome: { type: 'string' }, entidade_id: { type: 'integer' }, tipo_id: { type: 'integer' }, tabela_opcoes_id: { type: 'integer' }, obrigatorio: { type: 'boolean' } },
      required: ['nome', 'entidade_id', 'tipo_id'],
    },
  },
  {
    name: 'salvar_automacao', writes: true,
    description: 'Cria uma automação. Gatilhos de etapa (1, 2, 3, 4, 25) exigem etapa_negocio_id.',
    inputSchema: {
      type: 'object',
      properties: { nome: { type: 'string' }, gatilho_id: { type: 'integer' }, entidade_id: { type: 'integer' }, etapa_negocio_id: { type: 'integer' }, acoes: { type: 'array' } },
      required: ['nome', 'gatilho_id', 'entidade_id', 'acoes'],
    },
  },
];

const typeOf = (v: unknown): string => (Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v);

export function validate(schema: JsonSchema, args: Record<string, unknown>): string[] {
  const problems: string[] = [];
  for (const r of schema.required) if (args[r] === undefined || args[r] === null) problems.push(`"${r}" é obrigatório`);
  for (const [k, v] of Object.entries(args)) {
    const spec = schema.properties[k];
    if (!spec) { problems.push(`"${k}" não existe nesta ferramenta`); continue; }
    if (v !== null && v !== undefined && typeOf(v) !== spec.type) problems.push(`"${k}" deveria ser ${spec.type}, veio ${typeOf(v)}`);
  }
  return problems;
}

export class CrmMcpServer {
  private nextId = 1000;
  readonly account: Account;

  constructor(name = 'Distribuidora Exemplo (fictícia)') {
    this.account = { name, pipelines: [], fields: [], optionsTables: [], automations: [] };
  }

  private id(): number { return ++this.nextId; }

  handle(req: RpcRequest): RpcResponse {
    if (req.method === 'tools/list') {
      return { jsonrpc: '2.0', id: req.id, result: { tools: tools.map(({ writes: _w, ...t }) => t) } };
    }
    const name = req.params?.name ?? '';
    const tool = tools.find((t) => t.name === name);
    if (!tool) return { jsonrpc: '2.0', id: req.id, error: { code: -32602, message: `Ferramenta desconhecida: ${name}` } };
    const args = req.params?.arguments ?? {};
    const problems = validate(tool.inputSchema, args);
    if (problems.length) return this.fail(req.id, problems.join('; '));
    try {
      return this.ok(req.id, this.call(name, args));
    } catch (e) {
      return this.fail(req.id, e instanceof Error ? e.message : String(e));
    }
  }

  private ok(id: number, value: unknown): RpcResponse {
    return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(value) }] } };
  }

  private fail(id: number, message: string): RpcResponse {
    return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: message }], isError: true } };
  }

  private call(name: string, a: Record<string, unknown>): unknown {
    const acc = this.account;
    switch (name) {
      case 'buscar_tipos_campo':
        return fieldTypes;
      case 'buscar_pipeline': {
        const nome = a.nome as string | undefined;
        return acc.pipelines.filter((p) => !nome || p.Name.toLowerCase().includes(nome.toLowerCase()));
      }
      case 'salvar_pipeline': {
        const etapas = a.etapas as Array<Record<string, unknown>>;
        if (!etapas.length) throw new Error('Um funil precisa de pelo menos uma etapa.');
        if (acc.pipelines.some((p) => p.Name === a.nome)) throw new Error(`Já existe um funil chamado "${String(a.nome)}".`);
        const stages: Stage[] = etapas.map((e, i) => ({
          Id: this.id(), Name: String(e.Name), Ordination: Number(e.Ordination ?? i + 1),
          MaxDays: (e.MaxDays as number | null | undefined) ?? null, WinStage: e.WinStage === true, LoseStage: e.LoseStage === true,
        }));
        const p: Pipeline = { Id: this.id(), Name: String(a.nome), Stages: stages };
        acc.pipelines.push(p);
        return p;
      }
      case 'salvar_tabela_opcoes': {
        const t: OptionsTable = { Id: this.id(), Name: String(a.nome), Options: (a.opcoes as unknown[]).map((o) => ({ Id: this.id(), Name: String(o) })) };
        acc.optionsTables.push(t);
        return t;
      }
      case 'salvar_campo': {
        const tipo = a.tipo_id as number;
        if (!fieldTypes.some((t) => t.Id === tipo)) throw new Error(`TypeId ${tipo} não existe. Use buscar_tipos_campo.`);
        if (tipo === 7 && a.tabela_opcoes_id === undefined) throw new Error('Campo de lista (TypeId 7) exige tabela_opcoes_id.');
        if (a.tabela_opcoes_id !== undefined && !acc.optionsTables.some((t) => t.Id === a.tabela_opcoes_id)) throw new Error(`Tabela de opções ${String(a.tabela_opcoes_id)} não encontrada.`);
        const prefix = a.entidade_id === 2 ? 'deal' : 'contact';
        const f: Field = {
          Id: this.id(), Key: `${prefix}_${this.nextId.toString(16).toUpperCase()}`, Name: String(a.nome), EntityId: a.entidade_id as number, TypeId: tipo,
          Required: a.obrigatorio === true, ...(a.tabela_opcoes_id !== undefined ? { OptionsTableId: a.tabela_opcoes_id as number } : {}),
        };
        acc.fields.push(f);
        return { Id: f.Id, Key: f.Key };
      }
      case 'salvar_automacao': {
        const gatilho = a.gatilho_id as number;
        if (STAGE_TRIGGERS.has(gatilho) && a.etapa_negocio_id === undefined) {
          throw new Error(`O gatilho ${gatilho} é de etapa e exige etapa_negocio_id. Use buscar_pipeline para obter o Id da etapa.`);
        }
        if (a.etapa_negocio_id !== undefined && !acc.pipelines.some((p) => p.Stages.some((s) => s.Id === a.etapa_negocio_id))) {
          throw new Error(`Etapa ${String(a.etapa_negocio_id)} não existe.`);
        }
        if (!(a.acoes as unknown[]).length) throw new Error('Toda automação precisa de pelo menos uma ação.');
        const au: Automation = {
          Id: this.id(), Name: String(a.nome), TriggerId: gatilho, EntityId: a.entidade_id as number, Actions: a.acoes as unknown[],
          ...(a.etapa_negocio_id !== undefined ? { TriggerDealStageId: a.etapa_negocio_id as number } : {}),
        };
        acc.automations.push(au);
        return { Id: au.Id };
      }
    }
    throw new Error(`Sem implementação para ${name}`);
  }
}
