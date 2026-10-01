import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const GROUPS = [
  "Added",
  "Changed",
  "Deprecated",
  "Removed",
  "Fixed",
  "Security",
];
const BUMPS = ["patch", "minor", "major"];

export function parseChangeset(text, name) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const end = lines.indexOf("---", 1);
  if (lines[0] !== "---" || end === -1) {
    throw new Error(`${name}: missing frontmatter`);
  }
  const bump =
    lines
      .slice(1, end)
      .map((line) => line.match(/:\s*(patch|minor|major)\s*$/)?.[1])
      .find(Boolean) ?? null;
  const entries = lines
    .slice(end + 1)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(\w+):\s+(.+)$/);
      if (!match || !GROUPS.includes(match[1])) {
        throw new Error(
          `${name}: "${line}" must start with ${GROUPS.join(", ")} and a colon`,
        );
      }
      return { group: match[1], text: match[2] };
    });
  if (bump && entries.length === 0) {
    throw new Error(`${name}: ${bump} bump needs at least one entry`);
  }
  return { bump, entries };
}

export function highestBump(changesets) {
  return changesets.reduce(
    (top, { bump }) => (BUMPS.indexOf(bump) > BUMPS.indexOf(top) ? bump : top),
    null,
  );
}

export function nextVersion(version, bump) {
  const [major, minor, patch] = version.split(".").map(Number);
  if (bump === "major") return `${major + 1}.0.0`;
  if (bump === "minor") return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

export function renderSection(version, date, changesets) {
  const entries = changesets.flatMap((changeset) => changeset.entries);
  const groups = GROUPS.map((group) => {
    const items = entries
      .filter((entry) => entry.group === group)
      .map((entry) => `- ${entry.text[0].toUpperCase()}${entry.text.slice(1)}`);
    return items.length ? `### ${group}\n\n${items.join("\n")}\n` : "";
  }).filter(Boolean);
  return `## [${version}] - ${date}\n\n${groups.join("\n")}`;
}

export function insertSection(changelog, section) {
  const index = changelog.search(/^## \[/m);
  if (index === -1) return `${changelog.trimEnd()}\n\n${section}`;
  return `${changelog.slice(0, index)}${section}\n${changelog.slice(index)}`;
}

export function extractSection(changelog, version) {
  const start = changelog.indexOf(`## [${version}]`);
  if (start === -1) throw new Error(`CHANGELOG.md has no ${version} section`);
  const next = changelog.slice(start + 1).search(/^## \[/m);
  const section =
    next === -1
      ? changelog.slice(start)
      : changelog.slice(start, start + 1 + next);
  return section.split("\n").slice(1).join("\n").trim();
}

function readChangesets() {
  const dir = ".changeset";
  return readdirSync(dir)
    .filter((file) => file.endsWith(".md") && file !== "README.md")
    .map((file) => parseChangeset(readFileSync(join(dir, file), "utf8"), file));
}

function main([flag, arg]) {
  const changelog = readFileSync("CHANGELOG.md", "utf8");
  const { version } = JSON.parse(readFileSync("package.json", "utf8"));

  if (flag === "--section") return console.log(extractSection(changelog, arg));
  if (flag === "--verify") {
    const top = changelog.match(/^## \[([^\]]+)\]/m)?.[1];
    if (top !== version)
      throw new Error(`CHANGELOG.md top ${top} != package.json ${version}`);
    return console.log(`CHANGELOG.md and package.json agree on ${version}`);
  }

  const changesets = readChangesets();
  if (flag === "--check")
    return console.log(`${changesets.length} changesets valid`);

  const bump = highestBump(changesets);
  if (!bump) throw new Error("No changeset with a version bump");
  const next = nextVersion(version, bump);
  const date = new Date().toISOString().slice(0, 10);
  writeFileSync(
    "CHANGELOG.md",
    insertSection(changelog, renderSection(next, date, changesets)),
  );
  console.log(next);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
