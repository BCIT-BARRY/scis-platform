import { pathToFileURL } from "node:url";

export const STATUSES = [
  "Backlog",
  "In Progress",
  "In Staging",
  "In Production",
  "Completed",
];

export function parseRefs(text) {
  const numbers = new Set();
  for (const match of (text ?? "").matchAll(/\brefs?\b((?:\s*,?\s*#\d+)+)/gi)) {
    for (const number of match[1].matchAll(/#(\d+)/g))
      numbers.add(Number(number[1]));
  }
  return [...numbers];
}

export function isForward(current, target) {
  return STATUSES.indexOf(target) > STATUSES.indexOf(current ?? "Backlog");
}

// ponytail: title match, two open issues with one title both move; match by item id if that bites
export function matchItems(items, title) {
  return items.filter((item) => item.type === "ISSUE" && item.title === title);
}

async function graphql(query, variables) {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.SCIS_BOARD_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });
  const body = await response.json();
  if (!response.ok || body.errors)
    throw new Error(JSON.stringify(body.errors ?? body));
  return body.data;
}

// Board token cannot read private issues, so titles come from the workflow token
async function issueTitle(number) {
  const response = await fetch(
    `https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/issues/${number}`,
    {
      headers: {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
      },
    },
  );
  if (response.status === 404) return null;
  if (!response.ok)
    throw new Error(`Issue #${number}: HTTP ${response.status}`);
  const issue = await response.json();
  return issue.pull_request ? null : issue.title;
}

const BOARD_VARIABLES = () => ({
  owner: process.env.SCIS_BOARD_OWNER,
  number: Number(process.env.SCIS_BOARD_PROJECT),
});

async function loadBoard() {
  const data = await graphql(
    `
      query ($owner: String!, $number: Int!) {
        user(login: $owner) {
          projectV2(number: $number) {
            id
            field(name: "Status") {
              ... on ProjectV2SingleSelectField {
                id
                options {
                  id
                  name
                }
              }
            }
          }
        }
      }
    `,
    BOARD_VARIABLES(),
  );
  const project = data.user.projectV2;
  const options = Object.fromEntries(
    project.field.options.map((option) => [option.name, option.id]),
  );
  const missing = STATUSES.filter((status) => !options[status]);
  if (missing.length)
    throw new Error(`Status field missing options: ${missing.join(", ")}`);
  return { projectId: project.id, fieldId: project.field.id, options };
}

async function loadItems() {
  const items = [];
  let after = null;
  do {
    const data = await graphql(
      `
        query ($owner: String!, $number: Int!, $after: String) {
          user(login: $owner) {
            projectV2(number: $number) {
              items(first: 100, after: $after) {
                pageInfo {
                  hasNextPage
                  endCursor
                }
                nodes {
                  id
                  type
                  title: fieldValueByName(name: "Title") {
                    ... on ProjectV2ItemFieldTextValue {
                      text
                    }
                  }
                  status: fieldValueByName(name: "Status") {
                    ... on ProjectV2ItemFieldSingleSelectValue {
                      name
                    }
                  }
                }
              }
            }
          }
        }
      `,
      { ...BOARD_VARIABLES(), after },
    );
    const { nodes, pageInfo } = data.user.projectV2.items;
    for (const node of nodes) {
      items.push({
        id: node.id,
        type: node.type,
        title: node.title?.text ?? null,
        status: node.status?.name ?? null,
      });
    }
    after = pageInfo.hasNextPage ? pageInfo.endCursor : null;
  } while (after);
  return items;
}

async function setStatus(board, item, target) {
  await graphql(
    `
      mutation (
        $projectId: ID!
        $itemId: ID!
        $fieldId: ID!
        $optionId: String!
      ) {
        updateProjectV2ItemFieldValue(
          input: {
            projectId: $projectId
            itemId: $itemId
            fieldId: $fieldId
            value: { singleSelectOptionId: $optionId }
          }
        ) {
          projectV2Item {
            id
          }
        }
      }
    `,
    {
      projectId: board.projectId,
      itemId: item.id,
      fieldId: board.fieldId,
      optionId: board.options[target],
    },
  );
  console.log(
    `"${item.title}" moved from ${item.status ?? "no status"} to ${target}`,
  );
}

async function moveTitle(board, items, title, target) {
  const matches = matchItems(items, title);
  if (matches.length === 0)
    return console.log(`"${title}" is not on the board`);
  for (const item of matches) {
    if (isForward(item.status, target)) await setStatus(board, item, target);
    else console.log(`"${title}" stays at ${item.status}`);
  }
}

async function main([command, arg]) {
  if (!process.env.SCIS_BOARD_TOKEN) {
    return console.log("SCIS_BOARD_TOKEN not set, board update skipped");
  }
  const board = await loadBoard();
  const items = await loadItems();

  if (command === "issue")
    return moveTitle(board, items, process.env.ISSUE_TITLE, arg);
  if (command === "refs") {
    for (const number of parseRefs(process.env.PR_BODY)) {
      const title = await issueTitle(number);
      if (title) await moveTitle(board, items, title, arg);
    }
    return;
  }
  if (command === "promote") {
    for (const item of items.filter((i) => i.status === "In Staging")) {
      await setStatus(board, item, "In Production");
    }
    return;
  }
  throw new Error(`Unknown command: ${command}`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
