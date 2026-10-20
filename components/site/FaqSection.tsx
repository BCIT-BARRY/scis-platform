import type { ReactNode } from "react";
import { FAQS } from "@/lib/content";
import { Hl } from "./Decor";
import { Faq } from "./Faq";
import { Heading } from "./Heading";
import { Reveal } from "./Reveal";

export function FaqSection({
  title = (
    <>
      Questions, <Hl>answered</Hl>
    </>
  ),
  faqs = FAQS,
}: {
  title?: ReactNode;
  faqs?: { q: string; a: string }[];
}) {
  return (
    <section
      data-motion="manual"
      className="section"
      aria-labelledby="faq-heading"
    >
      <div className="container stack-lg">
        <Reveal className="section-head center">
          <Heading id="faq-heading" align="center">
            {title}
          </Heading>
        </Reveal>
        <Reveal delay={0.2}>
          <Faq items={faqs} />
        </Reveal>
      </div>
    </section>
  );
}
