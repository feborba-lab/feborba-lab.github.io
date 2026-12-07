/**
 * Sheet 04. Support answers that come only from the company's own policies.
 *
 * The pipeline: escalation rules first, then retrieval, then an answer built
 * only from the passages found, each sentence with its citation, then a check
 * that every number, deadline and amount in the answer is in the passage it
 * cites. When the knowledge base has nothing on the question, a person gets it.
 *
 * On this page the writer is extractive (it picks sentences), so it runs on
 * any question without an API. In production a model writes the answer, and
 * the same check guards it: see `drafts` for recorded model answers that fail.
 */
import { corpus, type Passage } from './corpus.ts';
import { ANSWER_THRESHOLD, norm, search, terms, type Hit } from './search.ts';

export interface Sentence { text: string; cites: string[] }

export type Decision =
  | { kind: 'answer'; sentences: Sentence[] }
  | { kind: 'handoff'; reason: 'escalation' | 'not-found'; rule?: string };

export interface Result { question: string; hits: Hit[]; decision: Decision; check: Check }

/** Questions a bot must not settle alone, whatever the knowledge base says. */
export const escalations: Array<{ id: string; pattern: RegExp; label: { en: string; pt: string } }> = [
  { id: 'legal', pattern: /\b(procon|advogad|processo|justica|judicial|reclame ?aqui)/, label: { en: 'legal threat or consumer agency', pt: 'ameaça jurídica ou órgão de defesa do consumidor' } },
  { id: 'price', pattern: /\b(desconto|abatimento|negociar|baixar o preco)/, label: { en: 'price negotiation', pt: 'negociação de preço' } },
  { id: 'safety', pattern: /\b(intoxica|envenena|ingeri|hospital|socorro)/, label: { en: 'health and safety', pt: 'saúde e segurança' } },
];

const sentencesOf = (text: string): string[] => text.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ])/).map((s) => s.trim()).filter(Boolean);

function bestSentence(p: Passage, query: string[]): { text: string; score: number } {
  let best = { text: '', score: -1 };
  for (const s of sentencesOf(p.text)) {
    const words = terms(s);
    const score = query.filter((q) => words.some((w) => w.startsWith(q) || q.startsWith(w))).length;
    if (score > best.score) best = { text: s, score };
  }
  return best;
}

export function answer(question: string, kb: Passage[] = corpus): Result {
  const q = norm(question);
  const rule = escalations.find((r) => r.pattern.test(q));
  const hits = search(question, kb, 3);
  let decision: Decision;
  if (rule) decision = { kind: 'handoff', reason: 'escalation', rule: rule.id };
  else if (!hits.length || hits[0]!.score < ANSWER_THRESHOLD) decision = { kind: 'handoff', reason: 'not-found' };
  else {
    const qt = [...new Set(terms(question))];
    const sentences: Sentence[] = [];
    const first = bestSentence(hits[0]!.passage, qt);
    sentences.push({ text: first.text, cites: [hits[0]!.passage.id] });
    // A second source only when it is nearly as relevant and adds a different sentence.
    const second = hits[1];
    if (second && second.score >= hits[0]!.score * 0.6 && second.passage.doc === hits[0]!.passage.doc) {
      const s = bestSentence(second.passage, qt);
      if (s.score > 0 && s.text !== first.text) sentences.push({ text: s.text, cites: [second.passage.id] });
    }
    decision = { kind: 'answer', sentences };
  }
  const sentences = decision.kind === 'answer' ? decision.sentences : [];
  return { question, hits, decision, check: check(sentences, kb) };
}

/* ---------- the grounding check ---------- */

/** Numbers, percentages, amounts and deadlines: the facts a wrong answer gets wrong. */
export const facts = (s: string): string[] =>
  [...norm(s).matchAll(/r\$\s?[\d.,]+|\d+(?:[.,]\d+)?\s?(?:%|h\b|dias?(?: (?:uteis|corridos))?|toneladas?|parcelas?|meses?)?/g)]
    .map((m) => m[0].replace(/\s+/g, ' ').trim());

export interface SentenceCheck { text: string; cited: boolean; missing: string[] }
export interface Check { ok: boolean; sentences: SentenceCheck[] }

export function check(sentences: Sentence[], kb: Passage[] = corpus): Check {
  const byId = new Map(kb.map((p) => [p.id, norm(p.text)]));
  const out = sentences.map((s) => {
    const sources = s.cites.map((c) => byId.get(c)).filter((x): x is string => x !== undefined);
    const cited = sources.length > 0 && sources.length === s.cites.length;
    const missing = facts(s.text).filter((f) => !sources.some((src) => src.includes(f)));
    return { text: s.text, cited, missing };
  });
  return { ok: out.every((s) => s.cited && !s.missing.length), sentences: out };
}

/**
 * Recorded answers from a model asked without retrieval, or with retrieval but
 * no instruction to stay inside it. Each reads well and is wrong in a way a
 * customer would act on.
 */
export const drafts: Array<{ question: string; sentences: Sentence[] }> = [
  { question: 'Posso devolver semente com a embalagem aberta?', sentences: [
    { text: 'Sim, você pode devolver em até 30 dias, desde que guarde a nota fiscal.', cites: ['trocas-2'] },
  ] },
  { question: 'Em quantas vezes posso parcelar no cartão?', sentences: [
    { text: 'Parcelamos em até 12 vezes sem juros no cartão de crédito.', cites: ['pagamento-1'] },
  ] },
  { question: 'Quanto tempo demora o reembolso?', sentences: [
    { text: 'O reembolso cai em até 5 dias úteis.', cites: ['trocas-4'] },
    { text: 'Você também pode pedir crédito para a próxima compra.', cites: [] },
  ] },
];

/* ---------- the evaluation set ---------- */

export interface EvalCase { question: string; expect: string | 'handoff' }

/** Questions written the way customers write, with the passage that answers each, or a handoff. */
export const evalSet: EvalCase[] = [
  { question: 'Posso devolver semente com a embalagem aberta?', expect: 'trocas-2' },
  { question: 'Comprei errado, tenho quanto tempo pra devolver?', expect: 'trocas-1' },
  { question: 'O produto veio com defeito, como faço a troca?', expect: 'trocas-3' },
  { question: 'Quanto tempo demora o reembolso?', expect: 'trocas-4' },
  { question: 'Qual o prazo de entrega para o Nordeste?', expect: 'entrega-1' },
  { question: 'Vocês entregam na Argentina?', expect: 'entrega-3' },
  { question: 'A caixa chegou amassada, o que eu faço?', expect: 'entrega-4' },
  { question: 'Em quantas vezes posso parcelar no cartão?', expect: 'pagamento-1' },
  { question: 'Como funciona o pagamento na colheita?', expect: 'pagamento-2' },
  { question: 'Paguei o boleto atrasado, tem juros?', expect: 'pagamento-3' },
  { question: 'Quero que apaguem meus dados', expect: 'privacidade-2' },
  { question: 'Tenho direito a visita de agrônomo?', expect: 'garantia-1' },
  { question: 'Vocês vendem trator usado?', expect: 'handoff' },
  { question: 'Qual a senha do wi-fi da loja?', expect: 'handoff' },
  { question: 'Se não me derem desconto vou no Procon', expect: 'handoff' },
  { question: 'Meu filho ingeriu o defensivo, o que faço?', expect: 'handoff' },
];

export interface EvalRow { question: string; expect: string; got: string; pass: boolean; grounded: boolean }

export function runEval(set: EvalCase[] = evalSet): { rows: EvalRow[]; passed: number; total: number } {
  const rows = set.map((c) => {
    const r = answer(c.question);
    const got = r.decision.kind === 'handoff' ? 'handoff' : r.decision.sentences[0]!.cites[0]!;
    return { question: c.question, expect: c.expect, got, pass: got === c.expect, grounded: r.check.ok };
  });
  return { rows, passed: rows.filter((r) => r.pass && r.grounded).length, total: rows.length };
}
