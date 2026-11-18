import Image from "next/image";
import Link from "next/link";
import { Hl } from "@/components/site/Decor";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { TEAM } from "@/lib/content";
import styles from "./home.module.css";

const TINT = ["tint-pine", "tint-leaf", "tint-violet"] as const;

export function TeamSection() {
  return (
    <section
      data-motion="manual"
      className={`${styles.sec} ${styles.clip} section section-blue`}
      aria-labelledby="team-heading"
    >
      <div className={`container ${styles.sec}`}>
        <div className={styles.content}>
          <Reveal delay={0.2} className={styles.centerHeading}>
            <Heading id="team-heading" align="center">
              Meet Our <Hl>Community</Hl>
            </Heading>
          </Reveal>
          <div className={styles.teamGrid}>
            {TEAM.map((person, i) => (
              <Reveal
                key={person.name}
                delay={0.4 + 0.15 * i}
                className={`${styles.person} ${TINT[i] ?? "tint-violet"} ${
                  i === 0 ? styles.personPine : ""
                }`}
              >
                <div className={styles.personTop}>
                  <div className={styles.personName}>
                    <h3 className="h5">{person.name}</h3>
                    <p>SCIS Team</p>
                  </div>
                  <div className={styles.personPhoto}>
                    <Image
                      src={person.photo}
                      alt={`Portrait of ${person.name}`}
                      width={600}
                      height={600}
                      quality={90}
                      sizes="(max-width: 809px) 330px, 302px"
                    />
                  </div>
                </div>
              </Reveal>
            ))}
            <Reveal
              delay={0.4 + 0.15 * TEAM.length}
              className={`${styles.person} ${styles.personCta} tint-amber`}
            >
              <div className={styles.personTop}>
                <div className={styles.personName}>
                  <h3 className="h5">Volunteer, Collaborate, or Partner</h3>
                  <p>
                    Support SCIS with your time, skills, or an organization that
                    wants shared infrastructure in its neighbourhood.
                  </p>
                </div>
              </div>
              <div className={styles.personBottom}>
                <Link href="/contact" className="btn btn-primary">
                  Get in Touch
                </Link>
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.5} className={styles.teamLine}>
            <span>Want to Know More About the Society?</span>
            <Link href="/about" className="link-arrow">
              About SCIS
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
