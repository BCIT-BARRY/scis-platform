import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContributeForm } from "@/components/initiatives/ContributeForm";
import { FormHero } from "@/components/initiatives/FormHero";
import { Hl } from "@/components/site/Decor";
import { getCurrentUser } from "@/lib/auth";
import { getPublicInitiative } from "@/lib/data/initiatives";
import { stripeMode } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Contribute",
  robots: { index: false },
};

export default async function ContributePage({
  params,
  searchParams,
}: PageProps<"/initiatives/[id]/contribute">) {
  const initiative = await getPublicInitiative((await params).id);
  if (!initiative) notFound();
  const { cancelled } = await searchParams;
  const user = await getCurrentUser();

  return (
    <FormHero
      trail={[
        { href: "/initiatives", label: "Initiatives" },
        { href: `/initiatives/${initiative.id}`, label: initiative.name },
        { label: "Contribute" },
      ]}
      eyebrow="Contribute"
      title={
        <>
          Back this <Hl size="hero">initiative</Hl>
        </>
      }
      lede={`${initiative.name}. One time or monthly, paid securely by card, with a receipt by email.`}
      notes={
        <>
          {cancelled && (
            <p role="status" className="alert alert-info">
              Payment was cancelled. Nothing was charged.
            </p>
          )}
          {stripeMode() === "direct" && (
            <p role="status" className="alert alert-warn">
              <span className="pill pill-soon">Coming soon</span> Card payments.
              Your contribution is recorded as a pledge and no card is charged.
            </p>
          )}
        </>
      }
    >
      <ContributeForm
        initiativeId={initiative.id}
        defaults={{ name: user?.name, email: user?.email }}
      />
    </FormHero>
  );
}
