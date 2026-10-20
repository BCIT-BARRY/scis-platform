import Image from "next/image";
import Link from "next/link";
import { StageTrack } from "@/components/initiatives/StageTrack";
import { Ticker } from "@/components/home/Ticker";
import { CtaBand } from "@/components/site/CtaBand";
import { CtaLink } from "@/components/site/CtaLink";
import { Hl } from "@/components/site/Decor";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { PageHeader } from "@/components/ui/display";
import { MISSION, NUMBERS, TEAM, TRACKS, VALUES } from "@/lib/content";
import { getThresholds } from "@/lib/data/admin";
import team from "@/public/images/photo-volunteer-team-presenting.jpg";
import workshop from "@/public/images/photo-members-workshop-table.jpg";
import styles from "./about.module.css";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About",
  description:
    "The Sharing and Circular Innovations Society helps communities develop, fund, and launch shared infrastructure like tool libraries and repair cafés.",
  path: "/about",
});

const TINT = ["tile-blue", "tile-leaf", "tile-violet", "tile-amber"];
const CARD_TINT = ["tint-pine", "tint-leaf", "tint-violet", "tint-amber"];
const STAT_DELAY = [0.2, 0.35, 0.5, 0.65];

export default async function AboutPage() {
  const thresholds = await getThresholds();
  return (
    <>
      <PageHeader
        eyebrow="About us"
        title={
          <>
            We help communities share more and <Hl>waste less</Hl>
          </>
        }
        lede={MISSION}
        media={
          <Image
            src={workshop}
            alt="SCIS members gathered around a workshop table"
            placeholder="blur"
            priority
            sizes="(max-width: 1439px) 100vw, 1380px"
          />
        }
        decor={
          <Reveal appear="fade" delay={0.4} className={styles.ribbon}>
            <Ticker />
          </Reveal>
        }
      />

      <section
        data-motion="manual"
        className="section"
        aria-labelledby="numbers-heading"
      >
        <div className="container">
          <h2 id="numbers-heading" className="visually-hidden">
            The case for sharing and repair, in numbers
          </h2>
          <div className={styles.counter}>
            {NUMBERS.map((item, i) => (
              <Reveal
                key={item.value}
                delay={STAT_DELAY[i]}
                className={`stat ${TINT[i]}`}
              >
                <b>{item.value}</b>
                <span>{item.label}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section
        data-motion="manual"
        className="section section-blue"
        aria-labelledby="ways-heading"
      >
        <div className="container">
          <div className={`sec-col ${styles.teachCol}`}>
            <Reveal delay={0.2} className="sec-title">
              <Heading id="ways-heading" align="center">
                Three ways in, <Hl size="hero">whoever you are</Hl>
              </Heading>
              <p>
                Residents, starters, and organizations already doing the work.
              </p>
            </Reveal>
            <div className={styles.teach}>
              {TRACKS.map((track, i) => (
                <Reveal
                  key={track.tag}
                  delay={0.55 + 0.15 * i}
                  className={styles.teachCard}
                >
                  <span className={`tile tile-sm ${TINT[i]}`}>0{i + 1}</span>
                  <div className={styles.teachBody}>
                    <p>{track.tag}</p>
                    <h3>{track.title}</h3>
                    <p>{track.body}</p>
                    <CtaLink href={track.href} className="link-arrow">
                      {track.cta}
                    </CtaLink>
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
        aria-labelledby="story-heading"
      >
        <div className="container">
          <div className={styles.story}>
            <Reveal delay={0.2} className={styles.storyPhoto}>
              <Image
                src={team}
                alt="SCIS volunteer team presenting to members"
                placeholder="blur"
                sizes="(max-width: 809px) 100vw, 569px"
              />
            </Reveal>
            <Reveal delay={0.4} className={styles.storyText}>
              <div className={styles.storyHead}>
                <p className="eyebrow">Our story</p>
                <Heading id="story-heading">
                  Circular innovation should not be a{" "}
                  <Hl size="hero">luxury</Hl>
                </Heading>
              </div>
              <div className={styles.storyCopy}>
                <p>
                  SCIS was created to make shared infrastructure more accessible
                  across communities in Canada. As interest in lending libraries
                  and sharing based systems grew, it became a dedicated non
                  profit that helps communities build, fund, and manage these
                  spaces, especially where access and opportunity are limited.
                </p>
                <p>
                  Our vision: every community, regardless of size, has shared
                  infrastructure that helps people reduce waste, share
                  resources, and build a more connected society.
                </p>
                <p>
                  Sharing &amp; Circular is operated by the Sharing and Circular
                  Innovations Society, a non profit incorporated in British
                  Columbia and serving communities across Canada. A founding
                  board is forming now, drawn from organizations across the
                  platform.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section data-motion="manual" aria-labelledby="team-heading">
        <div className="container">
          <div className="sec-col">
            <Reveal delay={0.2} className="sec-title">
              <Heading id="team-heading" align="center">
                Who is <Hl size="hero">behind this</Hl>
              </Heading>
            </Reveal>
            <div className={styles.team}>
              {TEAM.map((person, i) => (
                <Reveal
                  key={person.name}
                  delay={0.4 + 0.15 * i}
                  className={`${styles.person} ${CARD_TINT[i]}`}
                >
                  <div className={styles.personHead}>
                    <h3>{person.name}</h3>
                    <p>SCIS team</p>
                  </div>
                  <span className="photo photo-sm">
                    <Image
                      src={person.photo}
                      alt={`Portrait of ${person.name}`}
                      width={600}
                      height={600}
                      sizes="(max-width: 809px) 350px, 303px"
                    />
                  </span>
                </Reveal>
              ))}
              <Reveal
                delay={0.4 + 0.15 * TEAM.length}
                className={`${styles.person} ${CARD_TINT[3]}`}
              >
                <div className={styles.personHead}>
                  <h3>Join the work</h3>
                </div>
                <div className={styles.personBody}>
                  <p>
                    Volunteer, collaborate, or partner with SCIS. Community
                    groups, housing cooperatives, municipalities, and funders
                    all have a place here.
                  </p>
                  <Link href="/contact" className="btn btn-primary">
                    Contact the team
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section
        data-motion="manual"
        className="section"
        aria-labelledby="values-heading"
      >
        <div className="container">
          <div className="sec-col">
            <Reveal delay={0.2} className="sec-title start">
              <Heading id="values-heading">
                Our <Hl size="hero">values</Hl>
              </Heading>
            </Reveal>
            <div className={styles.principles}>
              {VALUES.map((value, i) => (
                <Reveal
                  key={value.title}
                  delay={0.3 + 0.1 * i}
                  className="principle"
                >
                  <span className={`tile ${TINT[i]}`}>0{i + 1}</span>
                  <div>
                    <h3>{value.title}</h3>
                    <p>{value.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        data-motion="manual"
        className="section section-sand"
        aria-labelledby="grow-heading"
      >
        <div className="container">
          <div className="sec-col">
            <Reveal delay={0.2} className="title-row">
              <div className="sec-title start">
                <Heading id="grow-heading">
                  How an initiative <Hl size="hero">grows</Hl>
                </Heading>
              </div>
              <p>
                Every project moves through the same four stages, reviewed by
                SCIS.
              </p>
            </Reveal>
            <Reveal delay={0.3} className="card">
              <StageTrack current="active" thresholds={thresholds} />
            </Reveal>
          </div>
        </div>
      </section>

      <CtaBand tone="amber" />
    </>
  );
}
