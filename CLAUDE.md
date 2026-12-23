# CLAUDE.md

Este repositório tem **três projetos independentes**:

1. **Portfólio** (raiz, `src/`, `tests/`, `e2e/`): site pessoal de Fernando Borba. Não é o Bora. Não mexer nele ao trabalhar no Bora.
2. **Bora** (pasta `bora/`): app pessoal de treino e dieta. Publicado em `https://feborba-lab.github.io/bora/`.
3. **BREU** (pasta `breu/`): jogo mobile de puzzle. Regras próprias em `breu/CLAUDE.md`.

O restante deste arquivo é sobre o **Bora**.

## Quem é o dono do app
Não é programador. Tome as decisões técnicas sozinho, explique em português simples e só pergunte quando a resposta mudar o que ele vai ver ou usar. Trabalhe por fases e entregue algo que ele consiga abrir no celular ao fim de cada uma. Ele usa **Android** (Chrome). Nome: **Bora**. Cor de destaque: **laranja vibrante** (`#FF5B1F`; texto sobre o laranja é sempre escuro).

## Regras que não podem ser quebradas
1. **Nenhuma IA paga ou externa.** Nada de API do Claude, OpenAI, Gemini etc., nem chave de API. Inteligência = regra programada ou modelo rodando no aparelho.
2. **Funciona offline** depois da primeira abertura (inclusive a foto do prato). Única exceção: busca opcional de código de barras de produto novo (Open Food Facts).
3. **Sem login, sem servidor, sem custo mensal.** Dados e fotos só no aparelho.
4. **Tudo em português do Brasil**: comida brasileira, medidas caseiras, kg, vírgula decimal.
5. **Nunca inventar dados nutricionais nem resultados.** Todo alimento guarda a fonte. Estimativa aparece como estimativa. Não inventar números de acerto do modelo de foto: medir.
6. Modelo e bancos de dados são servidos pelo próprio app, nunca por site de terceiros.

## Segurança (já implementada em `src/domain/safety.ts` e `nutrition.ts`)
- Meta de calorias nunca abaixo da taxa basal calculada; perda nunca acima de 1% do peso por semana.
- Menor de 18, gestante, lactante, histórico de transtorno alimentar, doença que afete a dieta: **sem déficit, sem meta de calorias** (modo sem calorias) e orientação a procurar profissional.
- Dor no peito, tontura ou dor forte no treino: parar e procurar atendimento.
- Aviso de que o app não substitui médico, nutricionista ou educador físico.
- Hábitos (álcool, fumo) **não alteram as calorias** (não há fórmula confiável). Geram dicas e avisos de saúde.
- Tom sem culpa: nada de vermelho ou bronca ao passar da meta; sem "comida proibida"; conquistas por consistência, nunca por comer menos ou perder peso rápido; sequência semanal, não diária.

## Decisões técnicas tomadas
- **Stack**: React + TypeScript (strict) + Vite, PWA, Dexie (IndexedDB). Pasta `bora/` com `package.json` próprio. `base` do Vite = `/bora/`.
- **Offline**: service worker gerado no build (`vite.config.ts` + `src/sw-template.js`), pré-guarda todos os arquivos. Usa `ignoreVary` (sem isso o offline falhava com `Vary: Origin`). O service worker nunca toca o IndexedDB.
- **Dados de alimentos**: TACO 4ª ed. (NEPA/UNICAMP, 2011) em `bora/data-src/taco4.json` (conversão do PDF por github.com/IgorFZ/taco-br, MIT). Conferido contra o PDF oficial: ver `data-src/FONTE.md` e `scripts/verify_taco.py`. `npm run data` gera `src/data/*.json`.
- **Valores ausentes**: `Tr` (traço) e `NA` (não se aplica) não contribuem para somas, mas aparecem como tal. `ND` (não analisado) e `RV` (em reavaliação) deixam o valor desconhecido; nunca viram zero. Leite de vaca integral/desnatado não têm calorias na TACO 4: o app usa **estimativa calculada do leite em pó da TACO**, marcada como estimativa.
- **Receitas** (`scripts/build-data.mjs`): pratos que faltam na TACO (marmita, pizza, açaí na tigela etc.) são montados com ingredientes da TACO, mostram a composição e têm margem de incerteza. TACO não tem granola nem pizza.
- **Medidas caseiras**: pesos aproximados por alimento, marcados com `≈`, corrigíveis pelo usuário (`medidasUsuario`). Medida caseira = incerteza ±15%; peso digitado ±5%; receita ±12 a 25%; só calorias ±25%.
- **Metas**: Mifflin-St Jeor × fator de atividade; perder 10 a 20% (padrão 15%); ganhar 5 a 10% (padrão 7,5%); proteína 1,6 a 2,2 g/kg. Tudo editável, com piso na taxa basal.
- **Dia** vira à meia-noite no fuso do aparelho (`src/domain/dates.ts`). Semana de segunda a domingo.
- **Banco**: nunca apagar tabela/coluna numa versão nova; criar versão nova em `VERSOES` (`src/db/db.ts`) com `.upgrade()`. `tests/migracao.test.ts` guarda uma cópia congelada do formato v1 e falha se algo sumir.
- **Backup**: arquivo JSON (`app: 'bora'`, `versaoDados`). Importar substitui tudo numa transação. Lembrete mensal na tela Hoje.
- **Visual**: fonte Archivo (variável, embutida), números grandes condensados, sem degradê roxo, poucos cartões. Claro/escuro, `rem` para respeitar tamanho de fonte, `prefers-reduced-motion` respeitado.

## Fases
1. **Base** ✅ projeto, primeira abertura, metas, Hoje, TACO, busca e registro, backup. (versão atual)
2. Treino: free-exercise-db (~150 exercícios traduzidos, imagens comprimidas, conferir licença), planos, tela de treino, descanso por horário real, progressão.
3. Foto do prato: antes, teste pequeno do modelo no celular do dono (tamanho, velocidade, acerto entre as 5 opções, com fotos reais; não inventar o número). CLIP/MobileCLIP quantizado em Web Worker, vetores de texto pré-calculados, aprende com as fotos confirmadas.
4. Progresso e motivação: gráficos, tendência de peso, ajuste semanal (máx. 150 kcal), sequência, conquistas, resumo.
5. Extras: código de barras, cardápio, lista de compras, polimento.

Em toda fase: testes automáticos dos cálculos, abrir em tamanho de celular e usar como usuário, testar em modo avião, relatar em poucas linhas o que ficou pronto / como testar / o que não funcionou.

## Comandos (dentro de `bora/`)
```bash
npm install
npm run dev         # http://localhost:5174/bora/
npm test            # testes dos cálculos (Vitest)
npm run typecheck
npm run build       # gera ../dist/bora
npm run e2e         # testes no navegador, tamanho de celular (usa npm run preview)
npm run data        # regenera dados embutidos a partir de data-src/
npm run icons       # regenera ícones PNG
```

## Publicação
GitHub Pages pelo workflow `.github/workflows/ci.yml`: o portfólio vai na raiz e o Bora em `/bora/` (build do Bora entra em `dist/bora`). Só publica a partir da branch `main`.
