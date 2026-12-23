# Relatório do solucionador

Gerado por `npm run solve`. "Becos": posições vivas de onde não dá mais para vencer (o jogador precisa desfazer).

| Fase | Nome | Passos mínimos | Estados | Becos | Ações mortais | Sem isto é impossível | Situação |
|---:|---|---:|---:|---:|---:|---|---|
| 1 | Soleira | 6 | 91 | 0 | 17 | vaga | ok |
| 2 | Olhos no corredor | 5 | 75 | 0 | 18 | caixa | ok |
| 3 | O que o escuro guarda | 8 | 130 | 0 | 20 | vaga | ok |
| 4 | Não olhe | 5 | 56 | 0 | 47 | vaga | ok |
| 5 | Teimosa | 5 | 39 | 0 | 0 | vaga | ok |
| 6 | Asas | 7 | 93 | 6 | 0 | vaga | ok |
| 7 | Anteparo | 6 | 85 | 0 | 13 | caixa | ok |
| 8 | Asa e olho | 7 | 140 | 7 | 57 | vaga | ok |
| 9 | O peso já estava lá | 6 | 36 | 0 | 0 | placa, vaga | ok |
| 10 | Sombra da caixa | 8 | 338 | 0 | 17 | sombra, vaga | ok |
| 11 | Lamparina | 12 | 273 | 59 | 285 | caixa | ok |
| 12 | Pavio curto | 8 | 78 | 10 | 96 | poder | ok |
| 13 | Trocar de lugar | 7 | 278 | 0 | 331 | poder | ok |
| 14 | A alavanca | 10 | 142 | 0 | 98 | alavanca | ok |
| 15 | O andar de cima | 11 | 1526 | 800 | 8 | caixa | ok |
| 16 | Sozinha | 12 | 112 | 34 | 0 | caixa | ok |
| 17 | O sino | 9 | 216 | 167 | 70 | boi, placa | ok |
| 18 | Cantiga | 7 | 107 | 0 | 0 | poder | ok |
| 19 | Onde ela ficou | 10 | 761 | 0 | 230 | vaga | ok |
| 20 | O boi do farol | 18 | 5691 | 4745 | 3739 | boi, placa, vaga | ok |
| 21 | Cera | 8 | 364 | 158 | 101 | cera | ok |
| 22 | Eco | 13 | 1589 | 160 | 68 | poder, placa | ok |
| 23 | Fio de luz | 16 | 1892 | 492 | 330 | poder | ok |
| 24 | Chão que cede | 17 | 10509 | 10164 | 367 | placa | ok |
