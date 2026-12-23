# BREU — Design

O pedido original manda. Este documento registra como os pontos em aberto foram decididos.

## 1. Pilares
- **A luz decide o que existe.** Toda fase se resolve movendo luz (ou, no Ato 4, perdendo-a).
- **Uma sala, uma ideia.** Começa com "o jogador vai achar X, mas descobre Y".
- **Determinismo.** Mesmas ações, mesmo resultado. O mundo só anda quando o jogador age.
- **Errar é barato.** Desfazer ilimitado, reinício instantâneo, morte de menos de 1 s.

## 2. Tabuleiro
- No máximo **7 colunas × 10 linhas**, retrato. Em 360 px de largura, célula de 51 px (≥ 44 px).
- Cada célula tem **duas versões**: `luz` e `breu`. A versão real agora depende de a célula estar iluminada.
- Terrenos: chão, parede, vazio, saída (escada), placa, leito de maré, canteiro (planta).
- Objetos (independem da camada): caixa, espelho, estátua/Quieto, fósforo, lampião, lanterna, porta.

## 3. Luz
- Vaga ilumina distância Manhattan ≤ 2, com linha de visão. Fontes fixas têm raio próprio (1 a 3).
- **A propagação da luz usa a versão iluminada das células** (mais os objetos). Uma célula que a luz alcança já está, por definição, na versão iluminada; assim não há ciclo "a parede some, a luz passa, a parede volta". Consequência clara para o jogador: parede que só existe no breu nunca segura a luz; parede que existe na luz segura, e ela mesma aparece.
- Linha de visão é uma tabela fixa: em linha reta de 2, a célula do meio não pode ser opaca; na diagonal (1,1), passa se ao menos um dos dois cantos for transparente.
- Opacos: parede, caixa, estátua, Quieto, moita, porta fechada. Nina não faz sombra.

## 4. Ações (cada uma gasta 1 turno)
| Ação | Gesto | Regra |
|---|---|---|
| Andar / empurrar | deslizar | Validado contra a versão real **antes** da ação. Nina não entra em parede nem vazio por vontade própria (sem gastar turno). |
| Mandar Vaga | tocar na célula | Mesma linha ou coluna, caminho sem opacos na versão atual. Voa sobre vazio. Não pousa em célula cuja versão iluminada é parede, nem sobre objeto. |
| Chamar Vaga | tocar em Nina **ou em Vaga** | Mesma regra de linha livre. |
| Esperar | segurar ~0,4 s | — |
| Riscar fósforo (Ato 4) | tocar em Nina | Mesmo gesto, novo sentido. |

Aceitar o toque em Vaga como "chamar" faz o final usar um gesto que o jogador repetiu o jogo inteiro.

Junto de Nina, Vaga ocupa a célula dela e a acompanha: a luz anda com Nina.

## 5. Ordem do turno (testada caso a caso)
1. Ação do jogador (mover, empurrar, Vaga voa).
2. Luz recalculada.
3. Células trocam de versão.
4. Objetos caem. (Maré e plantas avançam aqui.)
5. Criaturas agem, em ordem de leitura (linha, depois coluna).
6. Placas e portas atualizam; verificação de morte ou vitória. **Morte vence vitória.**

Se uma placa muda uma porta ou fonte de luz no passo 6, os passos 2–4 rodam mais uma vez, sem as criaturas agirem de novo.

## 6. Casos-limite
- **Nina e a transição:** se a célula dela virar parede ou vazio, morre.
- **Caixa e parede que surge:** a parede **guarda** a caixa. Ela fica inerte lá dentro e volta quando a parede some. (Dá para esconder objetos em paredes.)
- **Caixa e vazio:** cai e preenche **só aquela versão** da célula, que vira chão para sempre; a caixa some. A outra versão não muda.
- **Caixa e vazio que surge:** mesma regra, no passo 4.
- **Vaga:** nunca morre. Se uma parede surgir onde ela está, fica embutida e segue iluminando.
- **Quietos:** não sobem na escada; só andam no breu, um passo em direção a Nina: eixo de maior distância primeiro (empate: vertical); se bloqueado, o outro eixo; senão, fica. Não entram em célula iluminada, parede ou vazio. O que acabou de cair no breu gasta um turno **acordando** (abre os olhos). Iluminado, é estátua: empurrável, pesa, faz sombra.
- **Plantas:** no breu, um estágio por turno: broto (pisável) → moita (opaca, bloqueia). Cipó cresce sobre o vazio, um passo por turno, formando ponte. Na luz, secam na hora.
- **Espelhos (Ato 3):** bloco diagonal empurrável. Quando a luz de Vaga o atinge em linha reta, lança um facho a 90° que segue até o primeiro opaco (pode passar por outro espelho).
- **Maré:** alavancas-concha mudam o nível. Com água alta, leitos ficam intransponíveis para Nina e caixas **flutuam**, virando piso.
- **Fósforo:** raio 1, dura N turnos mostrados na chama; um na mão por vez.
- **Sino (Ato 4):** tocado, atrai os Quietos até o som (ondas visíveis) em vez de Nina.
- **Lanterna (Ato 5):** lampião empurrável; com Vaga dentro, raio 3 e a luz se move quando Nina o empurra.

Regras de uma ou poucas salas (cada uma entra no núcleo com teste próprio):
- **Farol que pisca (20):** fonte de teto ligada 1 turno a cada 5, com contagem visível.
- **Giro (50):** só a apresentação muda; deslizar segue a tela.
- **Reflexo (55):** segunda Nina que repete os movimentos espelhados e pesa nas placas.
- **Cortejo (77):** Quietos que repetem os passos de Nina com 1 turno de atraso.
- **Engrenagens (95, 96):** movimentos ou placas que deslocam lanterna ou espelhos fixos.

## 7. Momentos que quebram a expectativa
50 (tela gira), 61 (Vaga não responde), 75 (só Vaga), 100 (fase 1 espelhada), mais: **11** (o desenho no chão é o próprio número), **20** (o farol pisca), **33** (não mexer), **38** (Vaga se recusa), **40** (o Quieto abre caminho), **55** (o reflexo anda sozinho), **71** (empurrar o número do andar para dentro da sala), **79** (escuro total, guiado por pegadas e som), **99** (Vaga foge da escada).

Duas interpretações minhas:
- **Fase 75 está no ato sem Vaga.** É tratada como uma **lembrança**: somos a luz da mãe guiando os primeiros passos de Nina. Vira pista forte da revelação. Nina anda em frente e vira à direita ao encontrar obstáculo.
- **Fases 1 e 100 são projetadas juntas.** Na 1, o caminho existe na luz; na 100 (espelhada e trocada) ele só existe no breu, e a única forma de ter breu total é tocar em Vaga e apagá-la.

## 8. História
Sem diálogo. Uma frase por ato:
1. "Na vila de Nina, faz anos que ninguém vê a noite."
2. "Lá embaixo, as coisas ainda crescem."
3. "Ela cantava para o mar dormir."
4. "Agora é só você."
5. "Eu só queria que nada te machucasse."

Pistas: Vaga pulsa quando ouve a canção (fases 4, 29); se põe entre Nina e o primeiro Quieto (22); hesita diante de retratos (12, 38); o desenho de altura de criança na parede (17); a luva da faroleira (58); a lembrança (75).

Cenas de 10 a 25 s, puláveis: abertura, fim de cada ato (20, 40, 60, 80), lembrança da 75, final.

## 9. Arte
- Teatro de sombras: papel recortado e tinta, camadas com paralaxe leve, grão, névoa.
- **Luz:** geométrica, quente, parada. **Breu:** orgânico, frio, respirando. A borda é um shader de tinta na água (máscara de luz distorcida por ruído animado, com franja mais escura). É onde vai o maior esforço.
- Legibilidade: chão, parede, vazio e perigo se distinguem por **forma e textura**, não só cor. A outra versão das células a até 1 casa da borda aparece como contorno tênue (parede: hachura; vazio: pontilhado; chão: linha contínua).
- Reduzir movimento: sem paralaxe, borda sem ondulação, giro da fase 50 vira esmaecimento.

## 10. Som
Web Audio. Uma ambiência por ato, passos por superfície, filtro passa-baixa no breu. Canção de ninar original de 5 notas: aparece com 2, 3 e 4 notas ao longo do jogo e só se completa na fase 100. Tudo tem equivalente visual.

## 11. Arquitetura
```
breu/src/core/    núcleo puro: tipos, luz, turno, leitura de fases
breu/src/solver/  BFS/A* sobre o núcleo, relatórios
breu/src/levels/  001.json … 100.json
breu/src/render/  PixiJS
breu/src/audio/   Web Audio
breu/src/ui/      menus, corte vertical do farol, i18n pt/en, salvamento
breu/tests/
```

Formato de fase (resumo):
```json
{
  "id": 2, "nome": {"pt": "…", "en": "…"}, "ideia": {"pt": "…", "en": "…"},
  "principal": "vaga", "respiro": false,
  "luz":  ["#####", "#...#"],
  "breu": ["#####", "#._.#"],
  "objetos": [{"tipo": "caixa", "em": [2, 1]}],
  "dicas": [{"pt": "…", "en": "…"}, {"pt": "…", "en": "…"}, {"pt": "…", "en": "…"}],
  "solucao": "gravada pelo solucionador"
}
```

## 12. Solucionador
- BFS para a solução mínima; A* quando o espaço de estados crescer.
- **Teste de atalho:** cada fase declara `principal`; o solucionador desliga essa regra (ex.: Vaga não voa; caixas não se empurram; só a camada da luz; plantas não crescem) e exige que fique impossível. Respiro é isento e marcado.
- Relatório: passos mínimos, estados explorados, becos sem saída.
- A dificuldade da tabela é uma **previsão**; o relatório manda, e a ordem das fases pode mudar.

## Criaturas e peças (pedido do dono, 23/12/2026)
Nenhuma é explicada em texto: o jogo mostra, e morrer só volta um turno (automático).

| Peça | Poder | Fraqueza | Entra na |
|---|---|---|:--:|
| Quieto | no escuro anda um passo por turno até Nina | na luz vira pedra, empurrável; cai no vazio | 2 |
| Olho | acordado na luz, mata em linha reta (linha visível) | dorme no escuro; caixa, pedra ou mariposa tapam | 4 |
| Número do andar | tocado, cai na sala e vira bloco | só uma vez | 5 |
| Mariposa | voa um passo por turno até a Vaga; pousada nela, apaga a luz | vai aonde a luz for; Nina não a deixa passar | 6 |
| Chão rachado (`r`) | desaba depois que Nina sai | dá para cruzar uma vez | regra pronta, sem sala ainda |

Ordem do turno: ação → luz → quedas → Quietos → mariposas → placas → parede/vazio/Quieto matam → escada vence → Olho.

## Ato 1 ampliado (noite de 23/12/2026)

- **A escada só leva adiante com a Vaga junto.** Exceção: salas em que ela está perdida (16 a 18).
- **Morrer recomeça a sala**, depois de mostrar o culpado. O desfazer ainda devolve o turno anterior.
- **Dois andares** na mesma sala, ligados por escada em espiral; o que cai no vão de cima aparece na mesma casa de baixo.
- **Poderes** (botão que só aparece na sala que o empresta): pavio curto (12), trocar de lugar (13), cantiga (18). Prontos no motor e ainda sem sala: giz, fio, eco, sombra.
- **Peças:** lamparina empurrável, alavanca, cortina (passa gente, não passa luz), espelho e farol, espinhos em ritmo, chão rachado, pilar rachado. Sem sala ainda: espelho, farol, espinhos, chão rachado.
- **Boi:** só enxerga Nina **iluminada**, em linha reta; abaixa a cabeça (linha tracejada), investe no turno seguinte, não freia no vão, quebra pilar rachado, fica tonto dois turnos.
- **Boneca de cera:** só anda iluminada, três passos, derrete e vira chão. Sem sala ainda.

### Arco do ato
1–10 descobrir a luz e as criaturas · 11–15 empurrar luz e pegar poderes · fim do 15: a Vaga sobe sozinha ·
16–18 Nina sem ela · 19 volta um andar para buscá-la · 20 o boi do farol.

## Controles (revisto em 23/12, a pedido do dono)
- Dois retratos grandes, **Nina** e **Vaga**: o aceso é quem o dedo mexe. Um anel no chão marca a escolhida.
- Com Nina: setas nas casas para onde dá para andar; deslizar ou tocar na seta. Tocar nela chama a Vaga (ou espera, se já juntas).
- Com a Vaga: anéis nas casas que ela alcança; tocar manda e a escolha volta para Nina.
- Deslizar sempre anda com Nina. Tocar longe com Nina pisca o retrato da Vaga.
- Morte: **recomeça a sala** (substitui qualquer menção anterior a "voltar um turno").
