/** A assinatura visual: compõe luz e breu com uma borda de tinta na água. */
import { defaultFilterVert, Filter, GlProgram, Sprite, Texture, UniformGroup } from 'pixi.js';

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
uniform float uTime;
uniform float uMotion;
uniform vec2 uCells;
uniform vec2 uSource;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.13 + 7.3) * 0.3 + noise(p * 4.41 + 1.7) * 0.15; }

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
  float m = mask(vUv + warp * 0.34 / uCells);
  float fios = fbm(p * 6.0 + warp * 3.0 + vec2(0.0, t * 0.35)) - 0.5;
  float v = m + fios * 0.42 * (1.0 - abs(m - 0.5) * 2.0);
  float lit = smoothstep(0.47, 0.53, v);

  // O breu respira; a luz fica parada.
  vec2 resp = vec2(noise(p * 0.9 + t * 0.32), noise(p * 0.9 - t * 0.27 + 9.0)) - 0.5;
  vec4 breu = texture(uBreu, vUv + resp * 0.055 * uMotion / uCells);
  breu.rgb *= 0.86 + 0.14 * sin(t * 1.1 + fbm(p * 0.6) * 9.0);
  float nevoa = smoothstep(0.45, 0.95, fbm(p * 0.75 + vec2(t * 0.09, t * 0.04)));
  breu.rgb += vec3(0.02, 0.07, 0.10) * nevoa * breu.a;

  vec4 luz = texture(uLuz, vUv);
  float d = length((vUv - uSource) * uCells);
  luz.rgb *= mix(1.16, 0.80, smoothstep(0.2, 3.2, d));
  luz.rgb += vec3(0.10, 0.05, 0.0) * (1.0 - smoothstep(0.0, 1.6, d)) * luz.a;

  vec4 col = mix(breu, luz, lit);

  // Franja de tinta: escura no centro da borda, com um fio claro do lado aceso.
  float franja = 1.0 - smoothstep(0.0, 0.17, abs(v - 0.47));
  col.rgb = mix(col.rgb, vec3(0.012, 0.02, 0.045) * col.a, franja * 0.86);
  float fio = 1.0 - smoothstep(0.0, 0.045, abs(v - 0.575));
  col.rgb += vec3(1.0, 0.78, 0.45) * fio * 0.55 * col.a;

  // Gotas de tinta soltas do lado escuro.
  float gota = smoothstep(0.71, 0.76, noise(p * 7.0 + vec2(t * 0.4, -t * 0.3))) * smoothstep(0.12, 0.3, m) * (1.0 - smoothstep(0.34, 0.47, m));
  col.rgb = mix(col.rgb, vec3(0.62, 0.42, 0.22) * col.a, gota * 0.55);

  finalColor = col;
}
`;

export class Veu extends Sprite {
  private uniforms: UniformGroup<{
    uTime: { value: number; type: 'f32' };
    uMotion: { value: number; type: 'f32' };
    uCells: { value: Float32Array; type: 'vec2<f32>' };
    uSource: { value: Float32Array; type: 'vec2<f32>' };
  }>;

  constructor(luz: Texture, breu: Texture, mascara: Texture, colunas: number, linhas: number) {
    super(Texture.WHITE);
    this.uniforms = new UniformGroup({
      uTime: { value: 0, type: 'f32' },
      uMotion: { value: 1, type: 'f32' },
      uCells: { value: new Float32Array([colunas, linhas]), type: 'vec2<f32>' },
      uSource: { value: new Float32Array([0.5, 0.5]), type: 'vec2<f32>' },
    });
    this.filters = [
      new Filter({
        glProgram: GlProgram.from({ vertex, fragment, name: 'veu' }),
        resources: { uLuz: luz.source, uBreu: breu.source, uMask: mascara.source, veu: this.uniforms },
        resolution: Math.min(window.devicePixelRatio || 1, 2),
      }),
    ];
  }

  atualizar(tempo: number, movimento: boolean, fx: number, fy: number): void {
    const u = this.uniforms.uniforms;
    u.uTime = tempo;
    u.uMotion = movimento ? 1 : 0;
    u.uSource[0] = fx;
    u.uSource[1] = fy;
  }
}
