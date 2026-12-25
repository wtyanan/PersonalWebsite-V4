import type { PointerEvent } from 'react';

/** Moves the `.light` elements inside to the pointer. It sets them directly: a
    custom property on the card would restyle every element in it each time. */
export const trackPointer = (event: PointerEvent<HTMLElement>) => {
  if (event.pointerType !== 'mouse') return;
  const { left, top } = event.currentTarget.getBoundingClientRect();
  const to = `translate(${event.clientX - left}px, ${event.clientY - top}px)`;
  for (const light of event.currentTarget.querySelectorAll<HTMLElement>('.light')) {
    light.style.transform = to;
  }
};
