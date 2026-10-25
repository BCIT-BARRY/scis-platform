import { spawnSync } from "node:child_process";
import { GROUPS } from "./scis-changelog.mjs";

const args = process.argv.slice(2);
const subcommand = args.find((arg) => !arg.startsWith("-"));
const adding = !subcommand || subcommand === "add";

// Local dev branches go stale and CI has no local dev, so compare against GitHub's dev
if (subcommand === "status" && !args.some((arg) => arg.startsWith("--since"))) {
  args.push("--since=origin/dev");
}

if (adding) {
  console.log(
    `After the prompt, edit the new file: ### ${GROUPS.join(", ")} headings, one "- " bullet per change`,
  );
}

const changeset = spawnSync(
  process.execPath,
  ["node_modules/@changesets/cli/bin.js", ...args],
  { stdio: "inherit" },
);
if (changeset.status !== 0) process.exit(changeset.status ?? 1);

if (adding) {
  const check = spawnSync(
    process.execPath,
    ["scripts/release/scis-changelog.mjs", "--check"],
    {
      stdio: "inherit",
    },
  );
  process.exit(check.status ?? 1);
}
