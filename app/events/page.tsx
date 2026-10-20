import Link from "next/link";
import { CtaBand } from "@/components/site/CtaBand";
import { Hl } from "@/components/site/Decor";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { EmptyState, PageHeader } from "@/components/ui/display";
import { CONTACT } from "@/lib/content";
import { recentUpdates } from "@/lib/data/initiatives";
import { formatDate } from "@/lib/format";
import styles from "./events.module.css";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Events",
  description:
    "SCIS gatherings, Affinity Circles, and the latest updates posted by initiatives on the platform.",
  path: "/events",
});

export default async function EventsPage() {
  const updates = await recentUpdates(6);

  return (
    <>
      <PageHeader
        eyebrow="Events and updates"
        title={
          <>
            Where the network <Hl>meets</Hl>
          </>
        }
        lede="Gatherings organized by SCIS, peer groups for organizers, and the latest news from initiatives on the platform."
      />

      <section
        data-motion="manual"
        className="section"
        aria-labelledby="gather-heading"
      >
        <div className="container">
          <h2 id="gather-heading" className="visually-hidden">
            Gatherings
          </h2>
          <div className={styles.gather}>
            <Reveal delay={0.2} className="paper-card tint-leaf">
              <p className="eyebrow eyebrow-white">SCIS Summit</p>
              <h3>The SCIS Summit</h3>
              <p>
                SCIS hosts a summit for the shared infrastructure community. The
                recap is published on the SCIS website.
              </p>
              <a
                href={`${CONTACT.website}/scis-summit-recap`}
                className="link-arrow"
                rel="noreferrer"
              >
                Summit recap
              </a>
            </Reveal>
            <Reveal delay={0.3} className="paper-card tint-violet">
              <p className="eyebrow eyebrow-white">Affinity Circles</p>
              <h3>Peers working on the same challenges</h3>
              <p>
                Organizations with the same theme meet to discuss shared
                challenges. Ask SCIS to join one.
              </p>
              <Link href="/contact" className="link-arrow">
                Ask about a circle
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section
        data-motion="manual"
        className="section section-sand"
        aria-labelledby="updates-heading"
      >
        <div className="container">
          <div className="sec-col">
            <Reveal delay={0.2} className="title-row">
              <div className="sec-title start">
                <Heading id="updates-heading">
                  Latest from <Hl>initiatives</Hl>
                </Heading>
              </div>
              <p>
                Organizers post updates to their pages. Supporters hear about
                them from their dashboard.
              </p>
            </Reveal>
            {updates.length === 0 ? (
              <EmptyState title="No updates yet.">
                Add your name to an initiative to hear when its organizers post
                one.
              </EmptyState>
            ) : (
              <ol className={styles.updates}>
                {updates.map((update, i) => (
                  <Reveal
                    key={update.id}
                    as="li"
                    delay={0.3 + 0.1 * Math.min(i, 5)}
                    className="paper-card bordered"
                  >
                    <time dateTime={update.createdAt.toISOString()}>
                      {formatDate(update.createdAt)}
                    </time>
                    <h3>
                      <Link href={`/initiatives/${update.initiativeId}`}>
                        {update.initiativeName}
                      </Link>
                    </h3>
                    <p>{update.body}</p>
                  </Reveal>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Stay close"
        title={
          <>
            Follow what is <Hl>growing</Hl>
          </>
        }
        lede="Add your name to an initiative near you and its updates land on your dashboard."
        tone="violet"
      />
    </>
  );
}
