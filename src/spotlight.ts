import type { PointerEvent } from 'react';

/** Moves this element's own `.light` to the pointer, and not those of elements
    inside it. It is set directly: a custom property would restyle everything
    inside each time. */
export const trackPointer = (event: PointerEvent<HTMLElement>) => {
  if (event.pointerType !== 'mouse') return;
  const light = event.currentTarget.querySelector<HTMLElement>(':scope > * > .light');
  if (!light?.parentElement) return;
  const { left, top } = light.parentElement.getBoundingClientRect();
  light.style.transform = `translate(${event.clientX - left}px, ${event.clientY - top}px)`;
};
