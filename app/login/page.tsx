import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/account/AuthLayout";
import { Hl } from "@/components/site/Decor";
import { LogInForm } from "@/components/site/AuthForms";
import { getCurrentUser, safeNext } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Log in",
  robots: { index: false },
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next: rawNext, error } = await searchParams;
  if (await getCurrentUser()) redirect(safeNext(rawNext));
  const next = safeNext(rawNext, "");

  return (
    <AuthLayout
      eyebrow="Welcome Back"
      title={
        <>
          Log <Hl size="hero">in</Hl>
        </>
      }
      lede="Track the initiatives you back and manage your profile."
      note={
        <>
          New here? <Link href="/signup">Create an account</Link>.
        </>
      }
    >
      {error === "link" && (
        <p role="alert" className="alert alert-warn">
          That link has expired or was already used. Log in, or request a new
          one.
        </p>
      )}
      <LogInForm next={next} />
    </AuthLayout>
  );
}
