import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { groups, type Entry } from '../data/profile';
import { BUILD_MONTH, currentMonth, duration, period } from '../months';
import { ArrowIcon } from './icons';

/** The colour grows from where the cursor comes in and shrinks to where it
    leaves, so its centre is set on both. CSS runs the animation itself. */
const placeFill = (event: PointerEvent<HTMLElement>) => {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--x', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--y', `${event.clientY - rect.top}px`);
};

function Row({ entry, now }: { entry: Entry; now: number }) {
  return (
    <li className="entry" onPointerEnter={placeFill} onPointerLeave={placeFill}>
      <span className="fill" aria-hidden="true" />
      <div className="entry-body">
        <img className="logo" src={`/logos/${entry.slug}.svg`} alt="" width={128} height={128} />
        <div className="what">
          <h3>
            <a href={entry.url} target="_blank" rel="noreferrer noopener">
              {entry.company}
              {/* The span moves, not the svg: browsers only hand transforms on
                  HTML elements to the compositor. */}
              <span className="arrow-slot">
                <ArrowIcon />
              </span>
            </a>
          </h3>
          <p>{entry.role}</p>
        </div>
        <div className="when">
          <p>
            <span>{period(entry)}</span>
            <span className="duration">{duration(entry, now)}</span>
          </p>
          <p className="place">{entry.location}</p>
        </div>
      </div>
    </li>
  );
}

export function History() {
  // Starts at the build month so hydration matches the prerendered page, then
  // moves to today, which only the current role's duration depends on.
  const [now, setNow] = useState(BUILD_MONTH);
  useEffect(() => setNow(currentMonth()), []);

  // Marks each row the first time it is on screen, which pops its logo in.
  const list = useRef<HTMLElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (changes) => {
        for (const { isIntersecting, target } of changes) {
          if (!isIntersecting) continue;
          (target as HTMLElement).dataset.seen = '';
          observer.unobserve(target);
        }
      },
      { threshold: 0.35 },
    );
    list.current?.querySelectorAll('.entry').forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  }, []);

  return (
    <main ref={list}>
      {groups.map((group) => (
        <section className="group" key={group.label}>
          <h2>{group.label}</h2>
          <ol>
            {group.entries.map((entry) => (
              <Row key={`${entry.slug}-${entry.from}`} entry={entry} now={now} />
            ))}
          </ol>
        </section>
      ))}
    </main>
  );
}
