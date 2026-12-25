import portrait from '../assets/portrait.jpg';
import { links, profile } from '../data/profile';
import { trackPointer } from '../spotlight';
import { ArrowIcon, LinkIcon } from './icons';

export function Header() {
  return (
    <header className="header">
      <h1>{profile.name}</h1>
      <div className="header-row">
        <div className="who">
          <img className="portrait" src={portrait} width={32} height={32} alt="" />
          <p className="tagline">
            {profile.tagline.map((part, i) => (
              <span className="part" key={part}>
                {part}
                {i < profile.tagline.length - 1 && <span className="sep">|</span>}
              </span>
            ))}
          </p>
        </div>

        <nav className="links" aria-label="Profile links">
          {links.map((link) => (
            <a
              key={link.label}
              className="link"
              href={link.href}
              target="_blank"
              rel={link.icon === 'resume' ? 'nofollow noreferrer noopener' : 'me noopener'}
              onPointerMove={trackPointer}
            >
              {/* The anchor holds still and the face lifts, so a pointer on the
                  bottom edge never loses its hover. */}
              <span className="link-face">
                <span className="light" />
                <LinkIcon name={link.icon} />
                <span>{link.label}</span>
                <ArrowIcon />
              </span>
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
