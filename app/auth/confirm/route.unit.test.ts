import { NextRequest } from "next/server";
import { beforeEach, expect, test, vi } from "vitest";

const verifyOtp = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase", () => ({
  supabaseConfig: () => ({ url: "https://x.supabase.co", key: "k" }),
  supabaseServer: async () => ({ auth: { verifyOtp } }),
}));

const { GET } = await import("./route");
const get = (query: string) =>
  GET(new NextRequest(`https://site.test/auth/confirm?${query}`));

beforeEach(() => verifyOtp.mockReset());

test("a valid sign up link signs in and goes to the dashboard", async () => {
  verifyOtp.mockResolvedValue({ error: null });
  const res = await get("token_hash=abc&type=email&next=/dashboard");
  expect(verifyOtp).toHaveBeenCalledWith({ type: "email", token_hash: "abc" });
  expect(res.headers.get("location")).toBe("https://site.test/dashboard");
});

test("a recovery link goes to the new password page", async () => {
  verifyOtp.mockResolvedValue({ error: null });
  const res = await get(
    "token_hash=abc&type=recovery&next=/reset-password/update",
  );
  expect(res.headers.get("location")).toBe(
    "https://site.test/reset-password/update",
  );
});

test("a used or expired link goes to log in with an error", async () => {
  verifyOtp.mockResolvedValue({ error: { code: "otp_expired" } });
  const res = await get("token_hash=abc&type=email");
  expect(res.headers.get("location")).toBe(
    "https://site.test/login?error=link",
  );
});

test("an unknown type or an open redirect is refused", async () => {
  verifyOtp.mockResolvedValue({ error: null });
  expect((await get("token_hash=abc&type=sms")).headers.get("location")).toBe(
    "https://site.test/login?error=link",
  );
  expect(verifyOtp).not.toHaveBeenCalled();
  const res = await get("token_hash=abc&type=email&next=//evil.test");
  expect(res.headers.get("location")).toBe("https://site.test/dashboard");
});
