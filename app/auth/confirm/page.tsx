import type { Metadata } from "next";
import { confirmLinkAction } from "@/app/actions/auth";
import { ConfirmCard } from "@/components/account/ConfirmCard";
import { Hl } from "@/components/site/Decor";
import { SubmitButton } from "@/components/ui/form";

export const metadata: Metadata = {
  title: "Confirm",
  robots: { index: false },
};

const FIELDS = ["token_hash", "type", "next"] as const;

// Verifying on click, not on load, keeps mail scanners from using up the link
export default async function ConfirmPage({
  searchParams,
}: PageProps<"/auth/confirm">) {
  const params = await searchParams;
  const recovery = params.type === "recovery";
  return (
    <ConfirmCard
      title={
        recovery ? (
          <>
            Reset Your <Hl size="hero">Password</Hl>
          </>
        ) : (
          <>
            One More <Hl size="hero">Step</Hl>
          </>
        )
      }
      lede={
        recovery
          ? "You are almost there. Continue to choose a new password."
          : "You are almost there. Continue to finish signing in."
      }
      note="This link works once and expires after a short time. Did not ask for this? You can safely close this tab."
    >
      <form action={confirmLinkAction}>
        {FIELDS.map((name) => {
          const value = params[name];
          return (
            <input
              key={name}
              type="hidden"
              name={name}
              value={typeof value === "string" ? value : ""}
            />
          );
        })}
        <SubmitButton className="btn-block" pendingLabel="Continuing…">
          {recovery ? "Continue to Reset Password" : "Continue"}
        </SubmitButton>
      </form>
    </ConfirmCard>
  );
}
