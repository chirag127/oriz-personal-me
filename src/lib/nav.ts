// Site navigation for chirag127.com. Every href is root-relative (the site is served at /).
export type NavLink = { href: string; label: string; sub?: readonly NavLink[] }

export const TOP_NAV: readonly NavLink[] = [
  { href: '/', label: 'Home' },
  { href: '/work/', label: 'Work' },
  { href: '/library/', label: 'Library' },
  { href: '/profile/', label: 'Me' },
  { href: '/connect/', label: 'Connect' },
]

export type NavSubGroup = { label: string; links: readonly NavLink[] }
export type NavGroup = { label: string; groups: readonly NavSubGroup[] }

const lib = (k: string, label: string, sub: [string, string][]): NavLink => ({
  href: `/library/${k}/`,
  label,
  sub: sub.map(([s, l]) => ({ href: `/library/${k}/${s}/`, label: l })),
})

export const NAV_GROUPS: readonly NavGroup[] = [
  {
    label: 'Work',
    groups: [
      { label: 'Career', links: [
        { href: '/work/', label: 'Overview' },
        { href: '/work/career/', label: 'Career' },
        { href: '/resume/', label: 'Resume', sub: [{ href: '/resume/print/', label: 'Printable' }] },
      ] },
      { label: 'Build', links: [
        { href: '/work/projects/', label: 'Projects' },
        { href: '/work/open-source/', label: 'Open source' },
        { href: '/writing/', label: 'Writing' },
      ] },
      { label: 'Learning', links: [
        { href: '/work/skills/', label: 'Skills' },
        { href: '/work/education/', label: 'Education' },
        { href: '/work/certifications/', label: 'Certifications' },
      ] },
    ],
  },
  {
    label: 'Library',
    groups: [
      { label: 'Browse', links: [
        { href: '/library/', label: 'All shelves' },
        { href: '/library/shelf/', label: 'Everything' },
        { href: '/library/discover/', label: 'Discover' },
        { href: '/library/activity/', label: 'Activity' },
      ] },
      { label: 'Watch', links: [
        lib('movies', 'Movies', [['watched', 'Watched'], ['watchlist', 'Watchlist']]),
        lib('tv', 'TV shows', [['watching', 'Recently watched'], ['completed', 'Logged shows']]),
        lib('anime', 'Anime', [['completed', 'Completed'], ['plan-to-watch', 'Plan to watch']]),
        { href: '/library/videos/', label: 'Videos' },
      ] },
      { label: 'Read', links: [
        lib('books', 'Books', [['read', 'Read'], ['want-to-read', 'Want to read'], ['reading', 'Reading']]),
        lib('manga', 'Manga', [['completed', 'Completed'], ['plan-to-read', 'Plan to read']]),
      ] },
      { label: 'Listen', links: [
        lib('music', 'Music', [['top-artists', 'Top artists'], ['top-tracks', 'Top tracks'], ['stats', 'Stats']]),
        { href: '/library/podcasts/', label: 'Podcasts' },
      ] },
      { label: 'Play', links: [{ href: '/library/gaming/', label: 'Gaming' }] },
    ],
  },
  {
    label: 'Me',
    groups: [
      { label: 'About', links: [
        { href: '/profile/', label: 'About' },
        { href: '/now/', label: 'Now' },
        { href: '/story/', label: 'Story' },
        { href: '/timeline/', label: 'Timeline' },
        { href: '/faq/', label: 'FAQ' },
      ] },
      { label: 'Mind', links: [
        { href: '/values/', label: 'Values' },
        { href: '/goals/', label: 'Goals' },
        { href: '/philosophy/', label: 'Philosophy' },
        { href: '/journal/', label: 'Journal' },
        { href: '/gear/', label: 'Gear' },
      ] },
      { label: 'Stats', links: [
        { href: '/stats/', label: 'Dashboard' },
        { href: '/wakatime/', label: 'Coding activity' },
        { href: '/productivity/', label: 'Productivity' },
        { href: '/health/', label: 'Health' },
        { href: '/reddit/', label: 'Reddit' },
      ] },
      { label: 'More', links: [
        { href: '/twin/', label: 'Digital twin' },
        { href: '/sources/', label: 'Sources' },
      ] },
    ],
  },
  {
    label: 'Connect',
    groups: [
      { label: 'Reach me', links: [
        { href: '/connect/', label: 'Links' },
        { href: '/connect/contact/', label: 'Contact' },
      ] },
      { label: 'Account', links: [{ href: '/account/', label: 'Account' }] },
    ],
  },
]

/** Normalises a path so /work and /work/ compare equal. */
export const norm = (p: string): string => (p.endsWith('/') ? p : `${p}/`)

/** True when `path` is the link or (for section pages) inside it. */
export function isCurrent(path: string, href: string): boolean {
  return norm(path) === norm(href)
}

/** True when `path` is inside the section `g` (any of its pages or sub-pages). */
export function inSection(path: string, g: NavGroup): boolean {
  const pathWithSlash = norm(path)
  const p = pathWithSlash.startsWith('/projects/')
    ? `/work${pathWithSlash}`
    : pathWithSlash.startsWith('/contact/')
      ? `/connect${pathWithSlash}`
      : pathWithSlash
  return g.groups.some((sg) => sg.links.some((l) => p.startsWith(norm(l.href)) || (l.sub ?? []).some((s) => p.startsWith(norm(s.href)))))
}

export type SidebarItem = { label: string; href: string }
export type SidebarGroup = { label: string; items: SidebarItem[]; collapsible: true; open: boolean }

/**
 * Kit sidebar groups: one group per section (Work, Library, Me, Connect) that opens and closes. The section that
 * holds the current page starts open (Work on the home page). Sub-pages show only inside their parent page.
 */
export function sidebarGroups(path: string): SidebarGroup[] {
  const p = norm(path)
  return NAV_GROUPS.map((g) => ({
    label: g.label,
    collapsible: true,
    open: inSection(p, g) || (g.label === 'Work' && p === '/'),
    items: g.groups.flatMap((sg) =>
      sg.links.flatMap((l) => [
        { label: l.label, href: l.href },
        ...(l.sub && p.startsWith(norm(l.href)) ? l.sub.map((s) => ({ label: `${l.label}: ${s.label}`, href: s.href })) : []),
      ]),
    ),
  }))
}

/** Flat list for the Ctrl+K palette. */
export const ALL_LINKS: readonly NavLink[] = NAV_GROUPS.flatMap((g) =>
  g.groups.flatMap((sg) =>
    sg.links.flatMap((l) => [{ href: l.href, label: `${g.label}: ${l.label}` }, ...(l.sub ?? []).map((s) => ({ href: s.href, label: `${l.label}: ${s.label}` }))]),
  ),
)
