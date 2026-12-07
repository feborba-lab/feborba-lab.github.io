/**
 * A small formula language for calculated fields, the kind a CRM or quoting
 * tool lets an admin write: numbers, strings, field references, arithmetic,
 * comparisons and a handful of functions. Tokenizer, Pratt parser and a
 * tree-walking evaluator, with no eval() and no access to anything outside
 * the values it is given.
 *
 *   ROUND(qty * unit_price * (1 - discount / 100), 2)
 *   IF(tons > 0, total / tons, 0)
 *   SUM(lines.total)
 */

export type Value = number | string | boolean | Value[];

export type Node =
  | { k: 'num'; v: number }
  | { k: 'str'; v: string }
  | { k: 'ref'; path: string[] }
  | { k: 'un'; op: '-' | '!'; e: Node }
  | { k: 'bin'; op: string; l: Node; r: Node }
  | { k: 'call'; fn: string; args: Node[] };

export class FormulaError extends Error {
  constructor(message: string, readonly at: number) { super(message); }
}

type Tok = { t: 'num' | 'str' | 'id' | 'op' | 'eof'; v: string; at: number };

const OPS = ['<=', '>=', '==', '!=', '&&', '||', '+', '-', '*', '/', '%', '<', '>', '!', '(', ')', ',', '.'];

export function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i]!;
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] ?? ''))) {
      const m = /^[0-9]*\.?[0-9]+(?:[eE][+-]?[0-9]+)?/.exec(src.slice(i))!;
      out.push({ t: 'num', v: m[0], at: i }); i += m[0].length; continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1; let s = '';
      while (j < src.length && src[j] !== c) { if (src[j] === '\\') j++; s += src[j] ?? ''; j++; }
      if (j >= src.length) throw new FormulaError('Unclosed string', i);
      out.push({ t: 'str', v: s, at: i }); i = j + 1; continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i))!;
      out.push({ t: 'id', v: m[0], at: i }); i += m[0].length; continue;
    }
    const op = OPS.find((o) => src.startsWith(o, i));
    if (!op) throw new FormulaError(`Unexpected "${c}"`, i);
    out.push({ t: 'op', v: op, at: i }); i += op.length;
  }
  out.push({ t: 'eof', v: '', at: src.length });
  return out;
}

const BP: Record<string, number> = { '||': 1, '&&': 2, '==': 3, '!=': 3, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6 };

export function parse(src: string): Node {
  const toks = tokenize(src);
  let p = 0;
  const peek = (): Tok => toks[p]!;
  const next = (): Tok => toks[p++]!;
  const expect = (v: string): void => {
    const t = next();
    if (t.v !== v) throw new FormulaError(`Expected "${v}"${t.t === 'eof' ? ' at the end' : ` but found "${t.v}"`}`, t.at);
  };

  const prefix = (): Node => {
    const t = next();
    if (t.t === 'num') return { k: 'num', v: Number(t.v) };
    if (t.t === 'str') return { k: 'str', v: t.v };
    if (t.t === 'op' && (t.v === '-' || t.v === '!')) return { k: 'un', op: t.v, e: expr(7) };
    if (t.t === 'op' && t.v === '(') { const e = expr(0); expect(')'); return e; }
    if (t.t === 'id') {
      if (t.v === 'true' || t.v === 'false') return { k: 'num', v: t.v === 'true' ? 1 : 0 };
      if (peek().v === '(') {
        next();
        const args: Node[] = [];
        if (peek().v !== ')') { do args.push(expr(0)); while (peek().v === ',' && next()); }
        expect(')');
        return { k: 'call', fn: t.v.toUpperCase(), args };
      }
      const path = [t.v];
      while (peek().v === '.') { next(); const id = next(); if (id.t !== 'id') throw new FormulaError('Expected a name after "."', id.at); path.push(id.v); }
      return { k: 'ref', path };
    }
    throw new FormulaError(t.t === 'eof' ? 'Formula ends too early' : `Unexpected "${t.v}"`, t.at);
  };

  const expr = (min: number): Node => {
    let left = prefix();
    for (;;) {
      const t = peek();
      const bp = t.t === 'op' ? BP[t.v] : undefined;
      if (bp === undefined || bp <= min) break;
      next();
      left = { k: 'bin', op: t.v, l: left, r: expr(bp) };
    }
    return left;
  };

  const tree = expr(0);
  if (peek().t !== 'eof') throw new FormulaError(`Unexpected "${peek().v}"`, peek().at);
  return tree;
}

export type Scope = Record<string, unknown>;

/** Half-up rounding that survives binary floating point: ROUND(1.005, 2) is 1.01, not 1. */
export const round = (x: number, d = 0): number => {
  const f = 10 ** d;
  return Math.round((x + Math.sign(x) * Number.EPSILON * Math.max(1, Math.abs(x))) * f) / f;
};

const num = (v: Value, what: string): number => {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  throw new FormulaError(`${what} needs a number, got ${Array.isArray(v) ? 'a list' : `"${String(v)}"`}`, 0);
};

const FNS: Record<string, (args: Value[]) => Value> = {
  ROUND: ([x, d]) => round(num(x!, 'ROUND'), d === undefined ? 0 : num(d, 'ROUND')),
  ABS: ([x]) => Math.abs(num(x!, 'ABS')),
  MIN: (a) => Math.min(...a.flat().map((x) => num(x, 'MIN'))),
  MAX: (a) => Math.max(...a.flat().map((x) => num(x, 'MAX'))),
  SUM: (a) => a.flat().reduce<number>((s, x) => s + num(x, 'SUM'), 0),
  COUNT: (a) => a.flat().length,
  IF: () => { throw new Error('IF is lazy'); },
  CONCAT: (a) => a.map(String).join(''),
};

export const functions = Object.keys(FNS);

export function evaluate(node: Node, scope: Scope): Value {
  switch (node.k) {
    case 'num': return node.v;
    case 'str': return node.v;
    case 'ref': {
      let cur: unknown = scope;
      for (const [i, key] of node.path.entries()) {
        if (Array.isArray(cur)) { cur = cur.map((row) => (row as Scope)[key]); continue; }
        if (cur === null || typeof cur !== 'object' || !Object.hasOwn(cur as Scope, key)) throw new FormulaError(`Unknown field "${node.path.slice(0, i + 1).join('.')}"`, 0);
        cur = (cur as Scope)[key];
      }
      return cur as Value;
    }
    case 'un': {
      const v = evaluate(node.e, scope);
      return node.op === '-' ? -num(v, 'Minus') : !truthy(v);
    }
    case 'call': {
      if (node.fn === 'IF') {
        if (node.args.length !== 3) throw new FormulaError('IF takes 3 arguments', 0);
        return truthy(evaluate(node.args[0]!, scope)) ? evaluate(node.args[1]!, scope) : evaluate(node.args[2]!, scope);
      }
      const fn = FNS[node.fn];
      if (!fn) throw new FormulaError(`Unknown function ${node.fn}`, 0);
      return fn(node.args.map((a) => evaluate(a, scope)));
    }
    case 'bin': {
      if (node.op === '&&') return truthy(evaluate(node.l, scope)) && truthy(evaluate(node.r, scope));
      if (node.op === '||') return truthy(evaluate(node.l, scope)) || truthy(evaluate(node.r, scope));
      const l = evaluate(node.l, scope);
      const r = evaluate(node.r, scope);
      switch (node.op) {
        case '==': return l === r;
        case '!=': return l !== r;
        case '+': if (typeof l === 'string' || typeof r === 'string') return String(l) + String(r); return num(l, '+') + num(r, '+');
        case '-': return num(l, '-') - num(r, '-');
        case '*': return num(l, '*') * num(r, '*');
        case '/': return num(l, '/') / num(r, '/');
        case '%': return num(l, '%') % num(r, '%');
        case '<': return num(l, '<') < num(r, '<');
        case '>': return num(l, '>') > num(r, '>');
        case '<=': return num(l, '<=') <= num(r, '<=');
        case '>=': return num(l, '>=') >= num(r, '>=');
      }
      throw new FormulaError(`Unknown operator ${node.op}`, 0);
    }
  }
}

const truthy = (v: Value): boolean => (Array.isArray(v) ? v.length > 0 : Boolean(v));

/** Field names a formula reads, for dependency ordering and "unknown field" checks. */
export function refs(node: Node): string[][] {
  switch (node.k) {
    case 'ref': return [node.path];
    case 'un': return refs(node.e);
    case 'bin': return [...refs(node.l), ...refs(node.r)];
    case 'call': return node.args.flatMap(refs);
    default: return [];
  }
}
