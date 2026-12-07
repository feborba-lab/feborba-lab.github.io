/**
 * A library of skills, and how one gets chosen. Only the name and the
 * description of every skill sit in the model's context; the body of a skill
 * is read only when its description matches the task (progressive
 * disclosure). The scorer below is a transparent stand-in for that choice:
 * the model reads the same descriptions, and a skill whose description would
 * not win here is badly described.
 */
import ploomesSkill from './SKILL.md?raw';
import { skillAt } from '../docgen/versions.ts';

export interface Skill { name: string; description: string; /** Synonyms and Portuguese terms the description implies. */ terms: string; body: string; mine: boolean }

const stub = (name: string, description: string, rules: string[]): string => `---\nname: ${name}\ndescription: ${description}\n---\n\n${rules.map((r, i) => `${i + 1}. ${r}`).join('\n')}\n`;

export const library: Skill[] = [
  {
    name: 'proposal-documents',
    description: 'Use when generating or changing a quote, proposal or order document: HTML/CSS templates, calculated fields and the formulas behind them.',
    terms: 'proposta orçamento pedido documento pdf modelo template html css fórmula cálculo impressão gerar',
    body: skillAt('v3'), mine: false,
  },
  {
    name: 'ploomes-editar-campos-e-modelos',
    description: 'Use when changing Ploomes fields through the API: field formulas, hide rules, default values, field links, or the HTML of quote and document templates.',
    terms: 'ploomes campo fórmula ocultar valor padrão vínculo api patch fields formulavariables',
    body: ploomesSkill, mine: true,
  },
  {
    name: 'invoice-extraction',
    description: 'Use when reading invoices, receipts or contracts into structured data: supplier, tax ids, line items, totals, due dates, with a confidence for each field.',
    terms: 'nota fiscal nfe nf-e boleto fatura recibo contrato extrair ler cnpj vencimento valores',
    body: stub('invoice-extraction', 'Use when reading invoices, receipts or contracts into structured data.', ['Return JSON that matches the schema; never invent a field the document does not show.', 'Give each field a confidence; below 0.8 it goes to a person.', 'Check that line items add up to the total before returning.']),
    mine: false,
  },
  {
    name: 'sql-analyst',
    description: 'Use when answering a business question from a database with read-only SQL: counts, totals, trends, late orders, and the query shown.',
    terms: 'how many count orders shipped region month quantos quantas pedidos vendas mês relatório consulta sql banco dados atrasados faturamento média',
    body: stub('sql-analyst', 'Use when answering a business question from a database.', ['Read the schema first; never guess a column.', 'SELECT only. Any other statement is refused before it runs.', 'Show the query next to the answer, and say what the numbers do not cover.']),
    mine: false,
  },
  {
    name: 'support-answers',
    description: 'Use when answering a customer question from the company policies and manuals, citing the passage used; say so when no passage answers it.',
    terms: 'return refund policy warranty exchange cliente pergunta política devolução troca garantia prazo atendimento suporte manual responder',
    body: stub('support-answers', 'Use when answering a customer question from company documents.', ['Answer only from retrieved passages, and cite each one.', 'No passage, no answer: hand over to a person.', 'Match the customer’s language and keep it short.']),
    mine: false,
  },
  {
    name: 'ticket-triage',
    description: 'Use when classifying large batches of tickets, emails or messages by topic and urgency, with a small model and a fixed label set.',
    terms: 'classificar triagem chamados tickets e-mails mensagens urgência prioridade categoria volume',
    body: stub('ticket-triage', 'Use when classifying many tickets by topic and urgency.', ['Use only the labels in the list; anything else is "other".', 'Return the label and one short reason, nothing more.', 'Batch the requests and cache the instructions.']),
    mine: false,
  },
];

const STOP = new Set('a an and are as at be by de do da das dos e em for from in is it of on or os as para por que the this to um uma use when with what which how o no na'.split(' '));

export const words = (s: string): string[] =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9-]+/).filter((w) => w.length > 2 && !STOP.has(w));

const stem = (w: string): string => w.replace(/(ções|coes|ção|cao|s)$/, '');

/** BM25 over the descriptions (plus their Portuguese terms). */
export function route(task: string, skills: Skill[] = library): Array<{ skill: Skill; score: number; hits: string[] }> {
  const docs = skills.map((s) => words(`${s.name.replace(/-/g, ' ')} ${s.description} ${s.terms}`).map(stem));
  const avg = docs.reduce((a, d) => a + d.length, 0) / docs.length;
  const q = [...new Set(words(task).map(stem))];
  const k1 = 1.2;
  const b = 0.75;
  return skills.map((skill, i) => {
    const d = docs[i]!;
    let score = 0;
    const hits: string[] = [];
    for (const term of q) {
      const tf = d.filter((w) => w === term).length;
      if (!tf) continue;
      const df = docs.filter((x) => x.includes(term)).length;
      const idf = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5));
      score += idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * d.length) / avg)));
      hits.push(term);
    }
    return { skill, score, hits };
  }).sort((x, y) => y.score - x.score);
}

/** Below this, no skill is loaded and the model works from its general knowledge. */
export const THRESHOLD = 1.5;

export const sampleTasks = [
  { en: 'Generate the proposal document for quote P-1046 with the freight and the price per ton', pt: 'Gere o documento da proposta P-1046 com o frete e o preço por tonelada' },
  { en: 'Change the formula of the Total field in Ploomes and keep its hide rule', pt: 'Altere a fórmula do campo Total no Ploomes e mantenha o ocultar campo' },
  { en: 'Read this NF-e and give me the supplier CNPJ, the items and the due date', pt: 'Leia esta NF-e e me dê o CNPJ do fornecedor, os itens e o vencimento' },
  { en: 'How many orders shipped late last month, by region?', pt: 'Quantos pedidos atrasaram no mês passado, por região?' },
  { en: 'A customer asks whether they can return an opened product after 10 days', pt: 'Um cliente pergunta se pode devolver um produto aberto depois de 10 dias' },
  { en: 'Classify these 500 support emails by urgency', pt: 'Classifique estes 500 e-mails de suporte por urgência' },
  { en: 'Write a haiku about soybeans', pt: 'Escreva um haicai sobre soja' },
];
