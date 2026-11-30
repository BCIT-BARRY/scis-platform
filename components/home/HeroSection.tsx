import Image from "next/image";
import Link from "next/link";
import { CloudEdge, Hl } from "@/components/site/Decor";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { HERO_EYEBROW, HERO_EYEBROW_MORE } from "@/lib/content";
import communityWorkshop from "@/public/images/photo-community-workshop.jpg";
import neighbours from "@/public/images/photo-neighbours.jpg";
import woodshop from "@/public/images/photo-woodshop-tour.jpg";
import { Ticker } from "./Ticker";
import styles from "./home.module.css";

export function HeroSection() {
  return (
    <section
      data-motion="manual"
      className={`${styles.sec} ${styles.hero}`}
      aria-labelledby="hero-heading"
    >
      <div className={`container ${styles.heroContainer} ${styles.sec}`}>
        <div className={styles.heroContent}>
          <div className={styles.heroHeading}>
            <Reveal appear delay={0.2} className={styles.heroTitle}>
              <p className="eyebrow">
                <span>
                  {HERO_EYEBROW}
                  <span className={styles.eyebrowMore}>
                    {HERO_EYEBROW_MORE}
                  </span>
                </span>
              </p>
              <Heading
                as="h1"
                id="hero-heading"
                align="center"
                className="heading-hero"
              >
                Building a Circular Future <Hl size="hero">Together</Hl>
              </Heading>
            </Reveal>
            <Reveal appear delay={0.35} className={styles.heroButtons}>
              <Link href="/initiatives" className="btn btn-primary">
                Browse Initiatives
              </Link>
              <Link href="/start" className="btn btn-outline">
                Start an Initiative
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
      <div className={styles.heroStage}>
        <Reveal appear delay={0.5} className={styles.heroRow}>
          <div className={styles.heroLeft}>
            <div className={`${styles.heroPhoto} ${styles.heroSmall}`}>
              <Image
                src={communityWorkshop}
                alt=""
                placeholder="blur"
                quality={90}
                sizes="(max-width: 809px) 150px, 180px"
              />
            </div>
            <span className={`${styles.sticker} ${styles.smile}`} />
          </div>
          <div className={styles.heroCenter}>
            <div className={`${styles.heroPhoto} ${styles.heroMain}`}>
              <Image
                src={woodshop}
                alt="A woodshop tour at a shared community workshop"
                placeholder="blur"
                priority
                quality={90}
                sizes="(max-width: 809px) 240px, 370px"
              />
            </div>
          </div>
          <div className={styles.heroRight}>
            <div className={styles.heroRightPhoto}>
              <span className={`${styles.sticker} ${styles.blob}`} />
              <div className={styles.heroPhoto}>
                <Image
                  src={neighbours}
                  alt=""
                  placeholder="blur"
                  sizes="180px"
                />
              </div>
            </div>
          </div>
        </Reveal>
        <Reveal appear="fade" delay={0.65} className={styles.tickerWrap}>
          <Ticker />
        </Reveal>
      </div>
      <CloudEdge tone="sand" />
    </section>
  );
}
