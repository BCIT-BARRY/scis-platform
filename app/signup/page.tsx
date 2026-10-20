import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/account/AuthLayout";
import { Hl } from "@/components/site/Decor";
import { SignUpForm } from "@/components/site/AuthForms";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign up",
  description:
    "Create a supporter account to track what you back, or an organizer account to propose and manage an initiative.",
};

export default async function SignUpPage({
  searchParams,
}: PageProps<"/signup">) {
  const { role } = await searchParams;
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <AuthLayout
      eyebrow="Join the network"
      title={
        <>
          Create your <Hl size="hero">account</Hl>
        </>
      }
      lede="Support initiatives near you, or propose and run one of your own."
      note={
        <>
          Already have an account? <Link href="/login">Log in</Link>.
        </>
      }
    >
      <SignUpForm
        defaultRole={role === "organizer" ? "organizer" : "supporter"}
      />
    </AuthLayout>
  );
}
