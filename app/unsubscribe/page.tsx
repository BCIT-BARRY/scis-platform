import type { Metadata } from "next";
import Link from "next/link";
import { unsubscribeAction } from "@/app/actions/unsubscribe";
import { AuthLayout } from "@/components/account/AuthLayout";
import { Hl } from "@/components/site/Decor";
import { FormSuccess } from "@/components/ui/FormSuccess";
import { SubmitButton } from "@/components/ui/form";
import { unsubscribeAddress } from "@/lib/unsubscribe";

export const metadata: Metadata = {
  title: "Unsubscribe",
  robots: { index: false },
};

// Unsubscribing on click, not on load, keeps mail scanners from using up the link
export default async function UnsubscribePage({
  searchParams,
}: PageProps<"/unsubscribe">) {
  const { t, done } = await searchParams;
  const token = typeof t === "string" ? t : "";
  const valid = Boolean(unsubscribeAddress(token));

  return (
    <AuthLayout
      eyebrow="Updates"
      title={
        <>
          Stop <Hl size="hero">updates</Hl>
        </>
      }
      lede="Choose whether to keep getting news from the initiatives you support."
    >
      {done ? (
        <FormSuccess
          icon="check"
          title="You are unsubscribed"
          actions={
            <Link href="/" className="btn btn-primary">
              Back to the site
            </Link>
          }
        >
          <p>You will not get any more update emails.</p>
        </FormSuccess>
      ) : valid ? (
        <form action={unsubscribeAction}>
          <input type="hidden" name="t" value={token} />
          <SubmitButton className="btn-block" pendingLabel="Unsubscribing…">
            Unsubscribe
          </SubmitButton>
        </form>
      ) : (
        <p role="alert" className="alert alert-error">
          This link is not valid. Ask our team for a new one.
        </p>
      )}
    </AuthLayout>
  );
}
