# Progresso

## Onde estamos
**Etapa 1 (planejamento) concluída.** Aguardando o dono ver o resumo antes da etapa 2.

- [x] 1. Planejamento: `CLAUDE.md`, `DESIGN.md`, `FASES.md`, este arquivo
- [ ] 2. Núcleo, testes, solucionador, visual provisório
- [ ] 3. Amostra vertical (fases 1–10) — parada para aprovação
- [ ] 4. Produção: Ato 1 · 2 · 3 · 4 · 5
- [ ] 5. História, final, créditos
- [ ] 6. Polimento
- [ ] 7. Entrega

## Próximo passo (etapa 2)
1. `breu/package.json` (Vite `base: '/breu/'`, porta 5175).
2. `src/core`: tipos, luz, ordem do turno, com testes por regra de `DESIGN.md` §3–6.
3. `src/solver` com o teste de atalho.
4. Fases 1–10 em JSON, aprovadas pelo solucionador.
5. Visual provisório jogável.

## Anotações de ambiente (versões vistas no npm em 23/12/2026)
- pixi.js 8.24.0, Vite 8.4.5, Vitest 5.1.2, @playwright/test 1.66.1, Capacitor 9.2.1.
- TypeScript mais recente é 7.1.2 (o resto do repositório usa 5.9): conferir a documentação antes de escolher.
- Capacitor CLI 9 exige Node ≥ 24; o ambiente remoto tem Node 22. Resolver antes da etapa 7.
- Playwright: usar o Chromium do ambiente; conferir a compatibilidade da versão ao instalar.

## Pendências para a etapa 3
- "Rodar com `--host` e abrir pela rede local" só funciona se o projeto rodar no computador do dono. Em sessão na nuvem o celular não alcança o servidor. Alternativas: publicar em `/breu/` no GitHub Pages (exige merge na `main` e um passo novo no CI) ou rodar no computador dele.
