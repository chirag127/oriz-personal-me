// @ts-check
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'
import { AstroPWAIntegration as AstroPWA } from '@vite-pwa/astro'
import { defineConfig } from 'astro/config'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// astro.config runs before import.meta.env exists. pnpm does not hoist vite, so read process.env.
const env = process.env

// This site is always served at the root of chirag127.com. oriz-site sets ORIZ_PATH_PREFIX for its staged
// sub-sites, and the kit BaseLayout would then prefix canonical URLs with it. Clear it here.
env.ORIZ_PATH_PREFIX = ''

// Analytics (owner, 2026-12-20): only the cookieless Cloudflare beacon, on public pages, with no consent banner.
// No GA4, Clarity, PostHog or Sentry. Layout.astro renders the beacon from PUBLIC_ME_CF_BEACON (oriz-site CI
// passes NEXT_PUBLIC_CF_BEACON_TOKEN) and skips the Access-protected owner pages.
// The kit BaseLayout would render its own beacon on every page (PUBLIC_CF_BEACON) and its own banner
// (PUBLIC_POSTHOG_KEY, ads). Empty values here win over any .env file, so the kit renders neither.
// No Firebase keys: owner pages use Cloudflare Access and /api/me/* (worker/), not a browser sign-in.
env.PUBLIC_ME_CF_BEACON = env.PUBLIC_ME_CF_BEACON || env.PUBLIC_CF_BEACON || env.NEXT_PUBLIC_CF_BEACON_TOKEN || ''
for (const name of ['PUBLIC_CF_BEACON', 'PUBLIC_POSTHOG_KEY', 'PUBLIC_POSTHOG_HOST', 'PUBLIC_ADS_ENABLED', 'PUBLIC_ADSENSE_CLIENT']) env[name] = ''
const ownerName = env.PUBLIC_OWNER_NAME || 'Chirag Singhal'
const ownerRole = env.PUBLIC_OWNER_ROLE || 'Software Engineer'
const description = `${ownerName}, ${ownerRole}. Backend, AI systems and open source.`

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
				// Cloudflare Access guards these pages; visitors get a cross-origin login redirect, which would break install.
				globIgnores: ['account/**', 'networth/**'],
				navigateFallback: null,
				runtimeCaching: [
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
