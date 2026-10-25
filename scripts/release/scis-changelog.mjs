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
  const entries = [];
  let group = null;
  for (const line of lines.slice(end + 1).map((l) => l.trim())) {
    if (!line) continue;
    const heading = line.match(/^###\s+(.+)$/)?.[1];
    if (heading !== undefined) {
      if (!GROUPS.includes(heading)) {
        throw new Error(
          `${name}: "${line}" must be ### followed by ${GROUPS.join(", ")}`,
        );
      }
      group = heading;
      continue;
    }
    const text = line.match(/^-\s+(.+)$/)?.[1];
    if (!text || !group) {
      throw new Error(
        `${name}: "${line}" must be a "- " bullet under a ### ${GROUPS.join(", ")} heading`,
      );
    }
    entries.push({ group, text });
  }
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

export function releaseStamp(now = new Date()) {
  const format = (options) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Vancouver",
      ...options,
    }).format(now);
  const date = format({ year: "numeric", month: "2-digit", day: "2-digit" });
  const time = format({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const zone = format({ timeZoneName: "short" }).split(" ").pop();
  return `${date} @ ${time} ${zone}`;
}

export function versionLink(repoUrl, previous, version) {
  return `[${version}]: ${repoUrl}/compare/${previous}...${version}`;
}

const LINK_DEFINITION = /^\[\d+\.\d+\.\d+\]: \S+$/m;

export function insertSection(changelog, section, link) {
  const index = changelog.search(/^## \[/m);
  const result =
    index === -1
      ? `${changelog.trimEnd()}\n\n${section}`
      : `${changelog.slice(0, index)}${section}\n${changelog.slice(index)}`;
  if (!link) return result;
  const links = result.search(LINK_DEFINITION);
  return links === -1
    ? `${result.trimEnd()}\n\n${link}\n`
    : `${result.slice(0, links)}${link}\n${result.slice(links)}`;
}

export function extractSection(changelog, version) {
  const start = changelog.indexOf(`## [${version}]`);
  if (start === -1) throw new Error(`CHANGELOG.md has no ${version} section`);
  const rest = changelog.slice(start + 1);
  const ends = [rest.search(/^## \[/m), rest.search(LINK_DEFINITION)].filter(
    (i) => i !== -1,
  );
  const section = ends.length
    ? changelog.slice(start, start + 1 + Math.min(...ends))
    : changelog.slice(start);
  const body = section.trim().replace(/^#/gm, "##");
  const link = changelog
    .split("\n")
    .find((line) => line.startsWith(`[${version}]: `));
  return link ? `${body}\n\n${link}` : body;
}

export function sectionsSince(changelog, released) {
  const versions = [...changelog.matchAll(/^## \[(\d+\.\d+\.\d+)\]/gm)].map(
    (match) => match[1],
  );
  const end = versions.indexOf(released);
  return versions
    .slice(0, end === -1 ? versions.length : end)
    .map((version) => extractSection(changelog, version))
    .join("\n\n");
}

function readChangesets() {
  const dir = ".changeset";
  return readdirSync(dir)
    .filter((file) => file.endsWith(".md") && file !== "README.md")
    .map((file) => parseChangeset(readFileSync(join(dir, file), "utf8"), file));
}

function main([flag, arg]) {
  const changelog = readFileSync("CHANGELOG.md", "utf8");
  const { version, repository } = JSON.parse(
    readFileSync("package.json", "utf8"),
  );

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
  writeFileSync(
    "CHANGELOG.md",
    insertSection(
      changelog,
      renderSection(next, releaseStamp(), changesets),
      versionLink(repository.url, version, next),
    ),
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
