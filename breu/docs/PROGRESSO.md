# Progresso

## Onde estamos
**Fim da noite de 23/12/2026. Ler `BOM_DIA.md`.** Esperando o dono: visual (tinta refinada, bordado ou vitral) e opinião sobre as fases 1–10.

- [x] 1. Planejamento
- [x] 2. Núcleo, testes, solucionador, fases 1–10
- [ ] 3. Amostra vertical — fases 1–10 aprovadas por solucionador e crítico; visual ainda provisório
- [ ] 4. Produção (rascunhos lógicos: 11, 13, 14 em `rascunhos/`) · [ ] 5. História · [ ] 6. Polimento · [ ] 7. Entrega

## Modo de trabalho pedido pelo dono
- Criação na conversa principal. Subagentes só para pesquisa e crítica.
- Toda fase passa pelo solucionador (`npm run solve`) e pelo `critico-de-puzzle`. Sem descoberta clara, refazer.
- Difícil = poucas peças, solução curta e surpreendente. Clima delicado e triste. Dificuldade cresce aos poucos.
- Não instalar nada sem mostrar antes (na noite de 23/12 foi liberado instalar; nada foi instalado).

## Ferramentas
- `node scripts/testar.ts 3 r11` — solução, atalhos e sobras.
- `python3 scripts/fases-ato1.py`, `scripts/rascunhos.py`, `scripts/tabela.py`.
- `VITE_ATE=10 VITE_ESTILOS=tinta2,bordado,vitral node scripts/single-file.mjs && node scripts/conferir-pagina.mjs 10` — página de teste.
- Página privada: https://claude.ai/artifact/PXqx3JyKJLpVSAfehD4NJF

## Anotações de ambiente (versões vistas no npm em 23/12/2026)
- pixi.js 8.24.0, Vite 8.4.5, Vitest 5.1.2, @playwright/test 1.66.1, Capacitor 9.2.1.
- TypeScript mais recente é 7.1.2 (o resto do repositório usa 5.9): conferir a documentação antes de escolher.
- Capacitor CLI 9 exige Node ≥ 24; o ambiente remoto tem Node 22. Resolver antes da etapa 7.
- Playwright: usar o Chromium do ambiente; conferir a compatibilidade da versão ao instalar.

## Pendências para a etapa 3
- "Rodar com `--host` e abrir pela rede local" só funciona se o projeto rodar no computador do dono. Em sessão na nuvem o celular não alcança o servidor. Alternativas: publicar em `/breu/` no GitHub Pages (exige merge na `main` e um passo novo no CI) ou rodar no computador dele.
