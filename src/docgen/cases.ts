/** The test set: six quotes, each built to catch one way a generated document goes wrong. */
import { bi, type Bi } from '../content/text.ts';
import type { Line, Quote } from './render.ts';

const products: Array<[string, string, number]> = [
  ['FER-NPK', 'Fertilizante NPK 04-14-08, saco 50 kg', 162.4],
  ['SEM-SOJ', 'Semente de soja, saco 40 kg', 389.9],
  ['DEF-FUN', 'Fungicida sistêmico, galão 5 L', 512.75],
  ['COR-CAL', 'Calcário dolomítico, tonelada', 214],
  ['ADJ-OLE', 'Adjuvante óleo mineral, galão 20 L', 298.3],
  ['INO-BRA', 'Inoculante para soja, dose 100 ha', 74.5],
];

const line = (i: number, qty: number, discount = 0): Line => {
  const [sku, description, unit_price] = products[i % products.length]!;
  return { sku, description, qty, unit_price, discount };
};

export interface Case { quote: Quote; name: Bi; catches: Bi }

export const cases: Case[] = [
  {
    name: bi('Plain quote', 'Proposta simples'), catches: bi('the baseline', 'a linha de base'),
    quote: { id: 'P-1041', client: 'Agropecuária Vale Verde', lines: [line(0, 120), line(1, 40), line(5, 40)], freight: 850, tax_rate: 0, tons: 8 },
  },
  {
    name: bi('Line discounts', 'Descontos por linha'), catches: bi('percent read as a fraction', 'porcentagem lida como fração'),
    quote: { id: 'P-1042', client: 'Cooperativa Santa Luzia', lines: [line(1, 200, 10), line(2, 30, 5), line(3, 60)], freight: 1200, tax_rate: 0, tons: 23.4 },
  },
  {
    name: bi('Cents that do not add up', 'Centavos que não fecham'), catches: bi('summing unrounded lines', 'somar linhas sem arredondar'),
    quote: { id: 'P-1043', client: 'Fazenda Três Irmãos', lines: [{ sku: 'SRV-ANL', description: 'Análise de solo, por amostra', qty: 3, unit_price: 33.335, discount: 0 }, { sku: 'SRV-REC', description: 'Recomendação agronômica, por talhão', qty: 7, unit_price: 12.345, discount: 0 }], freight: 0, tax_rate: 6.5, tons: 1 },
  },
  {
    name: bi('Client name with HTML', 'Nome do cliente com HTML'), catches: bi('data pasted into the page unescaped', 'dado colado na página sem escapar'),
    quote: { id: 'P-1044', client: 'Grãos & Cia <img src=x onerror=alert(1)>', lines: [line(3, 10)], freight: 300, tax_rate: 0, tons: 10 },
  },
  {
    name: bi('Service only, no tons', 'Só serviço, sem toneladas'), catches: bi('division by zero', 'divisão por zero'),
    quote: { id: 'P-1045', client: 'Sítio Boa Esperança', lines: [{ sku: 'SRV-VIS', description: 'Visita técnica', qty: 2, unit_price: 480, discount: 0 }], freight: 0, tax_rate: 0, tons: 0 },
  },
  {
    name: bi('Thirty-two lines', 'Trinta e duas linhas'), catches: bi('a table that breaks badly across pages', 'tabela que quebra mal entre páginas'),
    quote: { id: 'P-1046', client: 'Agroindustrial Planalto', lines: Array.from({ length: 32 }, (_, i) => line(i, 10 + ((i * 7) % 40), i % 4 === 0 ? 3 : 0)), freight: 4600, tax_rate: 0, tons: 96 },
  },
];
