# Progresso

## Onde estamos
**23/12/2026: as 100 salas existem e passam no solucionador, com cenas de fim de ato e o final. Falta gente jogando.**

- [x] 1. Planejamento · [x] 2. Núcleo, testes, solucionador
- [x] 3. Amostra (o dono pediu para seguir até o fim sem parar por ato)
- [x] 4. Produção: salas 1–100 (`src/levels/`, tabelas em `docs/fases/atoN.md`, que valem mais que o plano de `FASES.md`)
- [x] 5. História: abertura, cenas do meio, fim de cada ato e final
- [ ] 6. Polimento (ver "Fraco" abaixo) · [ ] 7. Entrega (Android, iOS, README)

### Conferências
`npm test` (solucionador nas 100), `npm run e2e` (primeiras 10 e a última, com gestos), `VITE_ATE=100 node scripts/single-file.mjs && node scripts/conferir-pagina.mjs 100` (as 100 na página).

### Fraco (dito pelos agentes que construíram as salas)
- Nenhuma das 100 foi testada com gente jogando; nomes, dicas e dificuldade são palpite.
- Curva irregular dentro dos atos; várias salas têm casas sem uso (peças ajustadas por busca).
- Muitos becos (dependem do desfazer): 22, 51, 53, 71, 74, 76, 99.
- Curtas ou rasas: 25, 26, 30, 61, 75, 86. Ideias próximas: 64 e 65; 36 e 39.
- 36–38 não usam a planta; 59 mostra o pavio sem precisar dele; 80 é longa (28 passos).
- Em várias salas do ato 1 (1–7, 9, 10, 13, 14, 16, 17, 20) o tabuleiro continua quase o mesmo de antes.

## Modo de trabalho pedido pelo dono
- Criação na conversa principal. Subagentes só para pesquisa e crítica.
- Toda fase passa pelo solucionador (`npm run solve`) e pelo `critico-de-puzzle`. Sem descoberta clara, refazer.
- Difícil = poucas peças, solução curta e surpreendente. Clima delicado e triste. Dificuldade cresce aos poucos.
- Não instalar nada sem mostrar antes (na noite de 23/12 foi liberado instalar; nada foi instalado).

## Ferramentas
- `node scripts/testar.ts 3 r11` — solução, atalhos e sobras.
- `python3 scripts/fases-ato1.py`, `scripts/fases-ato1b.py` (11–20), `node scripts/ajustar.ts scripts/projetos/pNN.ts` (testa posições), `scripts/rascunhos.py`, `scripts/tabela.py`.
- `VITE_ATE=24 node scripts/single-file.mjs && node scripts/conferir-pagina.mjs 24` — página de teste.
- Página privada: https://claude.ai/artifact/PXqx3JyKJLpVSAfehD4NJF

## Anotações de ambiente (versões vistas no npm em 23/12/2026)
- pixi.js 8.24.0, Vite 8.4.5, Vitest 5.1.2, @playwright/test 1.66.1, Capacitor 9.2.1.
- TypeScript mais recente é 7.1.2 (o resto do repositório usa 5.9): conferir a documentação antes de escolher.
- Capacitor CLI 9 exige Node ≥ 24; o ambiente remoto tem Node 22. Resolver antes da etapa 7.
- Playwright: usar o Chromium do ambiente; conferir a compatibilidade da versão ao instalar.

## Pendências para a etapa 3
- "Rodar com `--host` e abrir pela rede local" só funciona se o projeto rodar no computador do dono. Em sessão na nuvem o celular não alcança o servidor. Alternativas: publicar em `/breu/` no GitHub Pages (exige merge na `main` e um passo novo no CI) ou rodar no computador dele.

## 23/12 — salas 1 a 10 refeitas na ordem de ensino
1 chamar · 2 mandar · 3 empurrar/Quieto · 4 caixa que cai · 5 laje (nova) · 6 laje cobrada · 7 Olho · 8 Olho e caixa · 9 mariposa · 10 mariposa e Olho.
"Sombra da caixa" (antiga 10) saiu do jogo e está em `rascunhos/`. Na tela: risco no chão da laje à porta, setinha com o próximo passo das criaturas, linha fraca da visão do Olho, mãos da Nina no que dá para empurrar, "não" da Vaga.

## 23/12 — desafios (andares 25 a 28)
Salas com três elementos, geradas por `scripts/fases-desafios.py`. Crítico: 25 boa (resolvida); 26 a 28 não resolvidas por ele em poucas tentativas. Esperando a opinião do dono antes de levar esse nível para a sequência principal.
