import type { Metadata } from "next";
import { AuthLayout } from "@/components/account/AuthLayout";
import { Hl } from "@/components/site/Decor";
import { NewPasswordForm } from "@/components/site/AuthForms";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false },
};

export default async function UpdatePasswordPage() {
  await requireUser(null, "/reset-password/update");
  return (
    <AuthLayout
      eyebrow="Account"
      title={
        <>
          Choose a new <Hl size="hero">password</Hl>
        </>
      }
    >
      <NewPasswordForm />
    </AuthLayout>
  );
}
