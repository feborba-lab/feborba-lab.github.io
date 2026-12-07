/** Plain-code checks on what a model extracted. None of them trusts the model. */

export const digits = (s: string): string => s.replace(/\D/g, '');

/** Brazilian company tax id, with its two mod-11 check digits. */
export function validCnpj(raw: string): boolean {
  const d = digits(raw);
  if (d.length !== 14 || /^(\d)\1{13}$/.test(d)) return false;
  const calc = (len: number): number => {
    const w = len === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const s = w.reduce((acc, wi, i) => acc + wi * Number(d[i]), 0);
    const r = s % 11;
    return r < 2 ? 0 : 11 - r;
  };
  return calc(12) === Number(d[12]) && calc(13) === Number(d[13]);
}

export function formatCnpj(d: string): string {
  return d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

/** dd/mm/yyyy that exists on the calendar. */
export function validDate(s: string): boolean {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  if (!m) return false;
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

export const parseBrl = (s: string): number => Number(s.replace(/[^\d,-]/g, '').replace(',', '.'));

/** Is this exact text at this place in the source? Grounding, not vibes. */
export function grounded(source: string, value: string, at: number): boolean {
  return at >= 0 && source.slice(at, at + value.length) === value;
}
