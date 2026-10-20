import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FormHero } from "@/components/initiatives/FormHero";
import { OfferForm } from "@/components/initiatives/OfferForm";
import { Hl } from "@/components/site/Decor";
import { getCurrentUser } from "@/lib/auth";
import { getPublicInitiative } from "@/lib/data/initiatives";
import { OFFER_COPY, OFFER_KINDS } from "@/lib/domain/catalog";

export const metadata: Metadata = {
  title: "Offer help",
  robots: { index: false },
};

export default async function HelpPage({
  params,
  searchParams,
}: PageProps<"/initiatives/[id]/help">) {
  const { id } = await params;
  const { kind: rawKind } = await searchParams;
  const initiative = await getPublicInitiative(id);
  const kind = OFFER_KINDS.find((k) => k === rawKind);
  if (!initiative || !kind) notFound();
  const copy = OFFER_COPY[kind];
  const user = await getCurrentUser();
  const words = copy.title.split(" ");

  return (
    <FormHero
      trail={[
        { href: "/initiatives", label: "Initiatives" },
        { href: `/initiatives/${initiative.id}`, label: initiative.name },
        { label: copy.title },
      ]}
      eyebrow="Other ways to help"
      title={
        <>
          {words.slice(0, -1).join(" ")} <Hl size="hero">{words.at(-1)}</Hl>
        </>
      }
      lede={`${copy.intro} Your offer goes straight to the ${initiative.name} organizers.`}
    >
      <OfferForm
        initiativeId={initiative.id}
        kind={kind}
        noteLabel={copy.noteLabel}
        defaults={{ name: user?.name, email: user?.email }}
      />
    </FormHero>
  );
}
