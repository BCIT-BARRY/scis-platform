import { expect, test } from "@playwright/test";
import { alert } from "./helpers";

test("a tampered unsubscribe link is refused", async ({ page, request }) => {
  await page.goto("/unsubscribe?t=bm9ib2R5.tampered");

  await expect(alert(page)).toContainText("not valid");
  await expect(page.getByRole("button", { name: "Unsubscribe" })).toHaveCount(
    0,
  );

  const response = await request.post("/api/unsubscribe?t=bm9ib2R5.tampered");
  expect(response.status()).toBe(400);
});
