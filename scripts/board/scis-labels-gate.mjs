import { pathToFileURL } from "node:url";
import { api } from "./scis-pr-labels.mjs";

const HOW =
  "Set them in the PR sidebar under Labels, or reference an issue that has them, for example Closes #N.";

export function labelProblems(labels) {
  const priorities = labels.filter((name) => /^P[0-3]$/.test(name));
  const problems = [];
  if (priorities.length === 0)
    problems.push("Add one priority label: P0, P1, P2 or P3.");
  if (priorities.length > 1)
    problems.push(`Keep one priority label, found ${priorities.join(", ")}.`);
  if (!labels.some((name) => name.startsWith("area:")))
    problems.push(
      "Add an area label: area:frontend, area:backend, area:infra or area:docs.",
    );
  return problems.length ? [...problems, HOW] : [];
}

async function main() {
  const pr = await api(`/issues/${process.env.PR_NUMBER}`);
  const problems = labelProblems(pr.labels.map((label) => label.name));
  if (!problems.length) return console.log("Priority and area labels present");
  console.error(`::error title=Labels::${problems.join(" ")}`);
  process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
