import Image from "next/image";
import Link from "next/link";
import { Hl } from "@/components/site/Decor";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { TypeTile } from "@/components/initiatives/TypeTile";
import { TYPE_COPY } from "@/lib/content";
import { INITIATIVE_TYPE_LABEL, INITIATIVE_TYPES } from "@/lib/domain/catalog";
import makerspace from "@/public/images/photo-makerspace.jpg";
import repairBench from "@/public/images/photo-repair-bench.jpg";
import sharingLibrary from "@/public/images/photo-sharing-library.jpg";
import toolWall from "@/public/images/photo-tool-wall.jpg";
import styles from "./home.module.css";

const TYPE_PHOTO = {
  tool: toolWall,
  repair: repairBench,
  maker: makerspace,
  things: sharingLibrary,
} as const;

const TINT_CLASS = {
  blue: "tint-blue",
  leaf: "tint-leaf",
  violet: "tint-violet",
  amber: "tint-amber",
} as const;

export function TypesSection({
  countByType,
}: {
  countByType: Record<string, number>;
}) {
  return (
    <section
      data-motion="manual"
      className={`${styles.sec} section section-sand`}
      aria-labelledby="types-heading"
    >
      <div className={`container ${styles.sec}`}>
        <div className={styles.content}>
          <Reveal delay={0.2} className={styles.topRow}>
            <Heading id="types-heading">
              Explore our <Hl size="tall">initiatives</Hl>
            </Heading>
            <Link href="/initiatives" className="btn btn-primary">
              All initiatives
            </Link>
          </Reveal>
          <div className={styles.typeGrid}>
            {INITIATIVE_TYPES.map((type, i) => {
              const copy = TYPE_COPY[type];
              return (
                <Reveal key={type} delay={0.4 + 0.15 * i}>
                  <Link
                    href={`/initiatives?type=${type}`}
                    className={`${styles.typeCard} ${TINT_CLASS[copy.tint]}`}
                  >
                    <div className={styles.typeLeft}>
                      <TypeTile type={type} size={50} inset />
                      <div className={styles.typeContent}>
                        <h3>{INITIATIVE_TYPE_LABEL[type]}</h3>
                        <p>{copy.body}</p>
                        <p>{countByType[type]} listed on the platform</p>
                      </div>
                    </div>
                    <div className={styles.typeImage}>
                      <Image
                        src={TYPE_PHOTO[type]}
                        alt=""
                        placeholder="blur"
                        quality={90}
                        sizes="(max-width: 809px) 332px, 282px"
                      />
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
