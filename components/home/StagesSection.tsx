import Image from "next/image";
import { Hl } from "@/components/site/Decor";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { PLATFORM_GIVES } from "@/lib/content";
import communityMeeting from "@/public/images/photo-community-meeting.jpg";
import styles from "./home.module.css";

type Stage = {
  n: string;
  label: string;
  sub: string;
  body: string;
  tint: "blue" | "leaf" | "violet" | "amber";
};

const TILE_CLASS = {
  blue: "tile-blue",
  leaf: "tile-leaf",
  violet: "tile-violet",
  amber: "tile-amber",
} as const;

export function StagesSection({ stages }: { stages: readonly Stage[] }) {
  return (
    <section
      data-motion="manual"
      className={`${styles.sec} ${styles.steps}`}
      aria-labelledby="stages-heading"
    >
      <div className={`container ${styles.sec}`}>
        <div className={`${styles.content} ${styles.stepsContent}`}>
          <div className={styles.stepsTop}>
            <div className={styles.stepsLeft}>
              <div className={styles.stepsLeftInner}>
                <Reveal delay={0.2} className={styles.stepsText}>
                  <Heading id="stages-heading">
                    How it <Hl>works</Hl>
                  </Heading>
                  <p>
                    Four stages, reviewed by SCIS. Organizers ask to move
                    forward at each threshold, staff verify it, and supporters
                    always know where a project stands.
                  </p>
                </Reveal>
                <Reveal delay={0.3} className={styles.stepsPhoto}>
                  <Image
                    src={communityMeeting}
                    alt="Neighbours meeting around a long table"
                    placeholder="blur"
                    quality={90}
                    sizes="(max-width: 809px) 350px, 590px"
                  />
                </Reveal>
              </div>
            </div>
            <div className={styles.stepsRight}>
              {stages.map((stage, i) => (
                <Reveal
                  key={stage.n}
                  delay={0.4 + 0.1 * i}
                  className={`step ${i % 2 ? "tilt-l-sm" : "tilt-r-sm"}`}
                >
                  <span className={`tile tile-sm ${TILE_CLASS[stage.tint]}`}>
                    {stage.n}
                  </span>
                  <div>
                    <h3 className="h4">
                      {stage.label} <i>{stage.sub}</i>
                    </h3>
                    <p>{stage.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
          <Reveal delay={0.8} className={`${styles.strip} tint-violet`}>
            {PLATFORM_GIVES.map((item) => (
              <div key={item.title} className={styles.stripItem}>
                <div className={styles.stripBody}>
                  <h3 className="h4">{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
