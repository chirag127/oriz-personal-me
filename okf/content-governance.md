---
type: Policy
title: Personal platform content governance
description: Publication, suitability, preview, and purpose-based access rules for chirag127.com and future personal-platform content.
tags: [content, privacy, suitability, access, personal-platform]
generated:
  by: "omp/sap-aic/gpt-6-astra"
  at: "2027-01-02T00:00:00Z"
sources:
  - id: static-owner
    resource: Authorized personal static-architecture assignment on 2027-01-02
    title: Independent chirag127-com Firebase on Spark and Cloudflare static assets only
  - id: static-source
    resource: Local wrangler.jsonc, src/lib/auth-client.ts, src/lib/private-artifact.ts, firestore.rules and scripts/prepare-private-artifact.mjs
    title: Local static hosting, browser grant retrieval and offline encryption implementation
  - id: owner-separate-firebase-projects
    resource: Latest owner separate-project decision on 2027-01-02 in OMP session 01a2a2b5-063d-759b-a83a-3daccca56881
    title: Separate Firebase identity and permissions for oriz.in and chirag127.com
  - id: owner-browser-decryption-acceptance
    resource: Latest owner browser-decryption decision on 2027-01-02 in OMP session 01a2a2b5-063d-759b-a83a-3daccca56881
    title: Accepted dataset-version browser decryption and irreversible recipient retention
  - id: owner-low-usage-hosting
    resource: Latest owner low-usage hosting decision on 2027-01-02 in OMP session 01a2a2b5-063d-759b-a83a-3daccca56881
    title: Static-first hosting and bounded on-demand private services
  - id: owner-content-policy
    resource: Owner request on 2027-01-02 in OMP session 01a2a2b5-063d-759b-a83a-3daccca56881
    title: Approved personal-platform content and access policy
  - id: owner-encrypted-backup-proposal
    resource: Owner proposal and scoped governance instructions on 2027-01-02 in OMP session 01a2a2b5-063d-759b-a83a-3daccca56881
    title: Proposed encrypted GitHub backup boundaries
  - id: owner-google-takeout-clarification
    resource: Latest owner clarification on 2027-01-02 in OMP session 01a2a2b5-063d-759b-a83a-3daccca56881
    title: Future private Google Takeout analysis and authorized public media projections
  - id: owner-lifetime-data-clarification
    resource: Latest owner lifetime-data and publication clarification on 2027-01-02 in OMP session 01a2a2b5-063d-759b-a83a-3daccca56881
    title: Extensible lifetime coverage and explicitly chosen public analyses
---

# Personal platform content governance

This policy applies to current and future chirag127.com content, including career material and personal records. It specializes the [ORIZ family content policy](../../../../../okf/content-governance.md). It records the owner's approved policy, not a deployment receipt or a claim that existing pages already enforce it.[^owner-content-policy]

The latest owner decision requires separate Firebase projects, authentication, accounts, and permissions for oriz.in and chirag127.com, superseding the shared-authentication and SSO target. There is no SSO, shared grant, or automatic identity linking between them; shared code or UI does not imply shared identity or data. This is the selected policy, not proof of provisioning or runtime cutover. Do not describe the Firebase migration or shared headers as completed, deployed, or tested on the strength of this note. This generated concept has no human verification entry because no verifier ID was supplied.[^owner-separate-firebase-projects]

## Lifetime coverage and explicit publication scope

The intended platform may cover lifetime personal data across extensible categories: career, education and projects; books, movies/TV and music; personal writing and photos; health and activity; finances; travel and location; communications and calendar; goals and habits. These are eligible categories for future use, not automatic authorization to collect, import, retain, or publish everything in them. The scope does not promise that all lifetime data fits available storage, that a dashboard exists, or that access controls or age verification are implemented.[^owner-lifetime-data-clarification]

Imports remain private by default. Keep raw archives and protected normalized records in separate protected storage; the public website repository may contain code, schemas, and approved public projections only, never raw exports or private analysis. Derived personal analyses remain owner-only unless the owner explicitly chooses their publication. Approval of an ordinary media projection is not approval of behavioral profiling, cross-category analysis, private notes, or an entire backup.[^owner-lifetime-data-clarification]

Record publication authorization against the selected items or defined item category, allowed fields, and approved projection/version. The existing authorization for minimized ordinary media activity need not be repeated for each ordinary title within that scope; it does not approve additional fields, materially changed versions, sensitive or ambiguous items, or unrelated analyses. New public analyses require the owner's explicit choice of the analysis and its disclosed fields/version. Minimize third-party information in every projection: exclude other people's identifiers, private correspondence, images, or inferred relationships unless separately authorized for that disclosure. Aggregation or derivation alone does not make protected information public.[^owner-lifetime-data-clarification]

## Independent classification

Every item requires two independent decisions: **visibility** (public or private) and **suitability** (an explicit content label supported by review). SFW does not mean public, and private does not mean mature. Private SFW material remains private. Do not treat all SFW content as age-restricted.[^owner-content-policy]

| Content category | Publication policy |
| --- | --- |
| Career profile, CV, and projects | Eligible for public publication only after explicit review of the specific material; a category alone is not permission to publish every detail. |
| Financial, health, journal, habit, location, mail, contact, calendar, and raw watch/search-history records | Private by default, including records whose contents are SFW. Raw logs are not public feeds; the minimized media projections below are distinct from their protected sources. |
| Ordinary movies/TV watched, books viewed/read, and other suitable media activity | The owner authorizes minimized public projections of these categories; ordinary titles do not require repeated individual publication approval. Sensitive or ambiguous items still require review before inclusion.[^owner-google-takeout-clarification] |
| New imports, integrations, uploads, and future data types | Source imports remain private and unreviewed until assessed. Apply an existing category authorization only to a minimized projection that actually fits its provenance, visibility, and suitability boundaries; do not treat the authorization as permission to publish the import.[^owner-google-takeout-clarification] |

Classification must retain the source/provenance, evidence supporting the decision, review state, intended audience, and any limits on publication. Keep this review evidence with the protected material when it is sensitive; a public repository must not become its record store. Unknown provenance or suitability is not evidence of public safety: keep the item private and mark suitability unreviewed until assessed.[^owner-content-policy]

Use a plain, explicit suitability label that matches reviewed content, such as SFW, sensitive-topic content, or age-restricted content where warranted. Describe the actual concern accurately. Do not invent an age certification, rating authority, legal age threshold, or a review that did not occur. Warnings must neither conceal real concerns nor sensationalize ordinary SFW material.[^owner-content-policy] Show suitability warnings only for real concerns in the content actually displayed, not merely because a title came from Takeout or was watched/read. A login requirement or permission notice concerns access, not maturity or suitability; signing in neither resolves a suitability concern nor grants permission to private records.[^owner-google-takeout-clarification]

## Future Google Takeout analysis and media pages

Google backups (Google Takeout) are future private inputs that the owner intends to upload here for local analysis and owner-only private website pages. No archive has been uploaded yet; no inspection, normalization, storage, analysis, or serving is claimed. Derived personal analysis remains owner-only unless it is a minimized public projection within the authorized media categories. The primary purpose is analysis and separation of private source material from suitable public projections; encrypted backup remains only the optional proposal below.[^owner-google-takeout-clarification]

Keep archives, extracted raw records, exact viewing/search events and session history, private notes, mail, locations, health, contacts, calendar details, account/source identifiers, and unrelated activity private. Curate public media pages from the authorized ordinary movie/TV/book and other suitable media categories rather than publishing raw watch-history or account-activity logs. Retain source provenance, capture dates, evidence, and any necessary links to originals privately; do not expose them through public pages or metadata. Review sensitive or ambiguous content before inclusion, including items whose context or combination could disclose protected information. Unknown suitability remains unreviewed and private, not an invented warning label.[^owner-google-takeout-clarification]

For each intended page or analysis, retain only necessary normalized fields and aggregates under an explicit field allowlist. A public projection may need a media title, media type, and viewed/read/watched status; include dates, counts, ratings, or other fields only when the intended use needs them and their disclosure fits the authorization. Avoid exact event times, account identifiers, raw queries, URLs carrying private parameters, and unnecessary behavioral detail. Prefer a safe aggregate to event-level records where it meets the purpose, but assess aggregates for sensitive inferences too. Minimizing derived data does not authorize deleting originals or required evidence: preserve them privately until deletion is explicitly approved under the retention rules below.[^owner-google-takeout-clarification]

## Public previews and warnings

A public preview is a public projection with its own authorization, not an exception to the protected source's visibility. It may contain only authorized summaries and actual, authorized examples. Do not fabricate testimonials, accomplishments, records, screenshots, or sample personal histories to make a preview persuasive. If no real example is authorized, omit it rather than substitute an invented one.[^owner-content-policy] The owner's category authorization covers minimized ordinary media projections and their suitable previews without renewed approval of every ordinary title; it does not cover raw logs, sensitive or ambiguous items, or unrelated protected records.[^owner-google-takeout-clarification]

Make previews useful and compelling through truthful descriptions of the topic, value, and available scope. Keep warnings specific to the content actually present and, where access is restricted, explain the restriction without revealing the protected material. Do not leak source excerpts, identifying metadata, filenames, figures, thumbnails, or inferences through summaries, SEO text, link cards, search snippets, feeds, or structured data.[^owner-content-policy]

## Hiring and access requests

Use [LinkedIn](https://www.linkedin.com/in/chirag127/) as the primary contact route; [hi@chirag127.com](mailto:hi@chirag127.com) is the public fallback. Keep hiring conversations separate from requests to see private content: professional interest does not grant access to personal records.[^owner-content-policy]

Access-request pages must ask which pages or content are requested, the reason or purpose, and the intended use. Explain what the request concerns without displaying protected examples. A request, contact message, or successful sign-in is not approval; access must be explicitly granted for the approved scope. Do not solicit passwords, raw private records, or unnecessary sensitive details as part of a request.[^owner-content-policy]

Private owner identity, administrative authorization configuration and credentials remain protected; never publish them in documentation, public assets, client bundles, or request-page text. Public Firebase web-app configuration is not an authorization secret and grants no access. Firestore membership and dataset/version recipient grants establish the authorized scope; the published fallback contact address is not an owner-authorization identifier.[^owner-content-policy][^static-owner]

## Protected-data handling

Protected records must not enter this repository, generated/static assets, public indexes, or caches. Do not send them to the public twin, Ask box, preview generation, or other public AI features. Keep protected responses out of browser, service-worker, shared, and CDN caches; authenticated/private content must not be repackaged into static build output.[^owner-content-policy] The owner authorizes future private Takeout inputs for local analysis here, not distribution to unrelated AI prompts, context, integrations, or remote services. Keep analysis inputs and private-page data in protected storage outside public source/build paths. Only minimized, suitable public projections within the owner's authorization may cross into public output; the archives and private evidence never do.[^owner-google-takeout-clarification]

Preserve the ban on ads and analytics on private and authentication surfaces, including sign-in, account, and protected-content pages. A public-page integration must not inherit permission to run on those surfaces or collect their URLs, query parameters, request reasons, or content.[^owner-content-policy]

## Minimum necessary private retention

Before storing additional private data, analyze what the intended use actually requires and whether it can be satisfied from existing records or a reproducible computation. Each dataset must have an explicit purpose, an allowed-field list, its provenance and capture-date requirements, and a retention/review rule. Do not import entire source accounts or extra fields simply because an integration makes them available. Keep dataset decisions and measurements private when they expose sensitive information.[^owner-content-policy]

Define byte and row budgets from measured record sizes and counts, including retained originals, indexes, backups, and snapshots. Record actual usage, applicable storage limits, and quota headroom before approving growth; do not assume unlimited or permanently free hosting. Where limits or measurements are unknown, establish them before expanding retention rather than inventing a capacity figure. Review both purpose and capacity at the dataset's defined review point and before a materially larger import.[^owner-content-policy]

Avoid retaining reproducible analyses and duplicate snapshots when the necessary result can be regenerated from retained evidence. Preserve original financial and audit evidence, capture dates, provenance, identifiers, and relationships needed to interpret or reproduce a record. Deduplication must not merge distinct captures merely because their values match, discard capture history, or remove IDs or linkage. A derived summary is not automatically a replacement for its original evidence.[^owner-content-policy]

Retention expiry or a deduplication finding authorizes review, not automatic destructive cleanup. Any deletion requires explicit deletion approval and a verified backup or replacement that preserves the required evidence and relationships. Originals and private quarantine remain protected and must never become public assets or previews. These are requested governance requirements, not a claim that retention budgets, cleanup controls, or storage enforcement are already implemented or verified.[^owner-content-policy]

## Static hosting and bounded private services

The current architecture selects Cloudflare static assets only, with browser Auth and Firestore in the independent `chirag127-com` Firebase project on Spark. There is no dynamic Worker, D1 or oriz.in SSO requirement. Encrypt approved bounded dataset versions locally; retrieve exact recipient grants and keys through Firestore and decrypt in the authorized browser. Bulk Google Takeout extraction, normalization and analysis remain local. Do not add polling or background private ingestion.[^static-owner]

This supersedes the earlier low-usage hosting allowance for on-demand authenticated Worker APIs and D1 latest datasets or expiring authentication state. That earlier approval remains historical provenance, not current implementation guidance.[^owner-low-usage-hosting] Preserve all remote databases, raw archives, originals, private quarantine and schema evidence; retiring source code does not authorize migration or deletion. The purpose, field-allowlist, retention-review, verified-backup/replacement and explicit-deletion-approval gates still apply.[^static-owner][^owner-content-policy]

Actual quotas, usage and headroom remain unknown until measured. Establish explicit request, storage and dataset limits before permitting growth; reject excess work and fail closed when required authorization or capacity checks cannot be established. Spark is the selected plan, not proof of available capacity or deployed configuration. Do not silently expand retention, enable paid usage or upgrade billing. Local source implements static configuration, browser grant retrieval, rules and offline encryption; provisioning, deployed rules, live grants, ciphertext publication and production cutover remain unverified.[^static-owner][^static-source]

## Proposed encrypted backup

Encrypted GitHub backup is a proposed storage option, not an implemented service or authorization to create a repository, generate keys, commit, push, or upload records. Apply the [ORIZ family content policy](../../../../../okf/content-governance.md) alongside these personal-platform restrictions. Prefer a dedicated private backup repository, separate from website source and build inputs. Obtain explicit approval for the destination and specific data before any upload; public ciphertext requires separate explicit publication approval even when the underlying records are encrypted. Encryption does not make protected records public content or authorize their use in previews or AI features.[^owner-encrypted-backup-proposal]

The proposed local key location is `C:/ws/.env`; this note does not establish that a key exists there. Exclude that file and its secrets from Git, build inputs and output, browser bundles, logs, and AI context. Restrict local filesystem access to the authorized owner and required local process identities. Keep a separately protected recovery copy outside the backup repository and independent of the local machine; never store the decryption key beside the ciphertext. Do not read or expose the key to document or review this proposal.[^owner-encrypted-backup-proposal] The scoped browser delivery below does not authorize exposing this file, a master key, or recovery secrets.[^owner-browser-decryption-acceptance]

The owner's latest decision supersedes the earlier server-only decryption requirement and blanket ban on browser keys: browser-side decryption is accepted for explicitly authorized datasets and versions. Use independently scoped dataset/version keys; access to one dataset or version must not reveal keys for other datasets, later versions, raw Takeout archives, or the lifetime archive. Never deliver a master key or a secret from which broader archive keys can be derived to the browser. Dataset/version keys may be released only through authenticated, authorized retrieval, never embedded in static assets, public configuration, or source code.[^owner-browser-decryption-acceptance]

Use the separate chirag127.com Firebase project for this personal-platform identity and grant design, not a project shared with oriz.in. Firebase Auth establishes identity within that project, not permission to protected data. Firestore stores project-specific per-dataset/version key grants under strict, deny-by-default Security Rules: require identity authenticated to the intended project, match the requesting UID to the intended recipient, and require an explicit active grant for the exact dataset and version before allowing a key read. An oriz.in account or grant confers no chirag127.com access, even if an email address or UID happens to match; do not link identities automatically or share grants. Deny unauthenticated, cross-project, cross-user, ungranted, and revoked access; deny client creation or modification of grants and keys so recipients cannot grant themselves access. Grant issuance and revocation require a separately authorized trusted administrative path within the intended project. Shared code and UI do not authorize sharing accounts, keys, permissions, or data.[^owner-separate-firebase-projects] Keep credentials and decryption secrets out of custom claims; claims are not a key store. Owner identifiers and authorization configuration remain protected rather than published in bundles or documentation.[^owner-browser-decryption-acceptance]

The owner accepts that an authorized recipient can retain downloaded keys and plaintext indefinitely. Revocation denies future authorized reads but cannot recall copied keys, downloaded ciphertext decryptable with those keys, or plaintext. Rotation protects new versions only when they use new independent keys withheld from revoked recipients; it does not restore confidentiality of previously disclosed versions or erase copies. Continue to prevent application-managed browser, service-worker, shared, and CDN caching of protected responses; this safeguard is not a promise to prevent deliberate recipient retention. Restrictions on analytics, AI processing, classification, minimization, retention, and publication remain unchanged.[^owner-browser-decryption-acceptance]

This records acceptance of the design and its irreversible disclosure limits, not runtime proof. Local source now implements Firestore rules, browser grant retrieval/decryption and offline dataset-version encryption; this does not establish cloud provisioning, deployed enforcement, administered grants, recovery, revocation or rotation validation, ciphertext publication, or production cutover.[^static-source] Raw Google Takeout and protected evidence remain private and separate from approved public projections. The policy decision alone authorizes no repository creation, key generation, provisioning, upload, ciphertext publication or new data transfer; existing destination- and data-specific approval gates still apply.[^owner-browser-decryption-acceptance]

Treat Git as a bounded, versioned backup, not unlimited hot storage. Before approval, record the backup purpose, necessary fields and evidence, measured bytes including retained Git history, applicable quotas, and retention/review rules. Avoid unnecessary duplicate versions; removing a file from the current tree does not remove earlier versions from history. Do not expand storage or enable billing implicitly. Verify recovery from the encrypted backup using the separately protected recovery material, including the required provenance, capture history, identifiers, and relationships, before requesting deletion of originals. Recovery verification does not itself authorize deletion; explicit deletion approval remains required.[^owner-encrypted-backup-proposal]

[^owner-google-takeout-clarification]: Latest owner clarification dated 2027-01-02, OMP session 01a2a2b5-063d-759b-a83a-3daccca56881: Google Takeout backups will be supplied for local private analysis and owner-only private website pages; ordinary movies/TV watched, books viewed/read, and other suitable media projections are authorized public categories. No archive has been uploaded yet. Raw archives, derived personal analysis outside those public projections, private notes, account identifiers, exact timestamps/session history, locations, mail/calendar, and unrelated activity stay private; minimize derived retention, retain provenance privately, and never delete evidence automatically. This is the owner-request source, not a human attestation or an archive-processing, storage, access-control, or deployment receipt.

[^owner-lifetime-data-clarification]: Latest owner clarification dated 2027-01-02, OMP session 01a2a2b5-063d-759b-a83a-3daccca56881: lifetime personal-data coverage is extensible, but categories do not authorize automatic collection, import, or publication. Raw archives belong in separate protected storage; imports and derived personal analyses stay private unless the owner explicitly chooses a minimized public projection. Publication is item/category-, field-, and version-scoped with third-party minimization. This records the owner-request source, not human attestation, capacity assurance, age verification, or dashboard/SSO implementation.

[^owner-encrypted-backup-proposal]: Owner's encrypted GitHub storage proposal and scoped governance instructions dated 2027-01-02, OMP session 01a2a2b5-063d-759b-a83a-3daccca56881. These are proposed storage boundaries only; no upload, key provisioning, recovery test, or implementation is attested.

[^owner-browser-decryption-acceptance]: Owner decision dated 2027-01-02, OMP session 01a2a2b5-063d-759b-a83a-3daccca56881: accepts per-dataset/version browser decryption and irrevocable retention of downloaded keys/plaintext, superseding the earlier server-only/browser-ban preference. Firebase Auth supplies identity and Firestore key grants require strict rules, without browser master keys or secrets in custom claims. Revocation stops future reads; independent key rotation protects new versions only. The earlier one-project recommendation is superseded by the separate-project decision below. This is user acceptance, not human verification or evidence of runtime enforcement, deployment, key generation, or uploads.

[^owner-separate-firebase-projects]: Latest owner decision dated 2027-01-02, OMP session 01a2a2b5-063d-759b-a83a-3daccca56881: oriz.in and chirag127.com require separate Firebase projects, authentication, accounts, and permissions, with no SSO, shared grants, or automatic identity linking. Shared code/UI implies no shared identity or data. Accepted browser decryption remains scoped to dataset/version keys under project-specific deny-by-default grants. This supersedes the shared-auth/SSO target and one-project recommendation; it records policy acceptance, not provisioning, implementation, deployment, or runtime verification.

[^owner-low-usage-hosting]: Historical owner decision dated 2027-01-02, OMP session 01a2a2b5-063d-759b-a83a-3daccca56881: Workers were allowed only with very low usage; static public content bypassed Worker execution, authenticated API/authentication was on demand, bulk Takeout analysis stayed local, and D1 held bounded latest datasets and expiring auth state rather than raw archives. The static-assets decision supersedes the Worker/D1 allowance, and the separate-project decision supersedes its earlier SSO target. The prohibitions on polling/background private ingestion and billing upgrades, measured capacity and protected-evidence retention gates remain. This preserves the earlier decision, not runtime completion or human attestation.

[^static-owner]: Authorized assignment dated 2027-01-02: independent chirag127-com Firebase Auth/Firestore on Spark, local encryption, Cloudflare static assets only, no dynamic Worker/D1 or SSO requirement; preserve remote databases, originals, quarantine and schema evidence.
[^static-source]: Local source inspection of hosting configuration, browser access, Firestore Rules and offline preparation; no cloud validation, deployment or runtime verification is asserted.

[^owner-content-policy]: Owner requests dated 2027-01-02, OMP session 01a2a2b5-063d-759b-a83a-3daccca56881; establish approved content/access policy and minimum-necessary private retention, explicitly distinguished from unverified implementation status.
