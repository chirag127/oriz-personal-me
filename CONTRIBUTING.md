# Contributing

## Setup

The `@chirag127/*` kit packages are vendored as tarballs in `vendor/`, so a plain clone installs:

```bash
pnpm install
```

To update a kit package, copy its new tarball from oriz-kit (`.tarballs/` or `pnpm pack` in
`packages/<name>`) into `vendor/`, point `package.json` at it and run `pnpm install`.

## Develop

```bash
pnpm dev      # Astro dev server at http://localhost:4321/
pnpm build    # build from snapshots; no feed credentials needed
```

Ordinary builds keep the `public/data/` snapshots. Only `refresh-data.yml` refreshes them.

## Tests

```bash
pnpm exec playwright install chromium   # once
pnpm test:unit                          # AI client, feeds, Access JWT, /api/me/*, upload guards
pnpm test:base                          # after build: no /me/ prefix or oriz.in/me in dist/
pnpm test:e2e                           # smoke, theme, AI stub, base, axe at 390 and 1280, light and dark
```

## Conventions

- Commit to `main` for small fixes; open a PR for larger changes.
- Conventional commits: `feat:`, `fix:`, `docs:`, `chore:`.
- Use the kit components and tokens. Internal links are root-relative (`/work/`) and end with `/`.
