import type { PointerEvent } from 'react';

/** Feeds the pointer position to the `.light` elements inside, as --mx / --my. */
export const trackPointer = (event: PointerEvent<HTMLElement>) => {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
};
