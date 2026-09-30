import { spawnSync } from "node:child_process";
import { GROUPS } from "./scis-changelog.mjs";

const args = process.argv.slice(2);
const subcommand = args.find((arg) => !arg.startsWith("-"));
const adding = !subcommand || subcommand === "add";

if (adding) {
  console.log(
    `Start each changeset line with ${GROUPS.map((group) => `${group}:`).join(", ")}`,
  );
}

// shell: true resolves changeset.cmd on Windows
const changeset = spawnSync("changeset", args, {
  stdio: "inherit",
  shell: true,
});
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
