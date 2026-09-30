import { describe, expect, test } from "vitest";
import {
  extractSection,
  highestBump,
  insertSection,
  nextVersion,
  parseChangeset,
  renderSection,
} from "./scis-changelog.mjs";

const minor =
  '---\n"scis-platform": minor\n---\n\nAdded: login page\nFixed: footer link\n';

describe("parseChangeset", () => {
  test("reads bump and grouped entries", () => {
    expect(parseChangeset(minor, "a.md")).toEqual({
      bump: "minor",
      entries: [
        { group: "Added", text: "login page" },
        { group: "Fixed", text: "footer link" },
      ],
    });
  });

  test("accepts Windows line endings", () => {
    expect(parseChangeset(minor.replace(/\n/g, "\r\n"), "a.md").bump).toBe(
      "minor",
    );
  });

  test("accepts an empty changeset", () => {
    expect(parseChangeset("---\n---\n", "empty.md")).toEqual({
      bump: null,
      entries: [],
    });
  });

  test("rejects an unknown group", () => {
    expect(() =>
      parseChangeset('---\n"scis-platform": patch\n---\n\nAdd: x\n', "b.md"),
    ).toThrow(/b\.md.*must start with/);
  });

  test("rejects a bump with no entries", () => {
    expect(() =>
      parseChangeset('---\n"scis-platform": patch\n---\n', "c.md"),
    ).toThrow(/needs at least one entry/);
  });
});

describe("versions", () => {
  test("highest bump wins", () => {
    expect(
      highestBump([{ bump: "patch" }, { bump: "minor" }, { bump: null }]),
    ).toBe("minor");
    expect(highestBump([{ bump: null }])).toBeNull();
  });

  test("next version per bump", () => {
    expect(nextVersion("0.1.0", "patch")).toBe("0.1.1");
    expect(nextVersion("0.1.0", "minor")).toBe("0.2.0");
    expect(nextVersion("0.1.0", "major")).toBe("1.0.0");
  });
});

describe("sections", () => {
  const changelog =
    "# Changelog\n\nIntro.\n\n## [0.1.0] - 2026-09-23\n\n### Added\n\n- Foundation\n";
  const section = renderSection("0.2.0", "2026-09-30", [
    {
      bump: "minor",
      entries: [
        { group: "Fixed", text: "b" },
        { group: "Added", text: "a" },
      ],
    },
  ]);

  test("renders groups in Keep a Changelog order", () => {
    expect(section).toBe(
      "## [0.2.0] - 2026-09-30\n\n### Added\n\n- A\n\n### Fixed\n\n- B\n",
    );
  });

  test("capitalizes the first letter of each entry", () => {
    const entries = [
      { group: "Added", text: "login page" },
      { group: "Added", text: "`pnpm changeset` guidance" },
    ];
    expect(
      renderSection("0.2.0", "2026-09-30", [{ bump: "minor", entries }]),
    ).toBe(
      "## [0.2.0] - 2026-09-30\n\n### Added\n\n- Login page\n- `pnpm changeset` guidance\n",
    );
  });

  test("inserts above the latest version, keeps older sections intact", () => {
    const result = insertSection(changelog, section);
    expect(result.indexOf("## [0.2.0]")).toBeLessThan(
      result.indexOf("## [0.1.0]"),
    );
    expect(
      result.endsWith("## [0.1.0] - 2026-09-23\n\n### Added\n\n- Foundation\n"),
    ).toBe(true);
  });

  test("extracts one section body without its heading", () => {
    const result = insertSection(changelog, section);
    expect(extractSection(result, "0.2.0")).toBe(
      "### Added\n\n- A\n\n### Fixed\n\n- B",
    );
    expect(extractSection(result, "0.1.0")).toBe("### Added\n\n- Foundation");
  });

  test("missing section throws", () => {
    expect(() => extractSection(changelog, "9.9.9")).toThrow(
      /no 9\.9\.9 section/,
    );
  });
});
