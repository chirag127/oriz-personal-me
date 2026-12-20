/// <reference path="../.astro/types.d.ts" />

interface ImportMetaEnv {
  /** Cloudflare Web Analytics token. astro.config.mjs fills it from PUBLIC_CF_BEACON or NEXT_PUBLIC_CF_BEACON_TOKEN. */
  readonly PUBLIC_ME_CF_BEACON?: string
  readonly TRAKT_CLIENT_ID?: string
  readonly TRAKT_USERNAME?: string
  readonly MAL_CLIENT_ID?: string
  readonly MAL_USERNAME?: string
  readonly LASTFM_API_KEY?: string
  readonly LASTFM_USERNAME?: string
  readonly LISTENBRAINZ_USERNAME?: string
  readonly GOODREADS_USER_ID?: string
  readonly DISCORD_USER_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
