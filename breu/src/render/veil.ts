/** A assinatura visual: compõe luz e breu com uma borda de tinta na água. */
import { defaultFilterVert, Filter, GlProgram, Sprite, Texture, UniformGroup } from 'pixi.js';
import type { Estilo } from './estilos/base.ts';
import { canvas, mistura, sorteio } from './util.ts';

const vertex = defaultFilterVert
  .replace('out vec2 vTextureCoord;', 'out vec2 vTextureCoord;\nout vec2 vUv;')
  .replace('vTextureCoord = filterTextureCoord();', 'vTextureCoord = filterTextureCoord();\n    vUv = aPosition;');

const fragment = /* glsl */ `
precision highp float;
in vec2 vUv;
out vec4 finalColor;
uniform sampler2D uLuz;
uniform sampler2D uBreu;
uniform sampler2D uMask;
uniform sampler2D uRuido;
uniform vec3 uTinta;
uniform vec3 uFio;
uniform vec3 uGota;
uniform float uForcaFio;
uniform float uOndula;
uniform float uCalor;
uniform float uTime;
uniform float uMotion;
uniform vec2 uCells;
uniform vec2 uSource;

// Ruído já assado na textura: R = fbm, G = ruído simples. Uma leitura no lugar de dezenas de contas.
float fbm(vec2 p) { return texture(uRuido, p / 32.0).r; }
float noise(vec2 p) { return texture(uRuido, p / 32.0).g; }

float mask(vec2 uv) {
  vec2 r = vec2(0.09) / uCells;
  return texture(uMask, uv).r * 0.36
    + (texture(uMask, uv + vec2(r.x, 0)).r + texture(uMask, uv - vec2(r.x, 0)).r
    + texture(uMask, uv + vec2(0, r.y)).r + texture(uMask, uv - vec2(0, r.y)).r) * 0.16;
}

void main() {
  float t = uTime * uMotion;
  vec2 p = vUv * uCells;

  // Borda: deforma a máscara com ruído que se move devagar.
  vec2 warp = vec2(fbm(p * 2.1 + vec2(t * 0.22, -t * 0.15)), fbm(p * 2.1 + vec2(31.0 - t * 0.18, t * 0.2))) - 0.5;
  float m = mask(vUv + warp * 0.34 * uOndula / uCells);
  float fios = fbm(p * 6.0 + warp * 3.0 + vec2(0.0, t * 0.35)) - 0.5;
  float v = m + fios * 0.42 * uOndula * (1.0 - abs(m - 0.5) * 2.0);
  float lit = smoothstep(0.47, 0.53, v);

  // O breu respira; a luz fica parada.
  vec2 resp = vec2(noise(p * 0.9 + t * 0.32), noise(p * 0.9 - t * 0.27 + 9.0)) - 0.5;
  vec4 breu = texture(uBreu, vUv + resp * 0.055 * uMotion / uCells);
  breu.rgb *= 0.86 + 0.14 * sin(t * 1.1 + fbm(p * 0.6) * 9.0);
  float nevoa = smoothstep(0.45, 0.95, fbm(p * 0.75 + vec2(t * 0.09, t * 0.04)));
  breu.rgb += vec3(0.02, 0.07, 0.10) * nevoa * breu.a;

  vec4 luz = texture(uLuz, vUv);
  float d = length((vUv - uSource) * uCells);
  luz.rgb *= mix(1.0 + 0.16 * uCalor, 1.0 - 0.2 * uCalor, smoothstep(0.2, 3.2, d));
  luz.rgb += vec3(0.10, 0.05, 0.0) * uCalor * (1.0 - smoothstep(0.0, 1.6, d)) * luz.a;

  vec4 col = mix(breu, luz, lit);

  // Franja de tinta: escura no centro da borda, com um fio claro do lado aceso.
  float franja = 1.0 - smoothstep(0.0, 0.17, abs(v - 0.47));
  col.rgb = mix(col.rgb, uTinta * col.a, franja * 0.86);
  float fio = 1.0 - smoothstep(0.0, 0.045, abs(v - 0.575));
  col.rgb += uFio * fio * uForcaFio * col.a;

  // Gotas de tinta soltas do lado escuro.
  float gota = smoothstep(0.71, 0.76, noise(p * 7.0 + vec2(t * 0.4, -t * 0.3))) * smoothstep(0.12, 0.3, m) * (1.0 - smoothstep(0.34, 0.47, m));
  col.rgb = mix(col.rgb, uGota * col.a, gota * 0.55);

  finalColor = col;
}
`;

/** Textura repetível 256×256: R = fbm, G = ruído de valor. Período de 32 unidades. */
function assarRuido(): Texture {
  const N = 256;
  const rnd = sorteio(91);
  const grade = (periodo: number): ((x: number, y: number) => number) => {
    const v = Array.from({ length: periodo * periodo }, rnd);
    const em = (x: number, y: number) => v[(y % periodo) * periodo + (x % periodo)]!;
    return (x, y) => {
      const i = Math.floor(x);
      const j = Math.floor(y);
      const fx = (x - i) ** 2 * (3 - 2 * (x - i));
      const fy = (y - j) ** 2 * (3 - 2 * (y - j));
      return mistura(mistura(em(i, j), em(i + 1, j), fx), mistura(em(i, j + 1), em(i + 1, j + 1), fx), fy);
    };
  };
  const [a, b, c] = [grade(32), grade(64), grade(128)];
  const [cv, ctx] = canvas(N, N);
  const img = ctx.createImageData(N, N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const u = (x / N) * 32;
      const w = (y / N) * 32;
      const i = (y * N + x) * 4;
      img.data[i] = 255 * (a(u, w) * 0.55 + b(u * 2, w * 2) * 0.3 + c(u * 4, w * 4) * 0.15);
      img.data[i + 1] = 255 * a(u, w);
      img.data[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  const t = Texture.from(cv);
  t.source.style.addressMode = 'repeat';
  return t;
}

let ruido: Texture | null = null;

export class Veu extends Sprite {
  private uniforms: UniformGroup;

  constructor(luz: Texture, breu: Texture, mascara: Texture, colunas: number, linhas: number, cores: Estilo['veu']) {
    ruido ??= assarRuido();
    super(Texture.WHITE);
    this.uniforms = new UniformGroup({
      uTime: { value: 0, type: 'f32' },
      uMotion: { value: 1, type: 'f32' },
      uCells: { value: new Float32Array([colunas, linhas]), type: 'vec2<f32>' },
      uSource: { value: new Float32Array([0.5, 0.5]), type: 'vec2<f32>' },
      uTinta: { value: new Float32Array(cores.tinta), type: 'vec3<f32>' },
      uFio: { value: new Float32Array(cores.fio), type: 'vec3<f32>' },
      uGota: { value: new Float32Array(cores.gota), type: 'vec3<f32>' },
      uForcaFio: { value: cores.forcaFio, type: 'f32' },
      uOndula: { value: cores.ondula, type: 'f32' },
      uCalor: { value: cores.calor, type: 'f32' },
    });
    this.filters = [
      new Filter({
        glProgram: GlProgram.from({ vertex, fragment, name: 'veu' }),
        resources: { uLuz: luz.source, uBreu: breu.source, uMask: mascara.source, uRuido: ruido.source, veu: this.uniforms },
        resolution: Math.min(window.devicePixelRatio || 1, 1.5),
      }),
    ];
  }

  atualizar(tempo: number, movimento: boolean, fx: number, fy: number): void {
    const u = this.uniforms.uniforms as { uTime: number; uMotion: number; uSource: Float32Array };
    u.uTime = tempo;
    u.uMotion = movimento ? 1 : 0;
    u.uSource[0] = fx;
    u.uSource[1] = fy;
  }
}
