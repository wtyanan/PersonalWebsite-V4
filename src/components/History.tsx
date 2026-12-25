import { useEffect, useRef, useState } from 'react';
import { groups, type Entry } from '../data/profile';
import { followRows } from '../line';
import { BUILD_MONTH, currentMonth, duration, iso, label } from '../months';
import { trackPointer } from '../spotlight';
import { ArrowIcon } from './icons';

type RowProps = { entry: Entry; now: number; first: boolean; last: boolean };

function Row({ entry, now, first, last }: RowProps) {
  return (
    <li className="entry" onPointerMove={trackPointer}>
      {/* The row's highlight, with a light in it that follows the pointer. */}
      <span className="glow" aria-hidden="true">
        <span className="light" />
      </span>
      {/* The line runs from the first dot to the last, so the ends stop there. */}
      {!first && <span className="track track-in" aria-hidden="true" />}
      {!last && <span className="track track-out" aria-hidden="true" />}
      <span className="dot" aria-hidden="true" />
      <img className="logo" src={`/logos/${entry.slug}.svg`} alt="" width={44} height={44} />
      <div className="what">
        <h3>
          <a href={entry.url} target="_blank" rel="noreferrer noopener">
            {entry.company}
            <ArrowIcon />
          </a>
        </h3>
        <p>{entry.role}</p>
      </div>
      <div className="when">
        <p>
          <time dateTime={iso(entry.from)}>{label(entry.from)}</time>
          {' - '}
          {entry.to ? <time dateTime={iso(entry.to)}>{label(entry.to)}</time> : 'Present'}
        </p>
        <p className="duration">{duration(entry, now)}</p>
      </div>
      <p className="place">{entry.location}</p>
    </li>
  );
}

export function History() {
  // Starts at the build month so hydration matches the prerendered page, then
  // moves to today, which only the current role's duration depends on.
  const [now, setNow] = useState(BUILD_MONTH);
  useEffect(() => setNow(currentMonth()), []);

  const ref = useRef<HTMLElement>(null);
  useEffect(() => (ref.current ? followRows(ref.current) : undefined), []);

  return (
    <main className="card" ref={ref} onPointerMove={trackPointer}>
      {/* Sits under the surface, so it shows only at the panel's 1px edge. */}
      <span className="glow" aria-hidden="true">
        <span className="light light-edge" />
      </span>
      <div className="surface">
        {groups.map((group, i) => (
          <section key={group.label}>
            <h2>{group.label}</h2>
            <ol>
              {group.entries.map((entry, j) => (
                <Row
                  key={`${entry.slug}-${entry.from}`}
                  entry={entry}
                  now={now}
                  first={i === 0 && j === 0}
                  last={i === groups.length - 1 && j === group.entries.length - 1}
                />
              ))}
            </ol>
          </section>
        ))}
        {/* The lit line, and the light that runs down it. line.ts sizes both. */}
        <div className="course" aria-hidden="true">
          <span className="streak" />
        </div>
        <div className="lit" aria-hidden="true">
          <div className="lit-drawing">
            {groups
              .flatMap((group) => group.entries)
              .map((entry) => (
                <span className="dot" key={`${entry.slug}-${entry.from}`} />
              ))}
          </div>
        </div>
      </div>
    </main>
  );
}
