/** The test set: six quotes, each built to catch one way a generated document goes wrong. */
import { bi, type Bi } from '../content/text.ts';
import type { Line, Quote } from './render.ts';

/** sku, description, list price, IPI %, unit cost. */
const products: Array<[string, string, number, number, number]> = [
  ['FER-NPK', 'Fertilizante NPK 04-14-08, saco 50 kg', 162.4, 0, 118.2],
  ['SEM-SOJ', 'Semente de soja, saco 40 kg', 389.9, 0, 301.5],
  ['DEF-FUN', 'Fungicida sistêmico, galão 5 L', 512.75, 0, 371.4],
  ['COR-CAL', 'Calcário dolomítico, tonelada', 214, 0, 158],
  ['EQP-PUL', 'Pulverizador costal 20 L', 389, 6.5, 262.3],
  ['INO-BRA', 'Inoculante para soja, dose 100 ha', 74.5, 0, 49.9],
];

const line = (i: number, qty: number, discount = 0): Line => {
  const [sku, description, unit_price, ipi, cost] = products[i % products.length]!;
  return { sku, description, qty, unit_price, discount, ipi, cost };
};

const base = { date: '07/12/2026', seller: 'Marina Prado', freight_per_ton: 95, min_freight: 450, installments: 1, monthly_rate: 1.8 };

export interface Case { quote: Quote; name: Bi; catches: Bi }

export const cases: Case[] = [
  {
    name: bi('Plain quote', 'Proposta simples'), catches: bi('the baseline', 'a linha de base'),
    quote: { ...base, id: 'P-1041', client: 'Agropecuária Vale Verde', city: 'Rio Verde, GO', lines: [line(0, 40), line(1, 20), line(5, 40)], freight_mode: 'CIF', tons: 8 },
  },
  {
    name: bi('Discounts and volume tiers', 'Descontos e faixas de volume'), catches: bi('percent read as a fraction', 'porcentagem lida como fração'),
    quote: { ...base, id: 'P-1042', client: 'Cooperativa Santa Luzia', city: 'Cascavel, PR', lines: [line(1, 200, 10), line(2, 40, 5), line(3, 60)], freight_mode: 'FOB', tons: 23.4 },
  },
  {
    name: bi('IPI and installments', 'IPI e parcelamento'), catches: bi('cents that do not add up', 'centavos que não fecham'),
    quote: { ...base, id: 'P-1043', client: 'Fazenda Três Irmãos', city: 'Sorriso, MT', lines: [line(4, 5, 2), line(2, 7)], freight_mode: 'CIF', tons: 0.4, installments: 3 },
  },
  {
    name: bi('Client name with HTML', 'Nome do cliente com HTML'), catches: bi('data pasted into the page unescaped', 'dado colado na página sem escapar'),
    quote: { ...base, id: 'P-1044', client: 'Grãos & Cia <img src=x onerror=alert(1)>', city: 'Luís Eduardo Magalhães, BA', lines: [line(3, 10)], freight_mode: 'CIF', tons: 10 },
  },
  {
    name: bi('Service only, no tons', 'Só serviço, sem toneladas'), catches: bi('division by zero', 'divisão por zero'),
    quote: { ...base, id: 'P-1045', client: 'Sítio Boa Esperança', city: 'Chapecó, SC', lines: [{ sku: 'SRV-VIS', description: 'Visita técnica com laudo', qty: 2, unit_price: 480, discount: 0, ipi: 0, cost: 210 }], freight_mode: 'FOB', tons: 0 },
  },
  {
    name: bi('Thirty-two lines', 'Trinta e duas linhas'), catches: bi('a table that breaks badly across pages', 'tabela que quebra mal entre páginas'),
    quote: { ...base, id: 'P-1046', client: 'Agroindustrial Planalto', city: 'Uberlândia, MG', lines: Array.from({ length: 32 }, (_, i) => line(i, 10 + ((i * 7) % 40), i % 4 === 0 ? 3 : 0)), freight_mode: 'CIF', tons: 96, installments: 4 },
  },
];
