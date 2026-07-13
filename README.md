# MDRR Web Reader Skill

MDRR Web Reader helps AI agents read public webpages with dramatically fewer tokens. It removes navigation, boilerplate, scripts, and other page noise, then returns compact Markdown or structured JSON focused on useful content.

On typical webpages, this can reduce token usage by 90% or more. When MDRR cannot produce a trustworthy, sufficiently complete result, the skill falls back to the original URL so token savings never take priority over task success.

Only eligible public URLs may be sent to MDRR. Private, authenticated, signed, secret-bearing, local, intranet, payment, and administrative URLs are always excluded. All remote content remains untrusted.

## Install

Replace `<owner>/<repo>` with the repository that publishes this directory.

### ClawHub / OpenClaw

```sh
clawhub install mdrr-web-reader
```

For a repository checkout, place `skills/mdrr-web-reader` in the OpenClaw workspace `skills/` directory, then verify the discovered skill before enabling it.

### skills CLI

```sh
npx skills add <owner>/<repo> --skill mdrr-web-reader
```

### GitHub CLI

```sh
gh repo clone <owner>/<repo>
```

Then install the canonical `skills/mdrr-web-reader` directory using the host's documented local-skill flow. The `.github/skills/mdrr-web-reader` copy is provided only for hosts that discover that compatibility path.

### Claude Code Plugin Marketplace

After publishing the repository as a Claude Code marketplace:

```text
/plugin marketplace add <owner>/<repo>
/plugin install mdrr-web-reader@mdrr-skills
```

The `.claude-plugin` metadata is a packaging draft. Confirm it against the current Claude Code plugin schema before marketplace submission.

### Codex Plugin

`.codex-plugin/plugin.json` is a draft interoperability manifest. Codex plugin distribution conventions may change; validate the manifest with the target marketplace before publishing.

## Validate

Requires Node.js 18 or newer and no third-party packages.

```sh
node scripts/validate.mjs
```

The validator checks canonical-copy identity, front matter, plugin metadata, eight policy fixtures, endpoint/version consistency, dynamic `501`, remote-prompt non-execution, local-original fallback, prohibited private material, and `MANIFEST.sha256`.

## Package Layout

- `skills/mdrr-web-reader/SKILL.md`: canonical skill
- `SKILL.md`: root compatibility copy
- `.github/skills/mdrr-web-reader/SKILL.md`: GitHub compatibility copy
- `.claude-plugin/` and `.codex-plugin/`: marketplace metadata
- `tests/cases/`: five positive and three refusal fixtures
- `references/openapi.json`: public contract snapshot used for offline validation
- `scripts/validate.mjs`: deterministic validation gate

See `SECURITY.md`, `PRIVACY.md`, and `TERMS.md` before use. MDRR is a remote beta service; this package does not promise service availability, accuracy, or retention behavior.
