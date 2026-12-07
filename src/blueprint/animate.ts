import { wide, compact, type Route } from './model.ts';

const sleep = (ms: number, signal: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    const id = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => { clearTimeout(id); reject(signal.reason); }, { once: true });
  });

/** Point at distance d along an orthogonal polyline. */
export function pointAt(points: Route['points'], d: number): readonly [number, number] {
  let left = d;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left <= seg) {
      const k = seg === 0 ? 0 : left / seg;
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
    left -= seg;
  }
  return points[points.length - 1]!;
}

function travel(dot: SVGCircleElement, route: Route, speed: number, signal: AbortSignal): Promise<void> {
  const total = route.points.reduce((n, p, i, all) => (i ? n + Math.hypot(p[0] - all[i - 1]![0], p[1] - all[i - 1]![1]) : 0), 0);
  const duration = (total / speed) * 1000;
  dot.classList.add('is-moving');
  return new Promise((resolve, reject) => {
    const start = performance.now();
    const frame = (now: number): void => {
      if (signal.aborted) { reject(signal.reason); return; }
      const k = Math.min(1, (now - start) / duration);
      const eased = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      const [x, y] = pointAt(route.points, eased * total);
      dot.setAttribute('cx', String(x));
      dot.setAttribute('cy', String(y));
      if (k < 1) requestAnimationFrame(frame); else resolve();
    };
    requestAnimationFrame(frame);
  });
}

export interface StepTexts { s1: string; s2: string; s3: string; s4: string }

/**
 * One loop, told as a short story: the agent configures the CRM, a deal is won,
 * the event waits in the queue and lands in the ERP. Stops when aborted.
 */
export async function runStory(svg: SVGSVGElement, status: HTMLElement, texts: () => StepTexts, signal: AbortSignal): Promise<void> {
  const agentDot = svg.querySelector<SVGCircleElement>('.bp-pulse-agent');
  const eventDot = svg.querySelector<SVGCircleElement>('.bp-pulse-event');
  const routes = (svg.classList.contains('bp--compact') ? compact : wide).routes;
  const agentRoute = routes.find((r) => r.kind === 'agent');
  const eventRoutes = routes.filter((r) => r.kind === 'event');
  if (!agentDot || !eventDot || !agentRoute || eventRoutes.length !== 2) return;

  const hot = (id: string, on: boolean): void => {
    svg.querySelector(`[data-id="${id}"]`)?.classList.toggle('is-hot', on);
  };
  const say = (s: string): void => { status.textContent = s; };
  const hide = (dot: SVGCircleElement): void => { dot.classList.remove('is-moving'); };

  try {
    for (;;) {
      say(texts().s1);
      await travel(agentDot, agentRoute, 90, signal);
      hide(agentDot);
      hot('m2', true); hot('m8', true);
      await sleep(1300, signal);
      hot('m2', false); hot('m8', false);

      say(texts().s2);
      hot('m1', true);
      await sleep(1100, signal);
      hot('m1', false);

      say(texts().s3);
      await travel(eventDot, eventRoutes[0]!, 120, signal);
      hot('queue', true);
      await sleep(900, signal);
      hot('queue', false);
      await travel(eventDot, eventRoutes[1]!, 220, signal);
      hide(eventDot);

      say(texts().s4);
      hot('erp', true);
      await sleep(1600, signal);
      hot('erp', false);
      await sleep(700, signal);
    }
  } catch {
    // aborted: leave the drawing at rest
    hide(agentDot); hide(eventDot);
    for (const id of ['m1', 'm2', 'm8', 'queue', 'erp']) hot(id, false);
  }
}
