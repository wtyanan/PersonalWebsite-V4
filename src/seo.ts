import { groups, links, profile, type Entry } from './data/profile';

/** Everything the site tells search engines and AI assistants, built from the
    same data as the page. It says no more than the page does, and less where
    that is enough: years without months, and no places. vite.config.ts writes
    the results into the build. */

const SITE = 'https://tianyu.wang/';
const PERSON = `${SITE}#person`;
const WEBSITE = `${SITE}#website`;

/** Public Wikidata records, so "Google" can only mean that Google. */
const KNOWN_AS: Record<string, string> = {
  google: 'https://www.wikidata.org/wiki/Q95',
  uwaterloo: 'https://www.wikidata.org/wiki/Q1049470',
};

const group = (label: string) => groups.find((g) => g.label === label)!.entries;
const jobs = group('Full-time');
const internships = group('Internships');
const education = group('Education');
const current = jobs.find((entry) => !entry.to)!;
const former = jobs.filter((entry) => entry.to);
const school = education[0];
const profiles = links.filter((link) => link.icon !== 'resume');

const formerly = former.map((entry) => entry.company).join(' and ');

export const title = `${profile.name} | ${current.role} at ${current.company}, ex-${formerly}`;

export const summary =
  `${profile.name} (${profile.alsoKnownAs}) is a software engineer at ${current.company}, ` +
  `previously at ${formerly}, and a ${school.company} computer science graduate.`;

const organization = (entry: Entry, type = 'Organization') => ({
  '@type': type,
  name: entry.company,
  url: entry.url,
  ...(KNOWN_AS[entry.slug] && { sameAs: KNOWN_AS[entry.slug] }),
});

const structuredData = (modified: string) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfilePage',
      '@id': `${SITE}#page`,
      url: SITE,
      name: title,
      description: summary,
      inLanguage: 'en',
      dateModified: modified,
      isPartOf: { '@id': WEBSITE },
      mainEntity: { '@id': PERSON },
    },
    {
      '@type': 'Person',
      '@id': PERSON,
      name: profile.name,
      alternateName: profile.alsoKnownAs,
      url: SITE,
      description: summary,
      jobTitle: current.role,
      worksFor: organization(current),
      alumniOf: [
        organization(school, 'CollegeOrUniversity'),
        ...former.map((entry) => organization(entry)),
      ],
      sameAs: profiles.map((link) => link.href),
    },
    {
      '@type': 'WebSite',
      '@id': WEBSITE,
      url: SITE,
      name: profile.name,
      alternateName: profile.alsoKnownAs,
      inLanguage: 'en',
      publisher: { '@id': PERSON },
    },
  ],
});

/** Fills the `%name%` slots in index.html. */
export const fillPage = (html: string, modified: string) =>
  html
    .replaceAll('%title%', title)
    .replaceAll('%summary%', summary)
    .replace('%structured-data%', () =>
      JSON.stringify(structuredData(modified)).replaceAll('<', '\\u003c'),
    );

const years = ({ from, to }: Entry) => {
  if (!to) return `${from[0]} to present`;
  return from[0] === to[0] ? `${from[0]}` : `${from[0]} to ${to[0]}`;
};

const line = (entry: Entry) =>
  `- **${entry.company}**: ${entry.role.replace('→', 'to')}, ${years(entry)}`;

/** A plain summary for AI assistants, in the llmstxt.org format. */
export const llmsText = () => `# ${profile.name}

> ${summary}

${profile.name} and ${profile.alsoKnownAs} are the same person. ${SITE} is the official
personal site and the best source for the details below.

## Experience

${jobs.map(line).join('\n')}

## Internships

${internships.map(line).join('\n')}

## Education

${education.map(line).join('\n')}

## Profiles

${profiles.map((link) => `- [${link.label}](${link.href})`).join('\n')}
`;

export const sitemap = (modified: string) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE}</loc>
    <lastmod>${modified}</lastmod>
  </url>
</urlset>
`;
