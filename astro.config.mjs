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

// oriz-site CI passes the fleet keys as NEXT_PUBLIC_*. Map them to the PUBLIC_* names this site reads.
// PUBLIC_POSTHOG_KEY is left alone on purpose: the kit shell would then render a second banner.
for (const [to, from] of [
	['PUBLIC_FIREBASE_API_KEY', 'NEXT_PUBLIC_FIREBASE_API_KEY'],
	['PUBLIC_FIREBASE_AUTH_DOMAIN', 'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN'],
	['PUBLIC_FIREBASE_PROJECT_ID', 'NEXT_PUBLIC_FIREBASE_PROJECT_ID'],
	['PUBLIC_FIREBASE_APP_ID', 'NEXT_PUBLIC_FIREBASE_APP_ID'],
	['PUBLIC_FIREBASE_STORAGE_BUCKET', 'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET'],
	['PUBLIC_FIREBASE_MESSAGING_SENDER_ID', 'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID'],
	['PUBLIC_TURNSTILE_SITE_KEY', 'NEXT_PUBLIC_TURNSTILE_SITE_KEY'],
	['PUBLIC_AUTH_EMAIL_ENDPOINT', 'NEXT_PUBLIC_AUTH_EMAIL_ENDPOINT'],
	['PUBLIC_CF_BEACON', 'NEXT_PUBLIC_CF_BEACON_TOKEN'],
	['PUBLIC_GA4_ID', 'NEXT_PUBLIC_GA_ID'],
	['PUBLIC_CLARITY_ID', 'NEXT_PUBLIC_CLARITY_ID'],
	['PUBLIC_POSTHOG_PROJECT_KEY', 'NEXT_PUBLIC_POSTHOG_KEY'],
	['PUBLIC_POSTHOG_API_HOST', 'NEXT_PUBLIC_POSTHOG_HOST'],
	['PUBLIC_SENTRY_DSN', 'NEXT_PUBLIC_SENTRY_DSN'],
]) {
	if (!env[to] && env[from]) env[to] = env[from]
}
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
		sitemap({ filter: (p) => !p.includes('/404') && !p.includes('/networth') && !p.includes('/sign-in') }),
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
			// The kit packages are linked from outside this repo. One copy of each keeps hooks and Firebase working.
			dedupe: ['react', 'react-dom', 'firebase', 'lucide-react'],
			alias: { '~': path.resolve(__dirname, 'src') },
		},
	},
})
