import { describe, expect, test } from "vitest";
import { sampleDb } from "../../lib/data/seed";
import {
  TEST_CONTRIBUTIONS,
  TEST_INITIATIVES,
  TEST_NOTIFICATIONS,
  TEST_PASSWORD,
  TEST_UPDATES,
  TEST_USERS,
} from "./test-accounts";

const keys = new Set(TEST_USERS.map((u) => u.key));
const initiativeIds = new Set(TEST_INITIATIVES.map((i) => i.id));

describe("test accounts", () => {
  test("the shared password passes the local Supabase rule", () => {
    expect(TEST_PASSWORD.length).toBeGreaterThanOrEqual(8);
  });

  test("keys and emails are unique", () => {
    expect(keys.size).toBe(TEST_USERS.length);
    const emails = TEST_USERS.map((u) => u.email.toLowerCase());
    expect(new Set(emails).size).toBe(emails.length);
  });

  test("nothing overlaps the sample seed", () => {
    const sample = sampleDb();
    const sampleEmails = new Set(sample.users.map((u) => u.email));
    const sampleIds = new Set(sample.initiatives.map((i) => i.id));
    for (const user of TEST_USERS)
      expect(sampleEmails.has(user.email)).toBe(false);
    for (const id of initiativeIds) expect(sampleIds.has(id)).toBe(false);
  });

  test("there is one admin and at least one of each other role", () => {
    const roles = TEST_USERS.map((u) => u.role);
    expect(roles.filter((r) => r === "admin")).toHaveLength(1);
    expect(roles).toContain("organizer");
    expect(roles).toContain("supporter");
  });

  test("every initiative, contribution, update and notification points at something real", () => {
    for (const i of TEST_INITIATIVES) expect(keys.has(i.owner)).toBe(true);
    for (const c of TEST_CONTRIBUTIONS)
      expect(initiativeIds.has(c.initiativeId)).toBe(true);
    for (const u of TEST_UPDATES)
      expect(initiativeIds.has(u.initiativeId)).toBe(true);
    for (const n of TEST_NOTIFICATIONS) expect(keys.has(n.user)).toBe(true);
  });

  test("an initiative's raised total matches its contributions", () => {
    for (const i of TEST_INITIATIVES) {
      const total = TEST_CONTRIBUTIONS.filter(
        (c) => c.initiativeId === i.id,
      ).reduce((sum, c) => sum + c.amountCents, 0);
      expect(i.raisedCents).toBe(total);
    }
  });

  test("the Starter initiative is two names short of the default threshold", () => {
    const starter = TEST_INITIATIVES.find(
      (i) => i.id === "view-royal-gear-library",
    );
    expect(starter?.stage).toBe("interest");
    expect(50 - (starter?.supporters ?? 0)).toBe(2);
  });
});
