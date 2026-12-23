# Progresso

## Onde estamos
**Parado esperando o dono escolher o estilo visual:** A (tinta), B (teatro de papel) ou C (nanquim). Ver no jogo com `?estilo=papel` ou `?estilo=nanquim`; imagens com `node scripts/estilos.mjs`.

- [x] 1. Planejamento
- [x] 2. Núcleo, testes, solucionador, fases 1–10
- [ ] 3. Amostra vertical — arte, som, gestos e telas prontos em versão A; falta escolher o estilo, aplicar os consertos, refazer fases e a aprovação
- [ ] 4. Produção · [ ] 5. História · [ ] 6. Polimento · [ ] 7. Entrega

## Modo de trabalho pedido pelo dono
- Criação fica na conversa principal. Subagentes só para pesquisa e crítica.
- Críticos em `.claude/agents/` (carregam em sessão nova): `critico-de-arte` e `critico-de-puzzle` (joga com `scripts/jogar.ts`).
- **Toda fase passa pelo solucionador e pelo critico-de-puzzle.** Sem descoberta clara, refazer.
- Difícil = poucas peças, solução curta e surpreendente. Nunca sala grande com muitos passos.
- Não instalar nada sem mostrar antes.

## Depois da escolha
1. Consertos do crítico de arte no estilo escolhido. Em B: caixa fora do laranja da parede; paredes contínuas sem chanfro; Vaga 1,5x com contorno; borda com franjas de tinta escura; tabuleiro ~15% maior; círculo tracejado mais claro. Valem para qualquer estilo: Vaga pequena, tabuleiro pequeno, marca tracejada ambígua.
2. Refazer fases. Crítico (23/12/2026): sem descoberta 9, 8, 6, 2 e 1 (a 1 pode ficar como tutorial); 7 fraca; boas 4, 3, 5, 10.
3. Aplicar `PESQUISA.md`: testar remover cada peça (automatizar no solucionador).

## Anotações de ambiente (versões vistas no npm em 23/12/2026)
- pixi.js 8.24.0, Vite 8.4.5, Vitest 5.1.2, @playwright/test 1.66.1, Capacitor 9.2.1.
- TypeScript mais recente é 7.1.2 (o resto do repositório usa 5.9): conferir a documentação antes de escolher.
- Capacitor CLI 9 exige Node ≥ 24; o ambiente remoto tem Node 22. Resolver antes da etapa 7.
- Playwright: usar o Chromium do ambiente; conferir a compatibilidade da versão ao instalar.

## Pendências para a etapa 3
- "Rodar com `--host` e abrir pela rede local" só funciona se o projeto rodar no computador do dono. Em sessão na nuvem o celular não alcança o servidor. Alternativas: publicar em `/breu/` no GitHub Pages (exige merge na `main` e um passo novo no CI) ou rodar no computador dele.
