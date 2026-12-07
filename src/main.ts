import '@fontsource/barlow/400.css';
import '@fontsource/barlow/500.css';
import '@fontsource/barlow/600.css';
import '@fontsource/barlow-condensed/400.css';
import '@fontsource/barlow-condensed/500.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import './styles/base.css';

import { dictionaries, pickLang, t, type Key, type Lang } from './content/i18n.ts';
import { renderHeroDrawing } from './blueprint/render.ts';
import { runStory } from './blueprint/animate.ts';
import { renderSystems } from './sections/systems.ts';
import { renderTabs, panelForHash, tabs } from './sections/tabs.ts';
import { mountMap } from './demos/map.ts';
import { mountAgent } from './demos/agent.ts';
import { mountSkillEng } from './demos/skilleng.ts';
import { mountInjection } from './demos/injection.ts';
import { mountEvals } from './demos/evals.ts';
import { mountDocuments } from './demos/documents.ts';
import { mountSupport } from './demos/support.ts';
import { mountTeam } from './demos/team.ts';
import { mountTriage } from './demos/triage.ts';
import { mountAnalyst } from './demos/analyst.ts';

const STORAGE_KEY = 'lang';

let lang: Lang = pickLang(location.search, safeGet(STORAGE_KEY));
let story: AbortController | null = null;
let activePanel = panelForHash(location.hash, (id) => document.getElementById(id));

function safeGet(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

function isKey(k: string): k is Key {
  return k in dictionaries.en;
}

function applyLang(next: Lang): void {
  lang = next;
  document.documentElement.lang = next === 'pt' ? 'pt-BR' : 'en';

  for (const el of document.querySelectorAll<HTMLElement>('[data-i18n]')) {
    const k = el.dataset.i18n ?? '';
    if (isKey(k)) el.textContent = t(next, k);
  }
  for (const el of document.querySelectorAll<HTMLElement>('[data-i18n-attr]')) {
    const [attr, k] = (el.dataset.i18nAttr ?? '').split(':');
    if (attr && k && isKey(k)) el.setAttribute(attr, t(next, k));
  }

  const drawing = document.getElementById('hero-drawing');
  if (drawing) drawing.innerHTML = renderHeroDrawing(next, t(next, 'hero.drawing.caption'));
  const list = document.getElementById('systems-list');
  if (list) list.innerHTML = renderSystems(next);

  for (const r of demoRenders) r();
  renderChrome();
  startStory();
}

/* ---------- sheets as tabs ---------- */

const tabList = document.getElementById('tabs');

function renderChrome(): void {
  if (tabList) tabList.innerHTML = renderTabs(lang, activePanel);
  tabs.forEach((tab, i) => {
    const panel = document.getElementById(`panel-${tab.id}`);
    if (!panel) return;
    panel.classList.toggle('is-active', tab.id === activePanel);
    panel.querySelector('.panel__next')?.remove();
    const next = tabs[i + 1];
    if (!next) return;
    const p = document.createElement('p');
    p.className = 'panel__next';
    const a = document.createElement('a');
    a.href = `#panel-${next.id}`;
    a.className = 'btn';
    a.textContent = `${t(lang, 'tab.next')}: ${next.no ? `${next.no} ` : ''}${t(lang, next.label)}`;
    p.append(a);
    panel.append(p);
  });
}

/** Shows the panel the hash points at, then scrolls to the target inside it, or to the top. */
function route(focusTab = false): void {
  const next = panelForHash(location.hash, (id) => document.getElementById(id));
  const changed = next !== activePanel;
  activePanel = next;
  renderChrome();
  const id = decodeURIComponent(location.hash.slice(1));
  const target = id && !id.startsWith('panel-') ? document.getElementById(id) : null;
  if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' });
  else if (changed || id.startsWith('panel-')) window.scrollTo({ top: 0, behavior: 'instant' });
  if (focusTab) document.getElementById(`tab-${activePanel}`)?.focus();
  document.getElementById(`tab-${activePanel}`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

addEventListener('hashchange', () => route());
tabList?.addEventListener('keydown', (e) => {
  const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (!step && e.key !== 'Home' && e.key !== 'End') return;
  e.preventDefault();
  const i = tabs.findIndex((tab) => tab.id === activePanel);
  const j = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + step + tabs.length) % tabs.length;
  history.pushState(null, '', `#panel-${tabs[j]!.id}`);
  route(true);
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function startStory(): void {
  story?.abort();
  story = null;
  // Two drawings ship (wide and compact); CSS shows one. Animate that one.
  const svg = [...document.querySelectorAll<SVGSVGElement>('#hero-drawing svg')].find((el) => el.getClientRects().length > 0);
  const status = document.getElementById('bp-status');
  if (!svg || !status || reducedMotion.matches || document.hidden || !drawingVisible) {
    if (status) status.textContent = '';
    return;
  }
  story = new AbortController();
  void runStory(svg, status, () => ({ s1: t(lang, 'bp.s1'), s2: t(lang, 'bp.s2'), s3: t(lang, 'bp.s3'), s4: t(lang, 'bp.s4') }), story.signal);
}

// Only animate while the drawing is on screen and the tab is visible.
let drawingVisible = true;
const holder = document.getElementById('hero-drawing');
if (holder) {
  new IntersectionObserver(([entry]) => {
    const now = entry?.isIntersecting ?? false;
    if (now === drawingVisible) return;
    drawingVisible = now;
    startStory();
  }).observe(holder);
}
document.addEventListener('visibilitychange', startStory);
matchMedia('(max-width: 760px)').addEventListener('change', startStory);
reducedMotion.addEventListener('change', startStory);

document.getElementById('lang-toggle')?.addEventListener('click', () => {
  const next: Lang = lang === 'en' ? 'pt' : 'en';
  try { localStorage.setItem(STORAGE_KEY, next); } catch { /* private mode */ }
  const url = new URL(location.href);
  if (next === 'pt') url.searchParams.set('lang', 'pt'); else url.searchParams.delete('lang');
  history.replaceState(null, '', url);
  applyLang(next);
});

document.getElementById('copy-email')?.addEventListener('click', async () => {
  const email = document.getElementById('email')?.textContent ?? '';
  const toast = document.getElementById('toast');
  try {
    await navigator.clipboard.writeText(email);
    if (toast) toast.textContent = t(lang, 'contact.copied');
  } catch {
    if (toast) toast.textContent = email;
  }
  setTimeout(() => { if (toast) toast.textContent = ''; }, 2500);
});

const demoRenders: Array<() => void> = [];
const mapRoot = document.getElementById('map-demo');
if (mapRoot) demoRenders.push(mountMap(mapRoot, () => lang));
const agentRoot = document.getElementById('agent-demo');
if (agentRoot) demoRenders.push(mountAgent(agentRoot, () => lang));
for (const [id, mount] of [['skills-demo', mountSkillEng], ['documents-demo', mountDocuments], ['support-demo', mountSupport], ['team-demo', mountTeam], ['triage-demo', mountTriage], ['analyst-demo', mountAnalyst], ['injection-demo', mountInjection], ['evals-demo', mountEvals]] as const) {
  const el = document.getElementById(id);
  if (el) demoRenders.push(mount(el, () => lang));
}

applyLang(lang);
document.documentElement.classList.add('js');
if (location.hash) route();
