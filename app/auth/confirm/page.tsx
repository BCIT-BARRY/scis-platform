import type { Metadata } from "next";
import { confirmLinkAction } from "@/app/actions/auth";
import { AuthLayout } from "@/components/account/AuthLayout";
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
  return (
    <AuthLayout
      eyebrow="Account"
      title={
        <>
          One more <Hl size="hero">step</Hl>
        </>
      }
      lede="Continue to finish signing in."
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
          Continue
        </SubmitButton>
      </form>
    </AuthLayout>
  );
}
