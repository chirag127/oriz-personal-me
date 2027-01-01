// @ts-check
import { lstatSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'
import { AstroPWAIntegration as AstroPWA } from '@vite-pwa/astro'
import { defineConfig } from 'astro/config'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Fail closed before Astro can package private snapshots from public/.
for (const filename of [
	'gmail-profile.json', 'gmail-inbox.json', 'calendar-events.json',
	'habitica-user.json', 'habitica-habits.json', 'habitica-dailies.json', 'habitica-todos.json',
	'toggl-recent.json', 'toggl-summary.json', 'notion-journal.json', 'notion-stats.json',
	'fit-daily.json', 'maps-places.json', 'moonreader-books.json', 'moonreader-backup.zip',
	'moonreader-progress.xml', 'games-igdb-token.json',
	'fit-sleep.json', 'youtube-recent.json', 'youtube-stats.json',
]) {
	if (lstatSync(path.join(__dirname, 'public', 'data', filename), { throwIfNoEntry: false })) {
		throw new Error(`Refusing to package private data: public/data/${filename}. Move it outside the repository before building.`)
	}
}

// astro.config runs before import.meta.env exists. pnpm does not hoist vite, so read process.env.
const env = process.env

// This site is always served at the root of chirag127.com. oriz-site sets ORIZ_PATH_PREFIX for its staged
// sub-sites, and the kit BaseLayout would then prefix canonical URLs with it. Clear it here.
env.ORIZ_PATH_PREFIX = ''

// Analytics (owner, 2026-12-20): only the cookieless Cloudflare beacon, on public pages, with no consent banner.
// No GA4, Clarity, PostHog or Sentry. Layout.astro renders the beacon from PUBLIC_ME_CF_BEACON (oriz-site CI
// passes NEXT_PUBLIC_CF_BEACON_TOKEN) and skips the private owner pages.
// Layout explicitly disables shared PageFrame analytics. Clear inherited shared analytics and ads settings
// as well; the leaf beacon above remains the only opt-in and excludes owner pages.
// Firebase browser configuration is public; Firestore rules authorize private-record grants.
env.PUBLIC_ME_CF_BEACON = env.PUBLIC_ME_CF_BEACON || env.PUBLIC_CF_BEACON || env.NEXT_PUBLIC_CF_BEACON_TOKEN || ''
for (const name of ['PUBLIC_CF_BEACON', 'PUBLIC_POSTHOG_KEY', 'PUBLIC_POSTHOG_HOST', 'PUBLIC_ADS_ENABLED', 'PUBLIC_ADSENSE_CLIENT']) env[name] = ''
const ownerName = env.PUBLIC_OWNER_NAME || 'Chirag Singhal'
const ownerRole = env.PUBLIC_OWNER_ROLE || 'Software Engineer'
const description = `${ownerName}, ${ownerRole}. Full-Stack Applications, Applied AI & SAP CPQ.`

// The site is served at the root of chirag127.com. oriz.in/me/ and me.oriz.in 301 here (set up by the coordinator).
export default defineConfig({
	site: 'https://chirag127.com',
	base: '/',
	output: 'static',
	build: { format: 'directory' },
	integrations: [
		react(),
		sitemap({ filter: (p) => !p.includes('/404') && !p.includes('/networth') && !p.includes('/account') }),
		AstroPWA({
			registerType: 'autoUpdate',
			injectRegister: false,
			includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
			manifest: {
				id: '/',
				name: `${ownerName} | Oriz Me`,
				short_name: ownerName.split(/\s+/)[0],
				description,
				start_url: '/',
				scope: '/',
				display: 'standalone',
				theme_color: '#ffffff',
				background_color: '#ffffff',
				icons: [
					{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
					{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
					{ src: '/icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
					{ src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
				],
			},
			workbox: {
				globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
				// Never precache auth or private-record surfaces, including their public descriptions.
				globIgnores: ['account/**', 'networth/**', 'health/**', 'journal/**', 'productivity/**', 'google/**', 'videos/**', 'library/**', 'auth/**', 'sign-in/**', 'signup/**', 'settings/**', 'me/**', 'private-artifacts/**'],
				navigateFallback: null,
				runtimeCaching: [
					{ urlPattern: ({ url }) => url.pathname === '/private-artifacts' || url.pathname.startsWith('/private-artifacts/'), handler: 'NetworkOnly' },
					{ urlPattern: ({ url }) => url.pathname.startsWith('/data/'), handler: 'NetworkOnly' },
					{ urlPattern: ({ url }) => url.origin !== self.location.origin, handler: 'NetworkOnly' },
				],
			},
		}),
	],
	vite: {
		plugins: [tailwindcss()],
		resolve: {
			// The kit packages are vendored tarballs. One copy of each keeps React hooks working.
			dedupe: ['react', 'react-dom', 'lucide-react'],
			alias: { '~': path.resolve(__dirname, 'src') },
		},
	},
})
