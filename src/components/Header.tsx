import portrait from '../assets/portrait.jpg';
import { links, profile } from '../data/profile';
import { LinkIcon } from './icons';

export function Header() {
  return (
    <header className="header">
      <div className="header-row">
        <div className="who">
          <img className="portrait" src={portrait} width={36} height={36} alt="" />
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
            <a key={link.label} href={link.href} target="_blank" rel="noreferrer noopener">
              <LinkIcon name={link.icon} />
              <span className="link-label">{link.label}</span>
            </a>
          ))}
        </nav>
      </div>

      <h1>
        <span>{profile.name}</span>
      </h1>
    </header>
  );
}
