import { Hl } from "@/components/site/Decor";
import { listInitiatives } from "@/lib/data/initiatives";
import { CtaProgram } from "./CtaProgram";

export async function ProposeCta() {
  const all = await listInitiatives();
  const names = all.reduce((sum, initiative) => sum + initiative.supporters, 0);
  return (
    <CtaProgram
      eyebrow="Not on the map yet?"
      title={
        <>
          Propose one for your <Hl size="tall">community</Hl>
        </>
      }
      lede="Anyone can propose a new tool library, repair café, makerspace, or library of things. SCIS reviews every proposal."
      stats={[
        {
          value: String(all.length),
          label: all.length === 1 ? "initiative listed" : "initiatives listed",
        },
        { value: String(names), label: "names added" },
      ]}
      action={{ href: "/start", label: "Propose an initiative" }}
      more={{ href: "/how-it-works", label: "How it works" }}
    />
  );
}
