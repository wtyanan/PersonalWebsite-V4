/** The light that crosses the threads behind the name (Ribbon.tsx) and then runs
    down the line through the history (below). Both count from one moment, so the
    second starts as the first arrives. Times in ms. */
export const LIGHT = { every: 14000, wait: 2000, cross: 2700 };

let start: number | undefined;
export const epoch = () => (start ??= performance.now());

const LIGHT_SPEED = 0.62; // px per ms
const STREAK = 160; // px, as tall as `.streak`
const STEPS = Array.from({ length: 33 }, (_, i) => i / 32);

/** Leaves gently and settles slowly. */
const ease = (p: number) => 1 - (1 - p ** 1.35) ** 3;

/** Layout position, which the entrance animation doesn't disturb. */
function topWithin(root: HTMLElement, element: HTMLElement) {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node && node !== root) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

/** Lights the line from today to the row in use. The lit line and its dots are
    drawn once, whole, over the plain ones. A window slides down over them while
    its content slides up by the same amount, so the drawing holds still and only
    its lit length changes: one motion, off the main thread. */
export function followRows(root: HTMLElement) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const find = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const surface = find('.surface');
  const pane = find('.lit');
  const drawing = find('.lit-drawing');
  const course = find('.course');
  const streak = find('.streak');
  const dots = [...root.querySelectorAll<HTMLElement>('.entry .dot')];
  const litDots = [...drawing.querySelectorAll<HTMLElement>('.dot')];

  let tops: number[] = []; // of the dots, from the first one
  let dotSize = 0;
  let height = 0;
  let light: Animation | undefined;
  let row: Element | null = null;
  let glide = { from: 0, to: 0, began: 0, ms: 1 };

  /** How much of the line is lit. At rest that is the first dot, today. */
  const lit = (now: number) => {
    const progress = Math.min(1, (now - glide.began) / glide.ms);
    return glide.from + (glide.to - glide.from) * ease(progress);
  };

  const moveTo = (to: number, instant = calm) => {
    // The browser's own animation clock, so a new glide starts exactly where the
    // one it interrupts is.
    const now = Number(document.timeline.currentTime);
    const from = instant ? to : lit(now);
    const ms = instant ? 1 : Math.min(700, 240 + Math.abs(to - from) * 0.5);
    glide = { from, to, began: now, ms };
    const shown = STEPS.map((p) => from + (to - from) * ease(p));
    const slide = (element: HTMLElement, sign: number) => {
      const animation = element.animate(
        shown.map((at) => ({ transform: `translateY(${sign * (at - height)}px)` })),
        { duration: ms, fill: 'forwards' },
      );
      animation.startTime = now;
    };
    slide(pane, 1);
    slide(drawing, -1);
  };

  const target = () => {
    const index = dots.findIndex((dot) => dot.parentElement === row);
    return tops[Math.max(0, index)] + dotSize;
  };

  const choose = (next: Element | null) => {
    if (next === row) return;
    row = next;
    moveTo(target());
  };

  const measure = () => {
    const places = dots.map((dot) => topWithin(surface, dot));
    dotSize = dots[0].offsetHeight;
    tops = places.map((top) => top - places[0]);
    height = tops[tops.length - 1] + dotSize;
    for (const element of [pane, course]) {
      element.style.top = `${places[0]}px`;
      element.style.height = `${height}px`;
    }
    litDots.forEach((dot, i) => (dot.style.top = `${tops[i]}px`));
    moveTo(target(), true);

    light?.cancel();
    if (calm) return;
    const past = `translateY(${height}px)`;
    light = streak.animate(
      [
        { transform: `translateY(${-STREAK}px)` },
        { transform: past, offset: (height + STREAK) / LIGHT_SPEED / LIGHT.every },
        { transform: past },
      ],
      { duration: LIGHT.every, delay: LIGHT.wait + LIGHT.cross, iterations: Infinity },
    );
    light.startTime = epoch();
  };

  const rowOf = (event: Event) => (event.target as Element).closest('.entry');
  const focused = () => root.querySelector(':focus-visible')?.closest('.entry') ?? null;
  const over = (event: PointerEvent) => {
    // Between rows the line stays where it is.
    if (event.pointerType === 'mouse') choose(rowOf(event) ?? row);
  };
  const focus = (event: FocusEvent) => {
    if ((event.target as Element).matches(':focus-visible')) choose(rowOf(event));
  };
  const leave = () => choose(focused());
  const blur = (event: FocusEvent) => {
    if (!root.contains(event.relatedTarget as Node | null)) choose(null);
  };

  const observer = new ResizeObserver(measure);
  observer.observe(root);
  root.addEventListener('pointerover', over);
  root.addEventListener('pointerleave', leave);
  root.addEventListener('focusin', focus);
  root.addEventListener('focusout', blur);

  return () => {
    observer.disconnect();
    light?.cancel();
    root.removeEventListener('pointerover', over);
    root.removeEventListener('pointerleave', leave);
    root.removeEventListener('focusin', focus);
    root.removeEventListener('focusout', blur);
  };
}
