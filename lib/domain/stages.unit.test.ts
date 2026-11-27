import { describe, expect, test } from "vitest";
import {
  advancement,
  DEFAULT_THRESHOLDS,
  nextStage,
  nextStepText,
  progressPercent,
  supporterGoal,
} from "./stages";

describe("supporterGoal", () => {
  test("reads interest and forming goals from thresholds", () => {
    const thresholds = { interest: 40, forming: 250 };
    expect(supporterGoal("interest", thresholds)).toBe(40);
    expect(supporterGoal("forming", thresholds)).toBe(250);
    expect(supporterGoal("active", thresholds)).toBeNull();
    expect(supporterGoal("funded", thresholds)).toBeNull();
  });
});

describe("nextStage", () => {
  test("has no request path past Active", () => {
    expect(nextStage("interest")).toBe("forming");
    expect(nextStage("forming")).toBe("active");
    expect(nextStage("active")).toBeNull();
  });
});

describe("progressPercent", () => {
  test("caps at 100", () => {
    expect(progressPercent(48, 50)).toBe(96);
    expect(progressPercent(80, 50)).toBe(100);
  });
});

describe("advancement", () => {
  const base = { stage: "interest" as const, advancementRequested: false };

  test("is eligible once supporters meet the saved threshold", () => {
    const lowered = { ...DEFAULT_THRESHOLDS, interest: 40 };
    expect(advancement({ ...base, supporters: 48 }, lowered)).toEqual({
      kind: "eligible",
      next: "forming",
    });
  });

  test("reports remaining supporters when short", () => {
    expect(
      advancement({ ...base, supporters: 48 }, DEFAULT_THRESHOLDS),
    ).toEqual({ kind: "short", goal: 50, remaining: 2 });
  });

  test("pending request wins over eligibility", () => {
    expect(
      advancement(
        { ...base, supporters: 60, advancementRequested: true },
        DEFAULT_THRESHOLDS,
      ),
    ).toEqual({ kind: "pending" });
  });

  test("active initiatives have no advancement path", () => {
    expect(
      advancement(
        { stage: "active", supporters: 0, advancementRequested: false },
        DEFAULT_THRESHOLDS,
      ),
    ).toEqual({ kind: "none" });
  });
});

describe("nextStepText", () => {
  test("says how many supporters are left", () => {
    expect(nextStepText({ kind: "short", goal: 50, remaining: 2 })).toBe(
      "2 to go",
    );
  });

  test("names the stage to request once eligible", () => {
    expect(nextStepText({ kind: "eligible", next: "forming" })).toBe(
      "Ready: request advancement to Community Formation",
    );
  });

  test("reports a requested advancement", () => {
    expect(nextStepText({ kind: "pending" })).toBe("Advancement requested");
  });

  test("has nothing to say past the last request", () => {
    expect(nextStepText({ kind: "none" })).toBeNull();
  });
});
