# Relatório do solucionador

Gerado por `npm run solve`. "Becos": posições vivas de onde não dá mais para vencer (o jogador precisa desfazer).

| Fase | Nome | Passos mínimos | Estados | Becos | Ações mortais | Sem isto é impossível | Situação |
|---:|---|---:|---:|---:|---:|---|---|
| 1 | A porta do porão | 6 | 91 | 0 | 17 | vaga | ok |
| 2 | Luz apagada | 8 | 130 | 0 | 20 | vaga | ok |
| 3 | O sapo da cisterna | 5 | 75 | 0 | 18 | caixa | ok |
| 4 | O caixote do pai | 5 | 39 | 0 | 0 | vaga | ok |
| 5 | A pedra que afunda | 11 | 506 | 208 | 0 | placa | ok |
| 6 | O barulho na parede | 6 | 36 | 0 | 0 | placa, vaga | ok |
| 7 | O olho na fresta | 5 | 56 | 0 | 47 | vaga | ok |
| 8 | O sapo que ficou | 10 | 313 | 14 | 40 | placa | ok |
| 9 | O gato do faroleiro | 7 | 93 | 6 | 0 | vaga | ok |
| 10 | O gato na frente | 7 | 140 | 7 | 57 | vaga | ok |
| 11 | Gato no colo | 7 | 50 | 2 | 10 | vaga | ok |
| 12 | O lampião da escada | 8 | 338 | 0 | 17 | sombra, vaga | ok |
| 13 | Troca comigo | 7 | 278 | 0 | 331 | poder | ok |
| 14 | Atrás da cortina | 10 | 142 | 0 | 98 | alavanca | ok |
| 15 | O quarto de cima | 11 | 1492 | 1074 | 26 | placa, caixa | ok |
| 16 | Sem ela | 12 | 112 | 34 | 0 | caixa | ok |
| 17 | O boi no corredor | 10 | 166 | 119 | 33 | boi, placa | ok |
| 18 | A cantiga de dormir | 8 | 357 | 94 | 141 | poder, placa | ok |
| 19 | Onde ela ficou | 12 | 455 | 224 | 56 | vaga, placa | ok |
| 20 | O boi do farol | 18 | 5691 | 4745 | 3739 | boi, placa, vaga | ok |
| 21 | A boneca de vela | 8 | 364 | 158 | 101 | cera | ok |
| 22 | As tábuas do porão | 17 | 10509 | 10164 | 367 | placa | ok |
| 23 | A linha da pipa | 16 | 1892 | 492 | 330 | poder | ok |
| 24 | Quem ficou segurando | 13 | 1589 | 160 | 68 | poder, placa | ok |
| 25 | A primeira raiz | 5 | 25 | 0 | 5 | planta, vaga | ok |
| 26 | Atrás da moita | 5 | 41 | 0 | 24 | planta, vaga | ok |
| 27 | O toco no pasto | 18 | 3078 | 89 | 2145 | boi, placa, planta | ok |
| 28 | A travessia do sapo | 13 | 794 | 178 | 218 | quieto, planta, placa | ok |
| 29 | Duas sementes | 9 | 58 | 1 | 65 | planta, vaga | ok |
| 30 | A horta esquecida | 7 | 342 | 0 | 0 | respiro | ok |
| 31 | Miado no mato | 8 | 407 | 34 | 23 | planta, vaga | ok |
| 32 | A caixa de brinquedos | 12 | 460 | 248 | 36 | planta, caixa, placa | ok |
| 33 | Pingos de vela | 12 | 1749 | 303 | 652 | cera, planta | ok |
| 34 | Vai você primeiro | 19 | 1655 | 643 | 77 | poder, planta, placa | ok |
| 35 | O que a linha alcança | 15 | 964 | 533 | 87 | poder, planta, placa | ok |
| 36 | Colo emprestado | 11 | 12226 | 2453 | 6245 | caixa, placa, vaga | ok |
| 37 | Três coisas no escuro | 12 | 23330 | 1909 | 23334 | quieto, caixa, vaga | ok |
| 38 | A porteira velha | 22 | 3513 | 48 | 3640 | boi, placa, vaga | ok |
| 39 | Debaixo da figueira | 16 | 1874 | 4 | 403 | planta, caixa, placa | ok |
| 40 | Onde o boi deitou | 25 | 18315 | 9457 | 10594 | boi, planta, placa, vaga | ok |
| 41 | O espelho do corredor | 11 | 130 | 10 | 0 | facho | ok |
| 42 | O gato no colo | 10 | 290 | 153 | 38 | facho | ok |
| 43 | O sapo na laje | 14 | 250 | 88 | 15 | facho | ok |
| 44 | A alga debaixo da cama | 7 | 50 | 0 | 6 | facho, planta | ok |
| 45 | A caixa no tanque | 4 | 30 | 0 | 0 | mare | ok |
| 46 | Voltar para buscar | 11 | 175 | 38 | 0 | mare, caixa, placa | ok |
| 47 | O olho no fundo | 11 | 382 | 0 | 90 | mare | ok |
| 48 | Luz no teto do quarto | 8 | 269 | 145 | 0 | respiro | ok |
| 49 | Atrás da caixa | 13 | 1834 | 0 | 31 | mare, caixa | ok |
| 50 | Metade acordada | 8 | 241 | 10 | 54 | duplas, vaga | ok |
| 51 | Cada coisa no seu lugar | 18 | 2815 | 1571 | 0 | mare, caixa | ok |
| 52 | O boi na enchente | 17 | 248 | 14 | 121 | mare, boi | ok |
| 53 | A pedra que afundou | 20 | 1257 | 688 | 229 | mare, quieto | ok |
| 54 | Fechar os olhos dele | 10 | 432 | 119 | 178 | caixa, vaga | ok |
| 55 | O recado pelo espelho | 11 | 235 | 190 | 11 | facho, vaga | ok |
| 56 | Os dois sapos | 20 | 1497 | 97 | 370 | facho | ok |
| 57 | Ela ficou lá longe | 18 | 355 | 97 | 52 | facho, quieto | ok |
| 58 | Uma luva na água | 9 | 192 | 0 | 62 | mare, poder | ok |
| 59 | Luzinha cansada | 10 | 494 | 0 | 320 | mare, facho | ok |
| 60 | O farol no fundo do mar | 18 | 224 | 12 | 0 | mare, facho | ok |
| 61 | Silêncio | 7 | 10 | 0 | 0 | duplas | ok |
| 62 | O poste da esquina | 7 | 26 | 8 | 0 | sombra, caixa | ok |
| 63 | Os fósforos da cozinha | 6 | 30 | 4 | 11 | poder | ok |
| 64 | Um palito só | 11 | 48 | 33 | 4 | poder, duplas | ok |
| 65 | A rua de casa | 18 | 113 | 87 | 23 | poder, duplas | ok |
| 66 | Atrás da cortina | 8 | 26 | 12 | 14 | poder | ok |
| 67 | A porta da vizinha | 13 | 43 | 27 | 4 | poder | ok |
| 68 | O sino da escola | 7 | 28 | 4 | 23 | sino | ok |
| 69 | Duas igrejas | 20 | 95 | 24 | 80 | sino, placa | ok |
| 70 | A janela de baixo | 15 | 73 | 47 | 0 | placa, caixa | ok |
| 71 | Os dois buracos | 12 | 81 | 58 | 7 | poder, caixa | ok |
| 72 | Varal | 16 | 184 | 57 | 36 | respiro | ok |
| 73 | Lampião na calçada | 17 | 119 | 58 | 0 | caixa | ok |
| 74 | A pedra do quintal | 10 | 159 | 137 | 37 | poder, quieto, caixa | ok |
| 75 | Primeiros passos | 11 | 12 | 0 | 0 | respiro | ok |
| 76 | O boi da feira | 10 | 164 | 128 | 28 | boi, poder | ok |
| 77 | A praça | 21 | 160 | 97 | 105 | quieto, placa, caixa | ok |
| 78 | Janela acesa | 7 | 83 | 71 | 0 | facho, caixa | ok |
| 79 | Breu total | 14 | 70 | 45 | 38 | planta | ok |
| 80 | A catedral | 28 | 92 | 45 | 58 | poder, sino, placa | ok |
| 81 | De volta | 6 | 46 | 0 | 7 | vaga | ok |
| 82 | Dentro do vidro | 8 | 52 | 0 | 23 | lanterna | ok |
| 83 | No colo | 14 | 107 | 0 | 22 | lanterna, placa | ok |
| 84 | Quem ficou acordado | 14 | 378 | 3 | 282 | lanterna, vaga | ok |
| 85 | Atrás da porta | 19 | 407 | 73 | 54 | lanterna, placa, vaga | ok |
| 86 | A janela do corredor | 8 | 2078 | 677 | 199 | facho | ok |
| 87 | Os vasos da varanda | 13 | 597 | 131 | 134 | planta | ok |
| 88 | Voltas no quintal | 16 | 591 | 10 | 194 | duplas, lanterna | ok |
| 89 | O palito guardado | 18 | 275 | 245 | 117 | poder | ok |
| 90 | Degraus | 9 | 64 | 0 | 70 | duplas | ok |
| 91 | Hora do jantar | 16 | 1608 | 972 | 643 | sino | ok |
| 92 | O gato lá fora | 9 | 1479 | 0 | 285 | lanterna | ok |
| 93 | Cera no pires | 12 | 742 | 649 | 304 | cera | ok |
| 94 | Pés de sombra | 18 | 259 | 0 | 116 | poder, lanterna | ok |
| 95 | A bacia cheia | 14 | 10347 | 6073 | 672 | mare, caixa | ok |
| 96 | O sótão | 16 | 1477 | 819 | 269 | placa | ok |
| 97 | A música dela | 13 | 2918 | 1295 | 807 | poder, placa | ok |
| 98 | Quando o boi deita | 18 | 7989 | 4364 | 4745 | boi, lanterna, placa | ok |
| 99 | Não desce | 24 | 22402 | 10679 | 19976 | lanterna, placa | ok |
| 100 | Boa noite | 8 | 162 | 0 | 34 | respiro | ok |
