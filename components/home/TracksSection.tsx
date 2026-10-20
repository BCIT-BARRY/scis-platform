import { CtaLink } from "@/components/site/CtaLink";
import { Hl } from "@/components/site/Decor";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { TRACKS } from "@/lib/content";
import styles from "./home.module.css";

export function TracksSection() {
  return (
    <section
      data-motion="manual"
      className={`${styles.sec} section section-sand`}
      aria-labelledby="tracks-heading"
    >
      <div className={`container ${styles.sec}`}>
        <div className={styles.content}>
          <Reveal delay={0.2} className={styles.priceTitle}>
            <Heading id="tracks-heading">
              Three ways <Hl>in</Hl>
            </Heading>
            <p>Whoever you are, there is a place to start.</p>
          </Reveal>
          <div className={styles.priceGrid}>
            {TRACKS.map((track, i) => {
              const dark = i === 1;
              return (
                <Reveal
                  key={track.tag}
                  delay={0.3 + 0.1 * i}
                  className={`${styles.track} ${dark ? styles.trackDark : ""}`}
                >
                  <div className={styles.trackTop}>
                    <div className={styles.trackHead}>
                      <p className={styles.trackName}>{track.tag}</p>
                      <h3 className={styles.trackTitle}>{track.title}</h3>
                      <div className={styles.trackBody}>
                        <p>{track.body}</p>
                      </div>
                    </div>
                    <hr />
                    <ul className={`checks ${styles.trackList}`}>
                      {track.gives.map((give) => (
                        <li key={give}>{give}</li>
                      ))}
                    </ul>
                  </div>
                  <div className={styles.trackBottom}>
                    <CtaLink
                      href={track.href}
                      className={`btn btn-block ${dark ? "btn-pine" : "btn-sand"}`}
                    >
                      {track.cta}
                    </CtaLink>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
