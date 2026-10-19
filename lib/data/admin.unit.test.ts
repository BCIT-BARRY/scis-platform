import { expect, test } from "vitest";
import {
  addResource,
  decideAdvancement,
  decideProposal,
  removeResource,
  saveThresholds,
  setInitiativeFlag,
  setSuspended,
} from "./admin";
import type { Initiative, User } from "./index";

const actor = (role: User["role"]) => ({ id: "u1", role }) as User;
const initiative = {} as Initiative;

const mutations = {
  saveThresholds: (a: User) => saveThresholds(a, { interest: 1, forming: 2 }),
  decideProposal: (a: User) => decideProposal(a, initiative, "approve"),
  decideAdvancement: (a: User) => decideAdvancement(a, initiative, "approve"),
  setInitiativeFlag: (a: User) =>
    setInitiativeFlag(a, initiative, "featured", true),
  setSuspended: (a: User) => setSuspended(a, actor("supporter"), true),
  addResource: (a: User) => addResource(a, {} as never),
  removeResource: (a: User) => removeResource(a, "r1"),
};

test.each(Object.entries(mutations))(
  "%s rejects a non admin actor",
  async (_, run) => {
    for (const role of ["supporter", "organizer"] as const) {
      await expect(run(actor(role))).rejects.toThrow("Admin access required");
    }
  },
);
