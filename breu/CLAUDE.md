# BREU

Jogo mobile de puzzle narrativo, 100 fases feitas à mão. **Regra central: a luz decide o que existe.**
Projeto independente dentro deste repositório: não mexer no portfólio nem no Bora.

Leia nesta ordem: `docs/PROGRESSO.md` (onde paramos), `docs/DESIGN.md` (regras e decisões), `docs/FASES.md` (as 100 fases).

## Regras que não podem ser quebradas
1. O núcleo é puro (`estado + ação → novo estado`), sem DOM, PixiJS, relógio ou acaso. Jogo, desfazer, testes e solucionador usam o mesmo núcleo.
2. Nenhuma fase entra no jogo sem passar no solucionador (solução existe; sem a mecânica principal fica impossível, exceto respiro).
3. Nada de geração aleatória de fases nem layout reciclado. Duas fases não podem ter a mesma ideia.
4. Arte, som e música são gerados em código. Nada de terceiros. Nada copiado de Dungeons of Dreadrock, Planet of Lana ou Limbo.
5. Legibilidade acima da beleza. Nada depende só de cor. Toque ≥ 44 px. Textos em português e inglês.
6. Sem anúncios, compras, login, coleta de dados. Funciona offline.
7. Sem texto explicando mecânica. No máximo uma frase de história por ato.
8. TypeScript estrito. Nenhum "TODO" nem recurso provisório na entrega. O que ficar abaixo do pedido é dito claramente.

## Etapas e pontos de parada
1. Planejamento ← **parar e mostrar resumo**
2. Núcleo, testes, solucionador, visual provisório
3. Amostra vertical (fases 1–10 em qualidade final) ← **parar e esperar aprovação**
4. Produção, um ato por vez ← mostrar capturas ao fim de cada ato
5. História, final, créditos
6. Polimento
7. Entrega (Android, instruções iOS, README)

Commit a cada avanço, com `docs/PROGRESSO.md` atualizado.

## Stack
TypeScript estrito, Vite, PixiJS 8, Capacitor, Vitest, Playwright (Chromium já instalado no ambiente remoto; não rodar `playwright install`).

## Comandos (dentro de `breu/`; passam a valer na etapa 2)
```bash
npm install
npm run dev          # http://localhost:5175/breu/  (--host para abrir na rede local)
npm test             # núcleo, fases e partida completa
npm run typecheck
npm run solve        # solucionador em todas as fases; escreve docs/RELATORIO-SOLVER.md
npm run solve -- 12  # uma fase
npm run build
npm run e2e          # navegador em tamanho de celular
npm run shots        # capturas de todas as fases
```
