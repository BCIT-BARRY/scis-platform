import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/components/account/AuthLayout";
import { Hl } from "@/components/site/Decor";
import { ResetRequestForm } from "@/components/site/AuthForms";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false },
};

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      eyebrow="Account"
      title={
        <>
          Reset your <Hl size="hero">password</Hl>
        </>
      }
      lede="Enter your email and we will send a link to choose a new one."
      note={
        <>
          Remembered it? <Link href="/login">Log in</Link>.
        </>
      }
    >
      <ResetRequestForm />
    </AuthLayout>
  );
}
