import { Fragment } from 'react';
import portrait from '../assets/portrait.jpg';
import { links, profile } from '../data/profile';
import { trackPointer } from '../spotlight';
import { LinkIcon } from './icons';

export function Header() {
  return (
    <header className="header">
      <div className="identity">
        <img className="portrait" src={portrait} width={48} height={48} alt="" />
        <div>
          <h1>{profile.name}</h1>
          <p className="tagline">
            {profile.tagline.map((part, i) => (
              <Fragment key={part}>
                {i > 0 && <span className="sep">|</span>}
                <span className="part">{part}</span>
              </Fragment>
            ))}
          </p>
        </div>
      </div>

      <nav className="links" aria-label="Profile links">
        {links.map((link) => (
          <a
            key={link.label}
            className="link spotlight"
            href={link.href}
            target="_blank"
            rel="noreferrer noopener"
            onPointerMove={trackPointer}
          >
            <LinkIcon name={link.icon} />
            <span>{link.label}</span>
          </a>
        ))}
      </nav>
    </header>
  );
}
