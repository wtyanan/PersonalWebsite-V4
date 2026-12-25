export type Link = {
  label: string;
  href: string;
  icon: 'linkedin' | 'github' | 'resume';
};

/** Year and month, 1-based: `[2021, 8]` is August 2021. */
export type Month = [year: number, month: number];

export type Entry = {
  /** Used to look up `/logos/<slug>.svg`; one file per company. */
  slug: string;
  company: string;
  /** The company's own site - LinkedIn company pages gate logged-out visitors. */
  url: string;
  role: string;
  from: Month;
  /** Omitted while the role is current. */
  to?: Month;
  location: string;
};

export type Group = {
  label: string;
  entries: Entry[];
};

export const profile = {
  name: 'Terry Wang',
  /** For search engines: the name in the domain. Not shown on the page. */
  alsoKnownAs: 'Tianyu Wang',
  tagline: ['Software Engineer @ Cresta', 'Ex-Google', 'UWaterloo'],
};

export const links: Link[] = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/wtyanan/', icon: 'linkedin' },
  { label: 'Résumé', href: 'https://drive.proton.me/urls/0DTXKBD88C#HPO89fOMbVv9', icon: 'resume' },
  { label: 'GitHub', href: 'https://github.com/wtyanan', icon: 'github' },
];

export const groups: Group[] = [
  {
    label: 'Full-time',
    entries: [
      {
        slug: 'cresta',
        company: 'Cresta',
        url: 'https://cresta.com',
        role: 'Software Engineer',
        from: [2025, 12],
        location: 'Remote, Canada',
      },
      {
        slug: 'google',
        company: 'Google',
        url: 'https://about.google',
        role: 'Software Engineer II → III',
        from: [2021, 8],
        to: [2025, 10],
        location: 'Kitchener, ON → Los Angeles, CA',
      },
    ],
  },
  {
    label: 'Internships',
    entries: [
      {
        slug: 'ritual',
        company: 'Ritual',
        url: 'https://ritual.co',
        role: 'Software Engineer Intern',
        from: [2020, 9],
        to: [2020, 12],
        location: 'Toronto, ON, Canada',
      },
      {
        slug: 'google',
        company: 'Google',
        url: 'https://about.google',
        role: 'Software Engineer Intern',
        from: [2020, 5],
        to: [2020, 8],
        location: 'Mountain View, CA, US',
      },
      {
        slug: 'deloitte',
        company: 'Deloitte',
        url: 'https://www.deloitte.com',
        role: 'Software Engineer Intern',
        from: [2019, 1],
        to: [2019, 4],
        location: 'Kitchener, ON, Canada',
      },
      {
        slug: 'finastra',
        company: 'Finastra',
        url: 'https://www.finastra.com',
        role: 'Software Engineer Intern',
        from: [2018, 5],
        to: [2018, 8],
        location: 'Toronto, ON, Canada',
      },
    ],
  },
  {
    label: 'Education',
    entries: [
      {
        slug: 'uwaterloo',
        company: 'University of Waterloo',
        url: 'https://uwaterloo.ca',
        role: 'BCS, Computer Science',
        from: [2016, 9],
        to: [2021, 4],
        location: 'Waterloo, ON, Canada',
      },
    ],
  },
];
