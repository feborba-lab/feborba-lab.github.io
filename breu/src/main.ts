import 'pixi.js/unsafe-eval'; // funciona em páginas com política que proíbe eval
import './ui/styles.css';
import { Som } from './audio/audio.ts';
import { ESTILOS } from './render/estilos/index.ts';
import { Cena } from './render/scene.ts';
import { Jogo } from './ui/app.ts';

const cena = new Cena();
// Enquanto o estilo não é escolhido: `?estilo=papel` ou `?estilo=nanquim`.
const pedido = new URLSearchParams(location.search).get('estilo') as keyof typeof ESTILOS | null;
if (pedido && pedido in ESTILOS) cena.estilo = ESTILOS[pedido];
await cena.iniciar(document.getElementById('palco')!);
const som = new Som();
const jogo = new Jogo(cena, som);
jogo.iniciar();
document.body.classList.add('pronto');
// Gancho para os testes no navegador.
(window as unknown as { breu: unknown }).breu = { jogo, cena };
