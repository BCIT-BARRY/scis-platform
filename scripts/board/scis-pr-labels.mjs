import { pathToFileURL } from "node:url";
import { parseRefs } from "./scis-board.mjs";

const MIRRORED = /^(bug|enhancement|P[0-3]|area:.+)$/;

const TITLE_TYPES = {
  feat: ["enhancement"],
  fix: ["bug"],
  docs: ["area:docs"],
  ci: ["area:infra"],
};

export function titleLabels(title) {
  return TITLE_TYPES[title.match(/^(\w+)(\(.+\))?!?:/)?.[1]] ?? [];
}

export function syncPlan(prLabels, issueLabels) {
  const mirrored = [
    ...new Set(issueLabels.filter((name) => MIRRORED.test(name))),
  ];
  const priority = mirrored.filter((name) => /^P\d$/.test(name)).sort()[0];
  const wanted = mirrored.filter(
    (name) => !/^P\d$/.test(name) || name === priority,
  );
  return {
    add: wanted.filter((name) => !prLabels.includes(name)),
    remove: prLabels.filter(
      (name) => MIRRORED.test(name) && !wanted.includes(name),
    ),
  };
}

export async function api(path, method = "GET", body) {
  const response = await fetch(
    `https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}${path}`,
    {
      method,
      headers: {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
      },
      body: body && JSON.stringify(body),
    },
  );
  if (response.status === 404) return null;
  if (!response.ok)
    throw new Error(`${method} ${path}: HTTP ${response.status}`);
  return response.json();
}

async function main() {
  const number = process.env.PR_NUMBER;
  const refs = parseRefs(process.env.PR_BODY);
  const issues = await Promise.all(refs.map((n) => api(`/issues/${n}`)));
  const issueLabels = refs.length
    ? issues
        .filter((issue) => issue && !issue.pull_request)
        .flatMap((issue) => issue.labels.map((label) => label.name))
    : titleLabels(process.env.PR_TITLE ?? "");
  const pr = await api(`/issues/${number}`);
  const plan = syncPlan(
    pr.labels.map((label) => label.name),
    issueLabels,
  );
  const { add } = plan;
  // Without referenced issues, labels set by hand in the sidebar are the source.
  const remove = refs.length ? plan.remove : [];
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
