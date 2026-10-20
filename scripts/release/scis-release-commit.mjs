import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function treeEntries(nameStatus, read) {
  return nameStatus
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [status, path] = line.split("\t");
      return status === "D"
        ? { path, mode: "100644", type: "blob", sha: null }
        : { path, mode: "100644", type: "blob", content: read(path) };
    });
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const api = (path, body, method = "POST") =>
  JSON.parse(
    execFileSync("gh", ["api", "-X", method, path, "--input", "-"], {
      encoding: "utf8",
      input: JSON.stringify(body),
    }),
  );

// The API authors the commit as the token owner, so the squash merge carries no bot co-author
function main([branch, message]) {
  if (!branch || !message) {
    throw new Error("usage: scis-release-commit.mjs <branch> <message>");
  }
  const repo = `repos/${process.env.GITHUB_REPOSITORY}/git`;
  const parent = git("rev-parse", "HEAD");
  const tree = api(`${repo}/trees`, {
    base_tree: git("rev-parse", "HEAD^{tree}"),
    tree: treeEntries(
      git("diff", "--cached", "--name-status", "--no-renames"),
      (path) => readFileSync(path, "utf8"),
    ),
  });
  const commit = api(`${repo}/commits`, {
    message,
    tree: tree.sha,
    parents: [parent],
  });
  try {
    api(
      `${repo}/refs/heads/${branch}`,
      { sha: commit.sha, force: true },
      "PATCH",
    );
  } catch {
    api(`${repo}/refs`, { ref: `refs/heads/${branch}`, sha: commit.sha });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
