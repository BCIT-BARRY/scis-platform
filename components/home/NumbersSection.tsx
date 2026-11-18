import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/site/Reveal";
import { NUMBERS, TRUST_LINE } from "@/lib/content";
import members from "@/public/images/photo-members-workshop-table.jpg";
import styles from "./home.module.css";

export function NumbersSection() {
  return (
    <section
      data-motion="manual"
      className={`${styles.sec} section`}
      aria-labelledby="numbers-heading"
    >
      <div className={`container narrow ${styles.sec}`}>
        <div className={styles.content}>
          <div className={styles.counterTop}>
            <Reveal delay={0.2} className={styles.statementWrap}>
              <h3 id="numbers-heading" className={styles.statement}>
                SCIS Empowers Communities to{" "}
                <span>Share Rather Than Consume</span>
              </h3>
            </Reveal>
            <Reveal delay={0.3}>
              <Link href="/about" className="btn btn-outline">
                Our Story
              </Link>
            </Reveal>
          </div>
          <div className={styles.counterGrid}>
            <Reveal delay={0.4} className={styles.counterLeft}>
              <div className={styles.counterCard}>
                {NUMBERS.map((item, i) => (
                  <div
                    key={item.value}
                    className={`${styles.numberRow} ${i % 2 ? styles.flip : ""}`}
                  >
                    <b>{item.value}</b>
                    <span>{item.label}</span>
                  </div>
                ))}
                <p className={styles.numbersNote}>{TRUST_LINE}</p>
              </div>
            </Reveal>
            <Reveal delay={0.5} className={styles.counterRight}>
              <div className={styles.counterRightWrap}>
                <div className={styles.counterPhoto}>
                  <Image
                    src={members}
                    alt="SCIS members planning together at a shared workshop table"
                    placeholder="blur"
                    quality={90}
                    sizes="(max-width: 809px) 350px, 528px"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
