import { describe, expect, it } from 'vitest';
import { validCnpj, validDate, grounded, parseBrl } from '../src/extract/validators.ts';

describe('validators', () => {
  it('checks CNPJ check digits', () => {
    expect(validCnpj('11.222.333/0001-81')).toBe(true);
    expect(validCnpj('11.222.333/0001-80')).toBe(false);
    expect(validCnpj('11.222.333/OOO1-81')).toBe(false);
    expect(validCnpj('00.000.000/0000-00')).toBe(false);
  });
  it('checks dates exist', () => {
    expect(validDate('29/02/2028')).toBe(true);
    expect(validDate('29/02/2027')).toBe(false);
    expect(validDate('2027-01-01')).toBe(false);
  });
  it('checks grounding by position', () => {
    expect(grounded('Total R$ 10,00', 'R$ 10,00', 6)).toBe(true);
    expect(grounded('Total R$ 10,00', 'R$ 10,00', 5)).toBe(false);
  });
  it('parses BRL', () => { expect(parseBrl('R$ 1.234,56')).toBe(1234.56); });
});

import { inbox, processInbox } from '../src/extract/pipeline.ts';

describe('invoice pipeline', () => {
  it('extractions point at the text they came from, except the one the model made up', () => {
    for (const d of inbox) {
      expect(d.extraction.total.at, d.id).toBeGreaterThan(0);
      for (const it of d.extraction.items) expect(it.total.at, d.id).toBeGreaterThan(0);
    }
  });

  it('sends each invoice where it belongs', () => {
    expect(processInbox(inbox).map((r) => `${r.doc.id}:${r.outcome}`)).toEqual([
      'nf-4471:post', 'nf-0388:review', 'nf-1290:review', 'nf-4502:return', 'nf-4471-dup:duplicate', 'nf-1302:hold',
    ]);
  });

  it('a person correcting the CNPJ lets the invoice through', () => {
    const d = inbox[1]!;
    const fixed = { ...d.extraction, supplier_cnpj: { value: '98.765.432/0001-98', at: -1, confidence: 1, corrected: true } };
    expect(processInbox(inbox, { [d.id]: fixed })[1]!.outcome).toBe('post');
  });
});
