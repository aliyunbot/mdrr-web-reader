# Privacy Notice

MDRR Web Reader is a remote webpage-reading integration. When enabled, it sends the complete target URL to `https://mdrr.cc` as an encoded path segment. The target URL can expose hostnames, paths, and query values to MDRR. If the optional `q` parameter is used, the query text is also sent to MDRR. Standard network metadata, such as source IP address and request headers added by the client or network, may also be visible to the service and intermediaries.

Do not send secrets, credentials, authorization headers, cookies, private or intranet URLs, local file paths, sensitive personal data, or sensitive query text. Remove sensitive target query values before use when possible. Do not put sensitive data in `q`.

This package does not independently collect, store, or transmit telemetry. It does not make claims about MDRR's server-side logging, analytics, retention, deletion, subprocessors, jurisdiction, or legal compliance because those behaviors are not verifiable from this package. Consult the service operator's current public disclosures before use in a regulated or sensitive context.

Version checks disclose configuration version `2` to `https://mdrr.cc/version.json?current=2`; they should occur at startup and at most once per 24 hours, never per webpage request. Local host applications may retain their own logs, caches, conversations, or configuration under their separate privacy policies.
