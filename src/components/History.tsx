import { useEffect, useState } from 'react';
import { groups, type Entry } from '../data/profile';
import { BUILD_MONTH, currentMonth, duration, period } from '../months';
import { trackPointer } from '../spotlight';
import { ArrowIcon } from './icons';

function Row({ entry, now }: { entry: Entry; now: number }) {
  return (
    <li className="entry spotlight" onPointerMove={trackPointer}>
      <img
        className="logo"
        src={`/logos/${entry.slug}.png`}
        alt=""
        width={48}
        height={48}
        decoding="async"
      />
      <div className="entry-body">
        <h3>{entry.role}</h3>
        <p>
          <a href={entry.url} target="_blank" rel="noreferrer noopener">
            {entry.company}
            <ArrowIcon />
          </a>
        </p>
        <p className="meta">
          {period(entry)} · {duration(entry, now)}
        </p>
        <p className="meta">{entry.location}</p>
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
