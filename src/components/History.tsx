import { useEffect, useState, type CSSProperties } from 'react';
import { groups, type Entry } from '../data/profile';
import { BUILD_MONTH, currentMonth, duration, period } from '../months';
import { trackPointer } from '../spotlight';
import { ArrowIcon } from './icons';

function Row({ entry, now }: { entry: Entry; now: number }) {
  return (
    <li className="entry">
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
          <span>{period(entry)}</span>
          <span className="duration">{duration(entry, now)}</span>
        </p>
        <p className="place">{entry.location}</p>
      </div>
    </li>
  );
}

export function History() {
  // Starts at the build month so hydration matches the prerendered page, then
  // moves to today, which only the current role's duration depends on.
  const [now, setNow] = useState(BUILD_MONTH);
  useEffect(() => setNow(currentMonth()), []);

  return (
    <main>
      {groups.map((group, i) => (
        <section
          className="card"
          key={group.label}
          style={{ '--i': i } as CSSProperties}
          onPointerMove={trackPointer}
        >
          {/* One light under the surface shows only at the card's 1px edge; the
              other falls on the surface itself. */}
          <span className="light light-edge" aria-hidden="true" />
          <div className="surface">
            <span className="light" aria-hidden="true" />
            <h2>{group.label}</h2>
            <ol>
              {group.entries.map((entry) => (
                <Row key={`${entry.slug}-${entry.from}`} entry={entry} now={now} />
              ))}
            </ol>
          </div>
        </section>
      ))}
    </main>
  );
}
