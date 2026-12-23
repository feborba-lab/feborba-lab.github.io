import 'pixi.js/unsafe-eval'; // funciona em páginas com política que proíbe eval
import './ui/styles.css';
import { Som } from './audio/audio.ts';
import { ESTILOS } from './render/estilos/index.ts';
import { Cena } from './render/scene.ts';
import { Jogo } from './ui/app.ts';

const cena = new Cena();
// Estilo pedido por `?estilo=bordado` ou `#bordado`.
const pedido = (new URLSearchParams(location.search).get('estilo') ?? (location.hash.slice(1) || 'tinta2')) as keyof typeof ESTILOS;
if (pedido in ESTILOS) cena.estilo = ESTILOS[pedido];
await cena.iniciar(document.getElementById('palco')!);
const som = new Som();
const jogo = new Jogo(cena, som);
jogo.iniciar();
document.body.classList.add('pronto');
// Gancho para os testes no navegador.
(window as unknown as { breu: unknown }).breu = { jogo, cena };

/** Só na página de comparação (`VITE_ESTILOS=tinta2,bordado,vitral`): um botão troca o visual. */
const comparar = ((import.meta as { env?: Record<string, string> }).env?.VITE_ESTILOS ?? '')
  .split(',')
  .filter((n): n is keyof typeof ESTILOS => n in ESTILOS);
if (comparar.length > 1) {
  const botao = document.createElement('button');
  botao.id = 'visual';
  const mostrar = (): void => {
    botao.textContent = `Visual: ${cena.estilo.nome} ›`;
  };
  botao.addEventListener('click', () => {
    const i = comparar.indexOf(cena.estilo.id);
    cena.trocarEstilo(ESTILOS[comparar[(i + 1) % comparar.length]!]);
    mostrar();
  });
  document.body.append(botao);
  requestAnimationFrame(() => {
    if (!comparar.includes(cena.estilo.id)) cena.trocarEstilo(ESTILOS[comparar[0]!]);
    mostrar();
  });
}
