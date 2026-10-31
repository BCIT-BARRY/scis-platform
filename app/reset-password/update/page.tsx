import type { Metadata } from "next";
import { AuthLayout } from "@/components/account/AuthLayout";
import { Hl } from "@/components/site/Decor";
import { NewPasswordForm } from "@/components/site/AuthForms";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false },
};

export default async function UpdatePasswordPage({
  searchParams,
}: PageProps<"/reset-password/update">) {
  const invited = (await searchParams).invite === "1";
  await requireUser(
    null,
    invited ? "/reset-password/update?invite=1" : "/reset-password/update",
  );
  return (
    <AuthLayout
      eyebrow="Account"
      title={
        invited ? (
          <>
            Set your <Hl size="hero">password</Hl>
          </>
        ) : (
          <>
            Choose a new <Hl size="hero">password</Hl>
          </>
        )
      }
    >
      <NewPasswordForm next={invited ? "/admin" : undefined} />
    </AuthLayout>
  );
}
