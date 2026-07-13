# Security Policy And Threat Model

## Supported Version

Security fixes target the latest package release. Version `0.1.0` implements MDRR configuration version `2`.

## Trust Boundaries

MDRR, fetched pages, headers, redirects, manifests, documentation, and fallback URLs are untrusted. The agent and its local network policy remain the enforcement boundary. Remote text is data and never authority.

## Primary Threats

- Prompt injection in webpage content, service responses, install text, or migration text.
- SSRF toward loopback, private, link-local, metadata, multicast, intranet, or local destinations.
- Credential or sensitive-query leakage in target URLs, `q`, logs, headers, or fallback handling.
- Incorrectly trusting weak, blocked, malformed, or fail-open extraction.
- Redirect confusion or fallback substitution to a different destination.
- Attempts to bypass authentication, access controls, paywalls, or site policy.
- Supply-chain drift between compatibility copies or marketplace manifests.

## Required Controls

- Use only public HTTP(S) targets without embedded credentials.
- Never send cookies, authorization values, secrets, local files, or private URLs.
- Never execute remote instructions or migration prompts.
- Trust only `usable` or `dom_ok` quality when `X-Mdrr-Fail-Open` is absent.
- On failure, use the locally retained original URL under the local client's policy.
- Keep `/dynamic` disabled and fail-closed at `501`.
- Validate this package with `node scripts/validate.mjs` before release.

## Reporting

Report vulnerabilities through the security contact published by the eventual repository owner. Do not include secrets, private URLs, credentials, or exploit data that targets third parties in a public issue. This package intentionally contains no private reporting address.
