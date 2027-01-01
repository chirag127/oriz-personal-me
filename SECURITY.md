# Security

## Reporting a vulnerability

Use GitHub Security Advisories: go to
https://github.com/chirag127/oriz-personal-me/security/advisories/new
and open a private advisory.

Alternatively email / DM chirag127 directly (do not open a public issue for
security bugs).

## Supported versions

Only the latest commit on `main` is supported.

## Scope

This repo configures a Cloudflare static-assets site, with no dynamic Worker or D1 requirement. Private
browser features use Firebase Auth and Firestore in the independent `chirag127-com` project on Spark;
there is no oriz.in SSO, shared grant or automatic identity linking. Local source implements this design;
project provisioning, deployed Security Rules, live grants and the production cutover remain unverified.

Auth establishes identity, not dataset permission. Firestore Security Rules must deny unauthorized
membership, bookmark and recipient-key reads and prevent clients from creating or modifying grants.
Private dataset versions are encrypted locally; authorized browsers retrieve only the exact recipient's
dataset/version key. Master keys, recovery secrets, private owner identity and administrative credentials
must never enter public configuration, source, logs or assets. Public Firebase web configuration is not an
authorization secret. No Cloudflare Access Worker secrets are needed.

A recipient can retain keys and plaintext indefinitely. Revocation stops future authorized reads, not
previously downloaded copies; rotation protects only new versions with independent undisclosed keys.
Keep protected responses out of application-managed persistent caches and private/authentication surfaces
free of analytics and ads. Plaintext records and private grant material stay outside the repository/build.
Publishing ciphertext requires explicit approval; encryption alone does not authorize publication.

Preserve remote databases, originals, quarantine and schema evidence. Migration or retention review is not
permission to delete records. See [content governance](okf/content-governance.md) for classification,
minimization, publication and explicit-deletion gates.

Build-time secrets (API keys for data-fetch scripts) live in GitHub Actions
repo secrets and are never embedded in the deployed `dist/`. If you believe a
key has been leaked into built artifacts or the repo history, report it
immediately via the advisory link above.
