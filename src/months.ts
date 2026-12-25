import type { Entry, Month } from './data/profile';

const NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Months on one number line, so ranges are plain arithmetic. */
const toIndex = ([year, month]: Month) => year * 12 + month - 1;

const label = ([year, month]: Month) => `${NAMES[month - 1]} ${year}`;

export const period = (entry: Entry) =>
  `${label(entry.from)} - ${entry.to ? label(entry.to) : 'Present'}`;

/** Counts both the first and the last month, as LinkedIn does. */
export const duration = (entry: Entry, now: number) => {
  const total = (entry.to ? toIndex(entry.to) : now) - toIndex(entry.from) + 1;
  const years = Math.floor(total / 12);
  const months = total % 12;
  return [
    years > 0 && `${years} yr${years > 1 ? 's' : ''}`,
    months > 0 && `${months} mo${months > 1 ? 's' : ''}`,
  ]
    .filter(Boolean)
    .join(' ');
};

/** Set by `define` in vite.config.ts. */
export const BUILD_MONTH = toIndex(__BUILD_MONTH__);

export const currentMonth = () => {
  const today = new Date();
  return toIndex([today.getFullYear(), today.getMonth() + 1]);
};
