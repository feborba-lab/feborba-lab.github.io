// Gera os dados embutidos do app a partir da TACO 4ª edição (NEPA/UNICAMP, 2011).
// Uso: npm run data
// Regras:
//  - Nunca transforma dado ausente em zero. Valor ausente fica null e guarda o motivo (q).
//  - "Tr" (traço) e "NA" (não aplicável) ficam null com o motivo; o app os trata como "sem contribuição" nas somas,
//    de forma explícita. "ND" (não analisado) e "RV" (em reavaliação) deixam o total desconhecido.
//  - Receitas só podem usar ingredientes com valores completos; se faltar, o script para.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = JSON.parse(readFileSync(join(root, 'data-src/taco4.json'), 'utf8'));
const out = join(root, 'src/data');
mkdirSync(out, { recursive: true });

const grupos = src.grupos.map((g) => g.nome);
const motivo = (v) => {
  if (v === 'TRACO') return 'Tr';
  if (v === 'NAO_APLICAVEL') return 'NA';
  if (v === 'NAO_ANALISADO') return 'ND';
  if (v === 'EM_REAVALIACAO') return 'RV';
  return 'ND';
};

// --- Curadoria: apelido (nome de uso), apelidos de busca e lista de "comuns" ---
const CURADOS = {
  'Arroz, tipo 1, cozido': ['Arroz branco cozido', ['arroz', 'arroz branco'], 1],
  'Arroz, integral, cozido': ['Arroz integral cozido', ['arroz'], 0],
  'Feijão, carioca, cozido': ['Feijão carioca cozido', ['feijao', 'carioquinha'], 1],
  'Feijão, preto, cozido': ['Feijão preto cozido', ['feijao'], 0],
  'Lentilha, cozida': ['Lentilha cozida', [], 0],
  'Frango, peito, sem pele, grelhado': ['Peito de frango grelhado', ['frango', 'file de frango', 'filé de frango', 'bife de frango'], 1],
  'Frango, peito, sem pele, cozido': ['Peito de frango cozido', ['frango desfiado', 'frango'], 0],
  'Frango, filé, à milanesa': ['Filé de frango à milanesa', ['empanado', 'frango'], 0],
  'Carne, bovina, patinho, sem gordura, grelhado': ['Patinho grelhado', ['bife', 'carne', 'carne bovina'], 1],
  'Carne, bovina, miolo de alcatra, sem gordura, grelhado': ['Alcatra grelhada', ['bife', 'carne', 'churrasco'], 0],
  'Carne, bovina, maminha, grelhada': ['Maminha grelhada', ['bife', 'carne', 'churrasco'], 0],
  'Carne, bovina, acém, moído, cozido': ['Carne moída cozida', ['carne moida', 'carne'], 1],
  'Ovo, de galinha, inteiro, cozido/10minutos': ['Ovo cozido', ['ovo'], 1],
  'Ovo, de galinha, inteiro, frito': ['Ovo frito', ['ovo'], 1],
  'Omelete, de queijo': ['Omelete de queijo', ['ovo'], 0],
  'Pão, trigo, francês': ['Pão francês', ['pao', 'paozinho', 'pao de sal', 'francesinho'], 1],
  'Pão, trigo, forma, integral': ['Pão de forma integral', ['pao', 'pao de forma'], 0],
  'Pão, de queijo, assado': ['Pão de queijo (assado)', ['pao de queijo'], 1],
  'Banana, prata, crua': ['Banana prata', ['banana'], 1],
  'Banana, nanica, crua': ['Banana nanica', ['banana'], 0],
  'Maçã, Fuji, com casca, crua': ['Maçã', ['maca'], 1],
  'Mamão, Formosa, cru': ['Mamão formosa', ['mamao'], 0],
  'Laranja, baía, crua': ['Laranja', [], 0],
  'Laranja, baía, suco': ['Suco de laranja natural', ['suco'], 0],
  'Melancia, crua': ['Melancia', [], 0],
  'Batata, inglesa, cozida': ['Batata cozida', ['batata'], 0],
  'Batata, doce, cozida': ['Batata-doce cozida', ['batata doce'], 1],
  'Mandioca, cozida': ['Aipim / mandioca cozida', ['aipim', 'macaxeira', 'mandioca'], 0],
  'Queijo, mozarela': ['Queijo mussarela', ['mussarela', 'muçarela', 'queijo'], 1],
  'Queijo, minas, frescal': ['Queijo minas frescal', ['queijo', 'minas'], 0],
  'Queijo, requeijão, cremoso': ['Requeijão cremoso', ['requeijao'], 0],
  'Presunto, sem capa de gordura': ['Presunto', ['apresuntado'], 0],
  'Iogurte, natural': ['Iogurte natural', [], 1],
  'Café, infusão 10%': ['Café coado (sem açúcar)', ['cafe', 'cafezinho'], 1],
  'Aveia, flocos, crua': ['Aveia em flocos', [], 0],
  'Manteiga, com sal': ['Manteiga', [], 0],
  'Azeite, de oliva, extra virgem': ['Azeite de oliva', [], 0],
  'Óleo, de soja': ['Óleo de soja', ['oleo'], 0],
  'Açúcar, refinado': ['Açúcar', ['acucar'], 0],
  'Mel, de abelha': ['Mel', [], 0],
  'Coxinha de frango, frita': ['Coxinha de frango', ['coxinha', 'salgado'], 1],
  'Estrogonofe de carne': ['Strogonoff de carne', ['strogonoff', 'estrogonofe'], 1],
  'Estrogonofe de frango': ['Strogonoff de frango', ['strogonoff', 'estrogonofe'], 0],
  'Feijoada': ['Feijoada', [], 0],
  'Macarrão, molho bolognesa': ['Macarrão à bolonhesa', ['macarrao', 'espaguete', 'massa'], 0],
  'Tapioca, com manteiga': ['Tapioca com manteiga', ['beiju'], 0],
  'Cuscuz, de milho, cozido com sal': ['Cuscuz de milho', ['cuscuz'], 0],
  'Refrigerante, tipo cola': ['Refrigerante de cola', ['coca', 'coca cola', 'refri', 'guarana'], 0],
  'Cerveja, pilsen': ['Cerveja', ['cerva', 'chopp', 'chope', 'bebida alcoolica'], 1],
  'Cana, aguardente': ['Cachaça', ['pinga', 'aguardente', 'bebida alcoolica'], 1],
  'Refrigerante, tipo guaraná': ['Refrigerante de guaraná', ['guarana', 'refri'], 0],
  'Tomate, salada': ['Tomate', [], 0],
  'Alface, crespa, crua': ['Alface crespa', ['salada'], 0],
  'Cenoura, cozida': ['Cenoura cozida', [], 0],
  'Brócolis, cozido': ['Brócolis cozido', ['brocolis'], 0],
  'Atum, conserva em óleo': ['Atum em lata (no óleo)', ['atum'], 0],
  'Sardinha, conserva em óleo': ['Sardinha em lata (no óleo)', [], 0],
  'Amendoim, torrado, salgado': ['Amendoim torrado', [], 0],
  'Castanha-do-Brasil, crua': ['Castanha-do-Brasil', ['castanha'], 0],
  'Açaí, polpa, congelada': ['Açaí (polpa pura, sem açúcar)', ['acai'], 0],
  'Açaí, polpa, com xarope de guaraná e glucose': ['Açaí com xarope de guaraná', ['acai', 'acai na tigela'], 0],
  'Salmão, sem pele, fresco, grelhado': ['Salmão grelhado', [], 0],
  'Merluza, filé, assado': ['Merluza assada', ['peixe'], 0],
  'Hambúrguer, bovino, grelhado': ['Hambúrguer bovino grelhado', ['hamburguer'], 0],
};

// --- Medidas caseiras (gramas APROXIMADAS; o usuário pode corrigir no app) ---
// [rótulo, gramas]
const MEDIDAS = {
  'Arroz, tipo 1, cozido': [['colher de sopa', 25], ['colher de servir', 45], ['escumadeira', 90]],
  'Arroz, integral, cozido': [['colher de sopa', 25], ['colher de servir', 45], ['escumadeira', 90]],
  'Feijão, carioca, cozido': [['colher de sopa', 20], ['concha média', 100]],
  'Feijão, preto, cozido': [['colher de sopa', 20], ['concha média', 100]],
  'Lentilha, cozida': [['colher de sopa', 20], ['concha média', 100]],
  'Frango, peito, sem pele, grelhado': [['filé P', 80], ['filé M', 120], ['filé G', 160]],
  'Frango, peito, sem pele, cozido': [['filé P', 80], ['filé M', 120], ['filé G', 160], ['colher de servir (desfiado)', 40]],
  'Frango, filé, à milanesa': [['filé P', 70], ['filé M', 100], ['filé G', 140]],
  'Carne, bovina, patinho, sem gordura, grelhado': [['filé P', 80], ['filé M', 110], ['filé G', 150]],
  'Carne, bovina, miolo de alcatra, sem gordura, grelhado': [['filé P', 80], ['filé M', 110], ['filé G', 150]],
  'Carne, bovina, maminha, grelhada': [['filé P', 80], ['filé M', 110], ['filé G', 150]],
  'Carne, bovina, acém, moído, cozido': [['colher de sopa', 25], ['colher de servir', 50]],
  'Salmão, sem pele, fresco, grelhado': [['filé M', 120], ['filé G', 160]],
  'Merluza, filé, assado': [['filé P', 80], ['filé M', 120], ['filé G', 160]],
  'Hambúrguer, bovino, grelhado': [['unidade', 90]],
  'Ovo, de galinha, inteiro, cozido/10minutos': [['unidade', 50]],
  'Ovo, de galinha, inteiro, frito': [['unidade', 45]],
  'Omelete, de queijo': [['unidade (2 ovos)', 120]],
  'Pão, trigo, francês': [['unidade', 50], ['metade', 25]],
  'Pão, trigo, forma, integral': [['fatia', 25]],
  'Pão, de queijo, assado': [['unidade média', 40]],
  'Banana, prata, crua': [['unidade', 65]],
  'Banana, nanica, crua': [['unidade', 90]],
  'Maçã, Fuji, com casca, crua': [['unidade', 130]],
  'Mamão, Formosa, cru': [['fatia', 160]],
  'Laranja, baía, crua': [['unidade', 130]],
  'Laranja, baía, suco': [['copo', 200]],
  'Melancia, crua': [['fatia', 200]],
  'Batata, inglesa, cozida': [['unidade média', 100]],
  'Batata, doce, cozida': [['unidade média', 100]],
  'Mandioca, cozida': [['pedaço médio', 80]],
  'Queijo, mozarela': [['fatia', 20]],
  'Queijo, minas, frescal': [['fatia', 30]],
  'Queijo, requeijão, cremoso': [['colher de sopa', 30]],
  'Presunto, sem capa de gordura': [['fatia', 15]],
  'Iogurte, natural': [['pote', 170]],
  'Café, infusão 10%': [['xícara de cafezinho', 50], ['xícara', 150]],
  'Aveia, flocos, crua': [['colher de sopa', 15]],
  'Manteiga, com sal': [['colher de chá', 5], ['colher de sopa', 12]],
  'Azeite, de oliva, extra virgem': [['colher de sopa', 13]],
  'Óleo, de soja': [['colher de chá', 4], ['colher de sopa', 13]],
  'Açúcar, refinado': [['colher de chá', 5], ['colher de sopa', 15]],
  'Mel, de abelha': [['colher de chá', 7], ['colher de sopa', 20]],
  'Coxinha de frango, frita': [['coxinha de festa', 30], ['coxinha média', 80], ['coxinha grande', 120]],
  'Estrogonofe de carne': [['colher de servir', 60], ['concha', 140]],
  'Estrogonofe de frango': [['colher de servir', 60], ['concha', 140]],
  'Feijoada': [['concha', 150]],
  'Macarrão, molho bolognesa': [['colher de servir', 60], ['pegador', 110]],
  'Tapioca, com manteiga': [['unidade', 80]],
  'Cuscuz, de milho, cozido com sal': [['fatia', 100]],
  'Refrigerante, tipo cola': [['copo', 200], ['lata', 350]],
  'Cerveja, pilsen': [['lata', 350], ['long neck', 330], ['copo de chopp', 300]],
  'Cana, aguardente': [['dose', 50]],
  'Refrigerante, tipo guaraná': [['copo', 200], ['lata', 350]],
  'Tomate, salada': [['unidade média', 100]],
  'Alface, crespa, crua': [['prato de sobremesa', 30]],
  'Cenoura, cozida': [['colher de servir', 35]],
  'Brócolis, cozido': [['colher de servir', 35]],
  'Atum, conserva em óleo': [['lata (drenada)', 120]],
  'Amendoim, torrado, salgado': [['punhado', 30]],
  'Castanha-do-Brasil, crua': [['unidade', 4]],
  'Açaí, polpa, congelada': [['tigela pequena', 200], ['tigela média', 300], ['tigela grande', 500]],
  'Açaí, polpa, com xarope de guaraná e glucose': [['tigela pequena', 200], ['tigela média', 300], ['tigela grande', 500]],
};

// --- Receitas: ingredientes da TACO, em gramas COMO SERVIDO. Quantidades são suposições de receita-padrão. ---
// porcaoG = peso final aproximado de 1 porção. Receita é sempre ESTIMATIVA (incerteza `inc`).
const RECEITAS = [
  {
    slug: 'leite-integral-est', nome: 'Leite de vaca integral (estimativa)', busca: ['leite', 'leite integral'],
    nota: 'A TACO 4 não traz as calorias do leite integral líquido (marcado "em reavaliação"). Estimativa feita com o leite em pó integral da TACO diluído a 12,5 g de pó para cada 100 g de leite. Se preferir, cadastre o valor do rótulo da sua caixa.',
    porcaoG: 100, inc: 0.12, ing: [['Leite, de vaca, integral, pó', 12.5]], medidas: [['copo americano', 165], ['copo grande', 250]], comum: 1,
  },
  {
    slug: 'leite-desnatado-est', nome: 'Leite de vaca desnatado (estimativa)', busca: ['leite', 'leite desnatado'],
    nota: 'A TACO 4 não traz as calorias do leite desnatado UHT (marcado "em reavaliação"). Estimativa feita com o leite em pó desnatado da TACO diluído a 10 g de pó para cada 100 g de leite.',
    porcaoG: 100, inc: 0.12, ing: [['Leite, de vaca, desnatado, pó', 10]], medidas: [['copo americano', 165], ['copo grande', 250]],
  },
  {
    slug: 'cafe-com-leite', nome: 'Café com leite, sem açúcar (xícara)', busca: ['cafe com leite', 'pingado'],
    nota: 'Meia xícara de café coado e meia de leite integral (leite estimado pelo pó, ver "Leite de vaca integral (estimativa)").',
    porcaoG: 200, inc: 0.15, ing: [['Café, infusão 10%', 100], ['Leite, de vaca, integral, pó', 12.5]], comum: 1,
  },
  {
    slug: 'pao-manteiga', nome: 'Pão francês com manteiga', busca: ['pao com manteiga', 'pao na chapa'],
    nota: '1 pão francês (50 g) com 10 g de manteiga.',
    porcaoG: 60, inc: 0.15, ing: [['Pão, trigo, francês', 50], ['Manteiga, com sal', 10]], comum: 1,
  },
  {
    slug: 'pao-ovo', nome: 'Pão francês com ovo frito', busca: ['pao com ovo'],
    nota: '1 pão francês (50 g), 1 ovo frito (45 g) e 5 g de manteiga.',
    porcaoG: 100, inc: 0.15, ing: [['Pão, trigo, francês', 50], ['Ovo, de galinha, inteiro, frito', 45], ['Manteiga, com sal', 5]],
  },
  {
    slug: 'misto-quente', nome: 'Misto quente (pão francês)', busca: ['misto', 'sanduiche', 'americano'],
    nota: '1 pão francês (50 g), 30 g de queijo mussarela, 30 g de presunto e 5 g de manteiga na chapa.',
    porcaoG: 115, inc: 0.2, ing: [['Pão, trigo, francês', 50], ['Queijo, mozarela', 30], ['Presunto, sem capa de gordura', 30], ['Manteiga, com sal', 5]], comum: 1,
  },
  {
    slug: 'tapioca-queijo', nome: 'Tapioca com queijo', busca: ['tapioca'],
    nota: '35 g de fécula de mandioca (goma, antes de hidratar) e 30 g de queijo mussarela. O peso final inclui água da hidratação.',
    porcaoG: 100, inc: 0.2, ing: [['Fécula, de mandioca', 35], ['Queijo, mozarela', 30]],
  },
  {
    slug: 'cuscuz-ovo', nome: 'Cuscuz com ovo frito', busca: ['cuscuz'],
    nota: '100 g de cuscuz de milho cozido, 1 ovo frito (45 g) e 5 g de manteiga.',
    porcaoG: 150, inc: 0.15, ing: [['Cuscuz, de milho, cozido com sal', 100], ['Ovo, de galinha, inteiro, frito', 45], ['Manteiga, com sal', 5]],
  },
  {
    slug: 'iogurte-banana-aveia', nome: 'Iogurte natural com banana e aveia', busca: ['iogurte', 'vitamina'],
    nota: '1 pote de iogurte natural (170 g), 1 banana prata (65 g) e 1 colher de sopa de aveia (15 g).',
    porcaoG: 250, inc: 0.12, ing: [['Iogurte, natural', 170], ['Banana, prata, crua', 65], ['Aveia, flocos, crua', 15]],
  },
  {
    slug: 'acai-tigela', nome: 'Açaí na tigela com banana, aveia e mel', busca: ['acai', 'acai com granola', 'acai na tigela'],
    nota: 'A TACO não tem granola. Montado com 300 g de açaí com xarope de guaraná, 1 banana prata (65 g), 1 colher de sopa de aveia (15 g) e 1 colher de chá de mel (7 g). Se usar granola, cadastre o rótulo dela.',
    porcaoG: 387, inc: 0.2, ing: [['Açaí, polpa, com xarope de guaraná e glucose', 300], ['Banana, prata, crua', 65], ['Aveia, flocos, crua', 15], ['Mel, de abelha', 7]],
  },
  {
    slug: 'marmita-frango', nome: 'Marmita de frango: arroz, feijão, frango e legumes', busca: ['marmita', 'prato feito', 'pf', 'almoco', 'marmita fitness'],
    nota: '150 g de arroz branco, 100 g de feijão carioca, 120 g de peito de frango grelhado, 40 g de brócolis e 35 g de cenoura cozidos, 4 g de óleo.',
    porcaoG: 449, inc: 0.2, ing: [['Arroz, tipo 1, cozido', 150], ['Feijão, carioca, cozido', 100], ['Frango, peito, sem pele, grelhado', 120], ['Brócolis, cozido', 40], ['Cenoura, cozida', 35], ['Óleo, de soja', 4]], comum: 1,
  },
  {
    slug: 'marmita-carne', nome: 'Marmita de carne: arroz, feijão, bife e salada', busca: ['marmita', 'prato feito', 'pf', 'almoco'],
    nota: '150 g de arroz branco, 100 g de feijão carioca, 110 g de patinho grelhado, 30 g de alface e 50 g de tomate, 4 g de óleo.',
    porcaoG: 444, inc: 0.2, ing: [['Arroz, tipo 1, cozido', 150], ['Feijão, carioca, cozido', 100], ['Carne, bovina, patinho, sem gordura, grelhado', 110], ['Alface, crespa, crua', 30], ['Tomate, salada', 50], ['Óleo, de soja', 4]], comum: 1,
  },
  {
    slug: 'pizza-mussarela', nome: 'Pizza de mussarela (1 fatia)', busca: ['pizza'],
    nota: 'A TACO não tem pizza. Fatia de pizza de 8 pedaços: 45 g de farinha de trigo (massa), 40 g de queijo mussarela, 25 g de molho de tomate e 3 g de óleo. Peso final da fatia estimado em 100 g.',
    porcaoG: 100, inc: 0.25, ing: [['Farinha, de trigo', 45], ['Queijo, mozarela', 40], ['Tomate, molho industrializado', 25], ['Óleo, de soja', 3]], comum: 1,
  },
];

// --- Processamento ---
const byDesc = new Map(src.alimentos.map((a) => [a.descricao, a]));
const need = (d) => {
  const a = byDesc.get(d);
  if (!a) throw new Error(`Alimento não encontrado na TACO: "${d}"`);
  return a;
};

const num = (v) => (typeof v === 'number' ? v : null);
const FIELD = {
  k: ['composicao_centesimal', 'energia_kcal'],
  p: ['composicao_centesimal', 'proteina_g'],
  l: ['composicao_centesimal', 'lipideos_g'],
  c: ['composicao_centesimal', 'carboidrato_g'],
  f: ['composicao_centesimal', 'fibra_alimentar_g'],
  s: ['minerais', 'sodio_mg'],
};

const foods = src.alimentos.map((a) => {
  const rec = { i: a.id, n: a.descricao, g: a.grupo ? grupos.indexOf(a.grupo) : -1 };
  const q = {};
  for (const [short, [bloco, campo]] of Object.entries(FIELD)) {
    const v = num(a[bloco][campo]);
    rec[short] = v;
    if (v === null) q[short] = motivo((a.qualificadores ?? {})[campo]);
  }
  if (Object.keys(q).length) rec.q = q;
  const cur = CURADOS[a.descricao];
  if (cur) {
    if (cur[0] !== a.descricao) rec.d = cur[0];
    if (cur[1].length) rec.a = cur[1];
    if (cur[2]) rec.m = 1; // comum
  }
  return rec;
});

for (const k of Object.keys(CURADOS)) need(k);

// medidas por chave de alimento
const medidas = {};
for (const [desc, list] of Object.entries(MEDIDAS)) {
  medidas[`t:${need(desc).id}`] = list.map(([l, g]) => ({ l, g }));
}

// receitas
const receitas = RECEITAS.map((r) => {
  let k = 0, p = 0, l = 0, c = 0, f = 0, s = 0, fKnown = true, sKnown = true;
  const ing = r.ing.map(([desc, g]) => {
    const a = need(desc);
    const m = a.composicao_centesimal;
    const get = (blk, campo) => {
      const v = a[blk][campo];
      if (typeof v === 'number') return v;
      const mot = motivo((a.qualificadores ?? {})[campo]);
      if (mot === 'Tr' || mot === 'NA') return 0; // traço / não aplicável: não contribui, explícito (ND e RV continuam desconhecidos)
      return null;
    };
    const vk = get('composicao_centesimal', 'energia_kcal');
    const vp = get('composicao_centesimal', 'proteina_g');
    const vl = get('composicao_centesimal', 'lipideos_g');
    const vc = get('composicao_centesimal', 'carboidrato_g');
    if ([vk, vp, vl, vc].some((v) => v === null)) {
      throw new Error(`Ingrediente "${desc}" da receita "${r.nome}" tem macronutriente sem valor na TACO.`);
    }
    k += (vk * g) / 100; p += (vp * g) / 100; l += (vl * g) / 100; c += (vc * g) / 100;
    const vf = get('composicao_centesimal', 'fibra_alimentar_g');
    const vs = get('minerais', 'sodio_mg');
    if (vf === null) fKnown = false; else f += (vf * g) / 100;
    if (vs === null) sKnown = false; else s += (vs * g) / 100;
    void m;
    return { i: a.id, n: a.descricao, g };
  });
  const fator = 100 / r.porcaoG;
  const round = (x) => Math.round(x * 10) / 10;
  return {
    id: `r:${r.slug}`,
    n: r.nome,
    ...(r.busca?.length ? { a: r.busca } : {}),
    nota: r.nota,
    porcaoG: r.porcaoG,
    inc: r.inc,
    k: Math.round(k * fator), p: round(p * fator), l: round(l * fator), c: round(c * fator),
    f: fKnown ? round(f * fator) : null,
    s: sKnown ? Math.round(s * fator) : null,
    ing,
    ...(r.comum ? { m: 1 } : {}),
    med: [{ l: 'porção', g: r.porcaoG }, ...(r.medidas ?? []).map(([ml, g]) => ({ l: ml, g }))],
  };
});

writeFileSync(join(out, 'taco.json'), JSON.stringify({ grupos, foods }));
writeFileSync(join(out, 'medidas.json'), JSON.stringify(medidas));
writeFileSync(join(out, 'receitas.json'), JSON.stringify(receitas));
console.log(`taco.json: ${foods.length} alimentos · medidas: ${Object.keys(medidas).length} alimentos · receitas: ${receitas.length}`);
for (const r of receitas) console.log(`  ${r.id.padEnd(26)} ${String(r.k).padStart(4)} kcal/100 g · P ${r.p} · G ${r.l} · C ${r.c} · porção ${r.porcaoG} g`);
