import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { extractSection, sectionsSince } from "./scis-changelog.mjs";

const SQUASH_PR = /\(#(\d+)\)$/;

export function prNumbers(subjects) {
  return [
    ...new Set(subjects.map((s) => s.match(SQUASH_PR)?.[1]).filter(Boolean)),
  ].map(Number);
}

export function closedIssueLines(issues) {
  return [...new Set(issues)].sort((a, b) => b - a).map((n) => `- #${n}`);
}

export function releaseBody({ kind, version, released, whatChanged, issues }) {
  const summary =
    kind === "cut"
      ? [`Cuts ${version} on dev.`, "Squash merge only."]
      : [
          `Ships ${version} to main, replacing ${released}.`,
          "Merge commit only.",
        ];
  const issueLines = closedIssueLines(issues);
  return (
    [
      "## Summary",
      summary.map((line) => `- ${line}`).join("\n"),
      "## What changed",
      whatChanged,
      ...(issueLines.length ? ["## Issues closed", issueLines.join("\n")] : []),
      "## Test plan",
      `- [x] ${kind === "cut" ? "Validate" : "E2E"} on this PR gates the merge`,
    ].join("\n\n") + "\n"
  );
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();

function closedIssues(range) {
  const subjects = git("log", "--format=%s", range).split("\n").filter(Boolean);
  const repo = process.env.GITHUB_REPOSITORY;
  return prNumbers(subjects).flatMap((pr) =>
    execFileSync(
      "gh",
      [
        "pr",
        "view",
        String(pr),
        ...(repo ? ["-R", repo] : []),
        "--json",
        "closingIssuesReferences",
        "--jq",
        ".closingIssuesReferences[].number",
      ],
      { encoding: "utf8" },
    )
      .split("\n")
      .filter(Boolean)
      .map(Number),
  );
}

function main([kind]) {
  if (kind !== "cut" && kind !== "ship") {
    throw new Error("usage: scis-release-pr.mjs cut|ship");
  }
  const changelog = readFileSync("CHANGELOG.md", "utf8");
  const { version } = JSON.parse(readFileSync("package.json", "utf8"));
  const released = JSON.parse(git("show", "origin/main:package.json")).version;
  const lastCut = git(
    "log",
    "-1",
    "--format=%H",
    "--grep=^chore(release): cut",
    "origin/dev",
  );
  const range =
    kind === "cut"
      ? `${lastCut ? `${lastCut}..` : ""}origin/dev`
      : "origin/main..origin/dev";
  process.stdout.write(
    releaseBody({
      kind,
      version,
      released,
      whatChanged:
        kind === "cut"
          ? extractSection(changelog, version)
          : sectionsSince(changelog, released),
      issues: closedIssues(range),
    }),
  );
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
