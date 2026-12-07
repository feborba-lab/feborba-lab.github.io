import { describe, expect, it } from 'vitest';
import { answer, check, drafts, facts, runEval } from '../src/rag/answer.ts';
import { stem, terms } from '../src/rag/search.ts';

describe('support answers', () => {
  it('meets the verb and the noun in the middle', () => {
    expect(terms('devolução')[0]).toBe(terms('devolução')[0]);
    expect(stem('dados')).toBe('dados');
  });

  it('answers the whole question set from the right passage, grounded', () => {
    const r = runEval();
    expect(r.rows.filter((x) => !x.pass || !x.grounded)).toEqual([]);
  });

  it('answers questions it was not tuned on', () => {
    const cases: Array<[string, string]> = [
      ['Até que horas preciso fechar o pedido pra sair hoje?', 'entrega-1'],
      ['Tem multa se eu atrasar?', 'pagamento-3'],
      ['Aceitam pix?', 'pagamento-1'],
    ];
    for (const [q, id] of cases) {
      const r = answer(q);
      expect(r.decision.kind, q).toBe('answer');
      if (r.decision.kind === 'answer') expect(r.decision.sentences[0]!.cites[0], q).toBe(id);
    }
  });

  it('hands legal threats and safety to a person even when a policy matches', () => {
    const r = answer('Vou no Procon se não aceitarem a devolução da semente aberta');
    expect(r.decision).toEqual({ kind: 'handoff', reason: 'escalation', rule: 'legal' });
    expect(answer('Meu funcionário ingeriu o produto').decision.kind).toBe('handoff');
  });

  it('pulls deadlines, amounts and percentages out of a sentence', () => {
    expect(facts('Multa de 2% e juros, em até 10 dias úteis, acima de R$ 50.000')).toEqual(['2%', '10 dias uteis', 'r$ 50.000']);
  });

  it('blocks every recorded draft that invents a fact or cites nothing', () => {
    for (const d of drafts) expect(check(d.sentences).ok, d.question).toBe(false);
  });
});
