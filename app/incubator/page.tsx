import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/site/ContactForm";
import { Hl } from "@/components/site/Decor";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { PageHeader } from "@/components/ui/display";
import { getCurrentUser } from "@/lib/auth";
import planningSession from "@/public/images/photo-planning-session.jpg";
import styles from "./incubator.module.css";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Incubator",
  description:
    "The SCIS incubator: structured coaching and cohort support for new shared infrastructure initiatives.",
  path: "/incubator",
});

const WHAT = [
  {
    title: "Structured coaching",
    body: "Guidance for organizers moving an initiative through Community Formation.",
  },
  {
    title: "Cohort support",
    body: "Start alongside other communities working on the same stage.",
  },
  {
    title: "Affinity Circles",
    body: "Groups with the same theme meet to discuss shared challenges.",
  },
  {
    title: "Pooled services",
    body: "Group insurance, group purchasing, a shared back office, and advocacy.",
  },
];

const TILE = ["tile-blue", "tile-leaf", "tile-violet", "tile-amber"];

export default async function IncubatorPage() {
  const user = await getCurrentUser();
  return (
    <>
      <PageHeader
        soon
        title={
          <>
            The SCIS <Hl>incubator</Hl>
          </>
        }
        lede="Structured coaching and cohort support for communities starting a tool library, repair café, makerspace, or library of things."
        actions={
          <Link href="/start" className="btn btn-outline">
            Start an initiative today
          </Link>
        }
        cloud="sand"
        media={
          <Image
            src={planningSession}
            alt="A coaching session planning a new initiative"
            placeholder="blur"
            priority
            sizes="(max-width: 1439px) 100vw, 1380px"
          />
        }
      />

      <section
        data-motion="manual"
        className="section section-sand"
        aria-labelledby="what-heading"
      >
        <div className="container">
          <div className="sec-col">
            <Reveal delay={0.2} className="sec-title">
              <Heading id="what-heading" align="center">
                What it will <Hl>include</Hl>
              </Heading>
            </Reveal>
            <div className={styles.cards}>
              {WHAT.map((item, i) => (
                <Reveal
                  key={item.title}
                  delay={0.3 + 0.1 * i}
                  className="paper-card sub"
                >
                  <span className={`tile tile-sm ${TILE[i]}`}>0{i + 1}</span>
                  <div className={styles.cardText}>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        data-motion="manual"
        className="section"
        aria-labelledby="interest-heading"
      >
        <div className="container">
          <Reveal delay={0.2} className={`form-card ${styles.form}`}>
            <h2 id="interest-heading">Register your interest</h2>
            <p>
              Tell us about your community and what you are hoping to start.
            </p>
            <ContactForm
              defaults={{ name: user?.name, email: user?.email }}
              topic="Incubator interest"
              messageLabel="Your community and your idea"
              submitLabel="Register interest"
            />
          </Reveal>
        </div>
      </section>
    </>
  );
}
