import Link from "next/link";
import { StageTrack } from "@/components/initiatives/StageTrack";
import { CtaBand } from "@/components/site/CtaBand";
import { Hl } from "@/components/site/Decor";
import { FaqSection } from "@/components/site/FaqSection";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { PageHeader } from "@/components/ui/display";
import { PLATFORM_GIVES } from "@/lib/content";
import { getThresholds } from "@/lib/data/admin";
import styles from "./how.module.css";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "How it works",
  description:
    "How supporters back local initiatives, how organizers propose and grow them, and how SCIS reviews each stage.",
  path: "/how-it-works",
});

const TILE = [
  "tile-blue",
  "tile-leaf",
  "tile-violet",
  "tile-amber",
  "tile-clay",
];

function StepList({ steps }: { steps: string[] }) {
  return (
    <ol className={styles.cards}>
      {steps.map((step, i) => (
        <Reveal
          key={step}
          as="li"
          delay={Math.min(0.4 + 0.1 * i, 0.9)}
          className={`step ${i % 2 ? "tilt-l-sm" : "tilt-r-sm"}`}
        >
          <span className={`tile tile-sm ${TILE[i]}`}>0{i + 1}</span>
          <div>
            <p>{step}</p>
          </div>
        </Reveal>
      ))}
    </ol>
  );
}

export default async function HowItWorksPage() {
  const thresholds = await getThresholds();

  const supporters = [
    "Find an initiative on the map or from a link someone shared.",
    "Add your name. It takes 30 seconds and shows there's local demand.",
    "Contribute funds, one time or monthly, if you'd like to help pay for it.",
    "Offer to volunteer, donate tools or materials, or become a champion.",
    "Follow updates from your dashboard as it grows.",
  ];
  const organizers = [
    "Create an organizer account and propose your initiative.",
    "SCIS reviews the proposal and publishes it at Early Interest.",
    "Share your page. Supporters add names, contribute, and offer help.",
    `At ${thresholds.interest} names, ask SCIS to move to Community Formation. At ${thresholds.forming} supporters, ask to move to Secure Location and Fundraise.`,
    "Post updates, review offers, and track contributions from your portal.",
  ];

  return (
    <>
      <PageHeader
        eyebrow="How It Works"
        title={
          <>
            From an idea to <Hl>open doors</Hl>
          </>
        }
        lede="Supporters show there's demand, organizers do the work, and SCIS reviews each step so everyone can trust where a project stands."
      />

      <section
        data-motion="manual"
        className="section"
        aria-labelledby="supporters-heading"
      >
        <div className="container">
          <div className={styles.steps}>
            <Reveal delay={0.2} className={styles.left}>
              <div className="sec-title start">
                <p className="eyebrow">For Project Supporters</p>
                <Heading id="supporters-heading">
                  Back something <Hl>near you</Hl>
                </Heading>
              </div>
              <Link href="/initiatives" className="btn btn-primary">
                Browse initiatives
              </Link>
            </Reveal>
            <StepList steps={supporters} />
          </div>
        </div>
      </section>

      <section
        data-motion="manual"
        className="section section-sand"
        aria-labelledby="organizers-heading"
      >
        <div className="container">
          <div className="sec-col">
            <div className={`${styles.steps} ${styles.flip}`}>
              <Reveal delay={0.2} className={styles.left}>
                <div className="sec-title start">
                  <p className="eyebrow">For Initiative Organizers</p>
                  <Heading id="organizers-heading">
                    Start or list an <Hl>initiative</Hl>
                  </Heading>
                </div>
                <Link href="/start" className="btn btn-primary">
                  Start an initiative
                </Link>
              </Reveal>
              <StepList steps={organizers} />
            </div>
            <Reveal delay={0.3} className="card">
              <StageTrack current="forming" thresholds={thresholds} />
            </Reveal>
          </div>
        </div>
      </section>

      <section
        data-motion="manual"
        className="section"
        aria-labelledby="gives-heading"
      >
        <div className="container">
          <div className="sec-col">
            <Reveal delay={0.2} className="sec-title">
              <Heading id="gives-heading" align="center">
                Built for the organizations <Hl>doing the work</Hl>
              </Heading>
            </Reveal>
            <Reveal delay={0.3} className="key-panel">
              {PLATFORM_GIVES.map((item) => (
                <div key={item.title} className="key-item">
                  <div className="key-body">
                    <h3 className="h4">{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      <FaqSection />
      <CtaBand tone="violet" />
    </>
  );
}
