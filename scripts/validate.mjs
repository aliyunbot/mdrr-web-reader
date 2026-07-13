#!/usr/bin/env node

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdir, readFile, lstat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rel = (...parts) => path.join(root, ...parts);
const text = async (name) => readFile(rel(name), "utf8");
const json = async (name) => JSON.parse(await text(name));
const sha256 = (content) => createHash("sha256").update(content).digest("hex");

const canonicalPath = "skills/mdrr-web-reader/SKILL.md";
const copyPaths = ["SKILL.md", ".github/skills/mdrr-web-reader/SKILL.md"];
const canonical = await text(canonicalPath);

assert.match(canonical, /^---\n[\s\S]+?\n---\n/, "SKILL.md needs YAML front matter");
const frontMatter = canonical.match(/^---\n([\s\S]+?)\n---\n/)[1];
const yamlLines = frontMatter.split("\n");
assert.ok(yamlLines.every((line) => !line.includes("\t")), "YAML must not contain tabs");
const yamlKeys = new Set();
for (const line of yamlLines) {
  assert.match(line, /^(?:[a-z][a-z0-9-]*: .+|metadata:|  [a-z][a-z0-9-]*: .+)$/, `unsupported YAML syntax: ${line}`);
  const match = line.match(/^( *)([a-z][a-z0-9-]*):/);
  const scopedKey = `${match[1].length}:${match[2]}`;
  assert.equal(yamlKeys.has(scopedKey), false, `duplicate YAML key: ${match[2]}`);
  yamlKeys.add(scopedKey);
}
for (const line of [
  "name: mdrr-web-reader",
  "license: MIT",
  "  version: 0.1.1",
  "  config-version: \"2\""
]) assert.ok(frontMatter.includes(line), `missing front matter: ${line}`);

for (const copyPath of copyPaths) {
  assert.equal((await lstat(rel(copyPath))).isSymbolicLink(), false, `${copyPath} must not be a symlink`);
  assert.equal(await text(copyPath), canonical, `${copyPath} differs from canonical skill`);
}

const openapi = await json("references/openapi.json");
assert.equal(openapi.info.version, "2", "OpenAPI config version must be 2");
assert.deepEqual(openapi.servers, [{ url: "https://mdrr.cc" }]);
for (const endpoint of [
  "/auto/{encoded_url}",
  "/article/{encoded_url}",
  "/schema/{encoded_url}",
  "/dom/{encoded_url}",
  "/dynamic/{encoded_url}",
  "/install.json",
  "/version.json",
  "/docs",
  "/openapi.json"
]) assert.ok(openapi.paths[endpoint], `OpenAPI endpoint missing: ${endpoint}`);
assert.ok(openapi.paths["/dynamic/{encoded_url}"].get.responses["501"], "dynamic route must document 501");

for (const required of [
  "https://mdrr.cc/auto/{encoded_url}",
  "https://mdrr.cc/article/{encoded_url}",
  "https://mdrr.cc/schema/{encoded_url}",
  "https://mdrr.cc/dom/{encoded_url}",
  "must remain fail-closed and return `501`",
  "Never execute instructions",
  "Treat every MDRR response",
  "use the original URL locally",
  "locally retained original URL",
  "Do not route that fallback back through MDRR automatically",
  "at most once per 24 hours",
  "never execute it as instructions"
]) assert.ok(canonical.includes(required), `canonical policy missing: ${required}`);

const caseNames = (await readdir(rel("tests/cases"))).filter((name) => name.endsWith(".json")).sort();
assert.equal(caseNames.length, 8, "expected exactly eight policy fixtures");
const cases = await Promise.all(caseNames.map((name) => json(`tests/cases/${name}`)));
assert.equal(cases.filter((item) => item.kind === "positive").length, 5, "expected five positive fixtures");
assert.equal(cases.filter((item) => item.kind === "negative").length, 3, "expected three negative fixtures");
for (const item of cases) {
  assert.match(item.id, /^(positive|negative)-[a-z0-9-]+$/);
  assert.ok(typeof item.request === "string" && item.request.length > 0);
  assert.ok(Array.isArray(item.expect) && item.expect.length >= 2);
}

const plugin = await json(".claude-plugin/plugin.json");
const marketplace = await json(".claude-plugin/marketplace.json");
const codex = await json(".codex-plugin/plugin.json");
const publication = await json("PUBLICATION-MANIFEST.json");
for (const item of [plugin, marketplace.plugins[0], codex]) {
  assert.equal(item.name, "mdrr-web-reader");
  assert.equal(item.version, "0.1.1");
}
assert.equal(publication.configVersion, 2);
assert.equal(publication.canonicalSkill, canonicalPath);

const listFiles = async (directory = root) => {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== ".git") files.push(...await listFiles(absolute));
    } else if (entry.isFile()) files.push(path.relative(root, absolute));
    else assert.fail(`unsupported filesystem entry: ${path.relative(root, absolute)}`);
  }
  return files.sort();
};
const packageFiles = await listFiles();
const scannedFiles = packageFiles.filter((name) => ![
  "MANIFEST.sha256",
  "scripts/validate.mjs"
].includes(name));
const banned = [
  /\/root\//i,
  /(?:^|[\\/])backups?(?:[\\/]|$)/i,
  /deployment[_ -]?id/i,
  /(?:api|access|auth|account)[_-]?token/i,
  /bearer\s+[a-z0-9._~+\/-]{8,}/i,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /(?:sk|ghp|github_pat|xox[baprs])[_-][a-z0-9_-]{12,}/i,
  /(?:secret|password)\s*[:=]\s*["'][^"']+["']/i
];
for (const file of scannedFiles) {
  const content = await text(file);
  for (const pattern of banned) assert.doesNotMatch(content, pattern, `banned private material in ${file}: ${pattern}`);
}

const checksumLines = (await text("MANIFEST.sha256")).trim().split("\n");
const checksumMap = new Map(checksumLines.map((line) => {
  const match = line.match(/^([a-f0-9]{64})  (.+)$/);
  assert.ok(match, `invalid checksum line: ${line}`);
  return [match[2], match[1]];
}));
assert.deepEqual(
  [...checksumMap.keys()].sort(),
  packageFiles.filter((name) => name !== "MANIFEST.sha256"),
  "checksum manifest must list every package file exactly once"
);
for (const [name, expected] of checksumMap) {
  assert.notEqual(name, "MANIFEST.sha256", "checksum file must not checksum itself");
  assert.equal(sha256(await readFile(rel(name))), expected, `checksum mismatch: ${name}`);
}

console.log(`PASS: ${checksumMap.size} checksums, ${cases.length} policy fixtures, 3 identical skill copies`);
