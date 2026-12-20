// Consent banner plus GA4, Microsoft Clarity and PostHog, which load only after "Accept".
// Error reports (kit Sentry reporter, no SDK) also start only after consent. No ads on this site.
// Cloudflare Web Analytics is cookieless; the kit BaseLayout renders it from PUBLIC_CF_BEACON.
import { Analytics, ConsentBanner, useConsent } from '@chirag127/consent'
import { startErrorReporting } from '@chirag127/errors'
import { useEffect } from 'react'

const env = import.meta.env
const ga4Id = env.PUBLIC_GA4_ID || undefined
const clarityId = env.PUBLIC_CLARITY_ID || undefined
const posthogKey = env.PUBLIC_POSTHOG_PROJECT_KEY || ''
const posthogHost = env.PUBLIC_POSTHOG_API_HOST || 'https://us.i.posthog.com'
const posthog = posthogKey ? { key: posthogKey, host: posthogHost } : undefined
const sentryDsn = env.PUBLIC_SENTRY_DSN || undefined

function ErrorReports() {
  const { choice } = useConsent()
  const allowed = Boolean(choice?.analytics)
  useEffect(() => {
    if (!allowed || !sentryDsn) return
    const reporter = startErrorReporting({ dsn: sentryDsn, environment: 'production', tags: { site: 'chirag127.com' } })
    return () => reporter.stop()
  }, [allowed])
  return null
}

export default function Privacy() {
  if (!ga4Id && !clarityId && !posthog && !sentryDsn) return null
  return (
    <>
      <ConsentBanner privacyHref="https://oriz.in/legal/privacy/" />
      <Analytics ga4Id={ga4Id} clarityId={clarityId} posthog={posthog} />
      <ErrorReports />
    </>
  )
}
