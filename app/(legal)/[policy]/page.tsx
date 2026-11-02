import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { pageMetadata } from "@/lib/site";
import styles from "./policy.module.css";

const POLICIES = {
  terms: "Terms of service",
  privacy: "Privacy policy",
  cookies: "Cookie policy",
  "donation-policy": "Donation policy",
  refunds: "Refund policy",
  accessibility: "Accessibility statement",
} as const;

type Policy = keyof typeof POLICIES;
const isPolicy = (value: string): value is Policy => value in POLICIES;

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(POLICIES).map((policy) => ({ policy }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[policy]">): Promise<Metadata> {
  const { policy } = await params;
  return isPolicy(policy)
    ? pageMetadata({ title: POLICIES[policy], path: `/${policy}` })
    : {};
}

const SUMMARIES: Partial<Record<Policy, React.ReactNode[]>> = {
  privacy: [
    "We ask for your name and email to send updates about initiatives you support.",
    "We ask for your postal code to confirm supporters are local. It is never shown publicly.",
    "Our servers keep a 30 day log of page requests, with the address they came from, to keep the platform secure.",
    "When you contribute to an initiative, its organizers can see your name, email, and amount so they can thank you and report to their members.",
    "We never sell your data.",
    "You can ask us to delete your information at any time.",
  ],
  accessibility: [
    "This platform is built to meet the Web Content Accessibility Guidelines at level AA.",
    "Every page works with a keyboard, a screen reader, and browser zoom, and respects reduced motion settings.",
    <>
      If something gets in your way, <Link href="/contact">tell us</Link> and
      we&apos;ll fix it.
    </>,
  ],
};

export default async function PolicyPage({ params }: PageProps<"/[policy]">) {
  const { policy } = await params;
  if (!isPolicy(policy)) notFound();
  const summary = SUMMARIES[policy];

  return (
    <section data-motion="manual" className={styles.legal}>
      <div className="container">
        <div className={styles.content}>
          <div className={styles.top}>
            <Reveal appear delay={0.2}>
              <p className="eyebrow">Policies</p>
            </Reveal>
            <Reveal appear delay={0.4} className={styles.title}>
              <Heading as="h1" align="center">
                {POLICIES[policy]}
              </Heading>
            </Reveal>
          </div>
          <div className={styles.bottom}>
            <Reveal appear delay={0.7} className={styles.rich}>
              <p className="pill pill-soon">Coming soon</p>
              {summary && (
                <ul>
                  {summary.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              )}
              <p>
                Questions? <Link href="/contact">Contact the SCIS team</Link>.
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
