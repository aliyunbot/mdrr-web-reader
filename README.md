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

### Skills CLI

Install the latest tagged release for OpenClaw at user scope:

```sh
npx skills add aliyunbot/mdrr-web-reader \
  --skill mdrr-web-reader \
  --agent openclaw \
  --global \
  --yes
```

Use `--copy` when the host must not use symlinks. Omit `--global` to install into the current project instead.

### GitHub CLI

`gh skill install` discovers the canonical `skills/mdrr-web-reader/SKILL.md` directory and installs it into the selected host's skill location:

```sh
gh skill install aliyunbot/mdrr-web-reader mdrr-web-reader@v0.1.2 \
  --agent openclaw \
  --scope user
```

Omit `@v0.1.2` to follow the latest release. Use `--agent codex`, `--agent claude-code`, or another supported host name to target that host.

### Claude Code Plugin Marketplace

This repository is a Claude Code marketplace now. In Claude Code, add it and install the plugin:

```text
/plugin marketplace add aliyunbot/mdrr-web-reader
/plugin install mdrr-web-reader@mdrr-skills
```

Then run `/reload-plugins` if Claude Code does not load it immediately. The installed skill is available as `/mdrr-web-reader:mdrr-web-reader` and can also be selected implicitly from its description.

### Codex Plugin Marketplace

This repository includes the official Codex marketplace catalog at `.agents/plugins/marketplace.json` and a plugin manifest at `.codex-plugin/plugin.json`.

```sh
codex plugin marketplace add aliyunbot/mdrr-web-reader --ref main
codex plugin marketplace list
```

Open the ChatGPT desktop app's Plugins directory, select **MDRR Plugins**, install **mdrr-web-reader**, and restart the app if it does not appear immediately. The marketplace uses the plugin's versioned manifest for updates; `v0.1.2` is the current release.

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
