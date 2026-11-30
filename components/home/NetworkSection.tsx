import Image from "next/image";
import { CtaLink } from "@/components/site/CtaLink";
import { Hl } from "@/components/site/Decor";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { POOLED_SERVICES } from "@/lib/content";
import livingWall from "@/public/images/photo-living-wall.jpg";
import styles from "./home.module.css";

export function NetworkSection() {
  return (
    <section
      data-motion="manual"
      className={`${styles.sec} ${styles.clip} section section-leaf`}
      aria-labelledby="network-heading"
    >
      <div className={`container ${styles.sec}`}>
        <div className={styles.networkGrid}>
          <Reveal delay={0.2} className={styles.networkLeft}>
            <div className={styles.networkPhoto}>
              <Image
                src={livingWall}
                alt="Neighbours tending a shared living wall garden"
                placeholder="blur"
                quality={90}
                sizes="(max-width: 809px) 350px, 546px"
              />
            </div>
          </Reveal>
          <div className={styles.networkRight}>
            <Reveal delay={0.2} className={styles.networkHeading}>
              <div className={styles.networkTitle}>
                <p className="eyebrow">For Organizations</p>
                <Heading id="network-heading">
                  Stronger as a <Hl>Network</Hl>
                </Heading>
              </div>
              <p>
                Tool libraries, makerspaces, and repair cafés share one advocacy
                voice and pooled services, so no space has to solve everything
                alone.
              </p>
            </Reveal>
            <Reveal delay={0.4} className={styles.networkActions}>
              <ul className={styles.badges}>
                {POOLED_SERVICES.map((service) => (
                  <li key={service} className="badge">
                    {service}
                  </li>
                ))}
              </ul>
              <CtaLink
                href="/signup?role=organizer"
                className="btn btn-primary"
              >
                List Your Organization
              </CtaLink>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
