import { pathToFileURL } from "node:url";
import { api } from "./scis-pr-labels.mjs";

const ANSWERS = {
  Priority: { pattern: /^(P[0-3])\b/, label: (m) => m[1], family: /^P\d$/ },
  Area: {
    pattern: /^(frontend|backend|infra|docs)\b/,
    label: (m) => `area:${m[1]}`,
    family: /^area:/,
  },
};

export function issueLabelPlan(body, current) {
  const add = [];
  const remove = [];
  for (const [heading, { pattern, label, family }] of Object.entries(ANSWERS)) {
    const section = body.match(
      new RegExp(`^### ${heading}\r?\n\r?\n(.*)$`, "m"),
    );
    const match = section?.[1].trim().match(pattern);
    if (!match) continue;
    const wanted = label(match);
    if (!current.includes(wanted)) add.push(wanted);
    remove.push(
      ...current.filter((name) => family.test(name) && name !== wanted),
    );
  }
  return { add, remove };
}

async function main() {
  const number = process.env.ISSUE_NUMBER;
  const { add, remove } = issueLabelPlan(
    process.env.ISSUE_BODY ?? "",
    JSON.parse(process.env.ISSUE_LABELS),
  );
  if (add.length)
    await api(`/issues/${number}/labels`, "POST", { labels: add });
  for (const name of remove) {
    await api(`/issues/${number}/labels/${encodeURIComponent(name)}`, "DELETE");
  }
  console.log(`#${number} labels added [${add}] removed [${remove}]`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
