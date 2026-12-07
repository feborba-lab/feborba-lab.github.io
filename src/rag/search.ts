/** Lexical retrieval with BM25, Portuguese normalisation and a small synonym map. */
import type { Passage } from './corpus.ts';

const STOP = new Set('a o as os um uma uns umas de do da dos das em no na nos nas por para com sem que se e ou ao aos à às é ser são foi pode posso meu minha seu sua eu você voce pra the to of and is can my i it'.split(' '));

const SYN: Record<string, string[]> = {
  devolv: ['devolu', 'troca'], devolu: ['devolv'], reembols: ['devolv', 'dinheir'], dinheir: ['reembols'],
  abert: ['lacr', 'embalag'], prazo: ['dia'], entreg: ['frete', 'despach'], frete: ['entreg'],
  parcel: ['cartao', 'pagament'], pagar: ['pagament'], pagament: ['pagar'], atras: ['multa', 'jur'],
  dado: ['lgpd', 'privacidad'], exclu: ['apag', 'exclusa'], apag: ['exclu', 'exclusa'], argentin: ['brasil', 'fora'], exterior: ['fora', 'brasil'],
  quebr: ['avaria', 'defeit'], amass: ['avaria', 'embalag'], caixa: ['embalag'], cheg: ['receb', 'entreg'], tempo: ['prazo', 'dia'], sair: ['despach'], hoje: ['mesmo'], hora: ['despach'], demor: ['prazo'], defeit: ['avaria'], visit: ['agronom'], agronom: ['visit'], safra: ['colheit'],
};

export const norm = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** A light Portuguese stemmer: enough to meet "devolver", "devolução" and "devolvido" in the middle. */
export const stem = (w: string): string => {
  const x = w.replace(/(coes|cao|sao|soes|mente|idade|ivel|aveis|ados|adas|ado|ada|idos|idas|ido|ida|ando|endo|indo|ar|er|ir|es|s)$/, '');
  const base = x.length >= 4 ? x : w;
  return base.slice(0, Math.max(5, Math.min(base.length, 8)));
};

export const terms = (s: string): string[] => norm(s).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w)).map(stem);

export interface Hit { passage: Passage; score: number; matched: string[] }

export function search(query: string, corpus: Passage[], k = 3): Hit[] {
  // The section title counts twice: it says what the passage is about.
  const docs = corpus.map((p) => terms(`${p.section} ${p.section} ${p.text}`));
  const avg = docs.reduce((a, d) => a + d.length, 0) / docs.length;
  const base = [...new Set(terms(query))];
  const expanded = new Map<string, number>(base.map((t) => [t, 1]));
  for (const t of base) for (const [key, syns] of Object.entries(SYN)) if (t.startsWith(key)) for (const s of syns) if (!expanded.has(s)) expanded.set(s, 0.7);
  const hits = corpus.map((passage, i) => {
    const d = docs[i]!;
    let score = 0;
    const matched: string[] = [];
    for (const [t, w] of expanded) {
      const tf = d.filter((x) => x.startsWith(t)).length;
      if (!tf) continue;
      const df = docs.filter((x) => x.some((y) => y.startsWith(t))).length;
      const idf = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5));
      score += w * idf * ((tf * 2.2) / (tf + 1.2 * (0.25 + (0.75 * d.length) / avg)));
      matched.push(t);
    }
    return { passage, score, matched };
  });
  return hits.filter((h) => h.score > 0).sort((a, b) => b.score - a.score).slice(0, k);
}

/** Below this, the best passage is not about the question: hand over to a person. */
export const ANSWER_THRESHOLD = 3;
