import Link from "next/link";
import { ContactForm } from "@/components/site/ContactForm";
import { CloudEdge, Hl, Icon } from "@/components/site/Decor";
import { FaqSection } from "@/components/site/FaqSection";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { AddressLink } from "@/components/site/AddressLink";
import { getCurrentUser } from "@/lib/auth";
import { CONTACT } from "@/lib/content";
import styles from "./contact.module.css";
import { pageMetadata, siteHost, siteUrl } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Questions about the platform, partnership, or anything else? Send the SCIS team a note.",
  path: "/contact",
});

const AFTER = [
  {
    title: "We read it",
    sub: "every message",
    body: "A person on the SCIS team reads what you wrote, not a form router.",
  },
  {
    title: "We reply",
    sub: "by email",
    body: "You hear back at the address you gave us.",
  },
  {
    title: "Hosts and funders",
    sub: "next step",
    body: "If you want to host or fund shared infrastructure, we set up a conversation.",
  },
  {
    title: "Proposals",
    sub: "on the platform",
    body: "Ideas for a new initiative go through the proposal form, so SCIS can review them.",
  },
];

const TILE = ["tile-blue", "tile-leaf", "tile-violet", "tile-amber"];

export default async function ContactPage() {
  const user = await getCurrentUser();
  return (
    <>
      <section
        data-motion="manual"
        className={styles.hero}
        aria-labelledby="contact-heading"
      >
        <div className="container">
          <div className={styles.grid}>
            <div className={styles.left}>
              <div className={styles.top}>
                <Reveal appear delay={0.2} className={styles.title}>
                  <p className="eyebrow">General Inquiries</p>
                  <Heading
                    as="h1"
                    id="contact-heading"
                    className="heading-page heading-tilted"
                  >
                    Let&apos;s talk about <Hl size="hero">sharing</Hl>
                  </Heading>
                </Reveal>
                <Reveal appear delay={0.2} className={styles.lede}>
                  <p>
                    Have a question or want to learn more? We would love to hear
                    from you. Community groups, housing cooperatives,
                    municipalities, and funders are all welcome.
                  </p>
                </Reveal>
              </div>
              <Reveal appear delay={0.4} className={styles.rows}>
                <div className={styles.row}>
                  <span className={`${styles.icon} tile tile-blue`}>
                    <Icon name="globe" size={26} />
                  </span>
                  <div className={styles.text}>
                    <span>Website</span>
                    <a href={siteUrl()}>{siteHost()}</a>
                  </div>
                </div>
                <div className={styles.row}>
                  <span className={`${styles.icon} tile tile-leaf`}>
                    <Icon name="phone" size={26} />
                  </span>
                  <div className={styles.text}>
                    <span>Phone</span>
                    <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
                  </div>
                </div>
                <div className={styles.row}>
                  <span className={`${styles.icon} tile tile-violet`}>
                    <Icon name="pin" size={26} />
                  </span>
                  <div className={styles.text}>
                    <span>Where</span>
                    <address>
                      <AddressLink />
                    </address>
                  </div>
                </div>
              </Reveal>
            </div>
            <Reveal appear delay={0.3} className={`form-card ${styles.right}`}>
              <h2>Send a message</h2>
              <ContactForm
                defaults={{ name: user?.name, email: user?.email }}
              />
              <p>
                Want to propose an initiative instead?{" "}
                <Link href="/start">Start here</Link>.
              </p>
            </Reveal>
          </div>
        </div>
        <CloudEdge tone="sand" overlay />
      </section>

      <section
        data-motion="manual"
        className="section section-sand"
        aria-labelledby="after-heading"
      >
        <div className="container">
          <div className="sec-col">
            <Reveal delay={0.2} className="sec-title">
              <p className="eyebrow">What Happens Next</p>
              <Heading id="after-heading" align="center">
                After you <Hl size="hero">send it</Hl>
              </Heading>
            </Reveal>
            <div className="grid-2">
              {AFTER.map((step, i) => (
                <Reveal
                  key={step.title}
                  delay={0.3 + 0.1 * i}
                  className="step compact"
                >
                  <span className={`tile tile-sm ${TILE[i]}`}>0{i + 1}</span>
                  <div>
                    <h3 className="h4">
                      {step.title} <i>{step.sub}</i>
                    </h3>
                    <p>{step.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <FaqSection />
    </>
  );
}
