/** Junta o jogo num único HTML (dist-single/breu.html) para abrir como página de teste. */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { build } from 'vite';

await build({
  logLevel: 'warn',
  build: { outDir: 'dist-single', rolldownOptions: { output: { codeSplitting: false } } },
});
const assets = readdirSync('dist-single/assets');
const ler = (ext) => assets.filter((f) => f.endsWith(ext)).map((f) => readFileSync(`dist-single/assets/${f}`, 'utf8')).join('\n');
const html = readFileSync('dist-single/index.html', 'utf8');
const corpo = html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>'));
mkdirSync('dist-single', { recursive: true });
writeFileSync(
  'dist-single/breu.html',
  `<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">\n<title>BREU</title>\n<meta name="claude:search" content="BREU é um jogo de puzzle para celular em que a luz decide o que existe. A pessoa guia uma menina e uma pequena criatura de luz por andares de um farol invertido, deslizando e tocando na tela. Visual de teatro de sombras; versão de teste com poucos andares.">\n<style>${ler('.css')}</style>\n</head>\n<body>${corpo}<script type="module">${ler('.js').replaceAll('</script', '<\\/script')}</script>\n</body>\n</html>\n`,
);
console.log('dist-single/breu.html', Math.round(readFileSync('dist-single/breu.html').length / 1024), 'KB');
