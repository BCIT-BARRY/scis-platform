import Image from "next/image";
import Link from "next/link";
import { CONTACT, PAGES, POLICIES } from "@/lib/content";
import { siteHost, siteUrl } from "@/lib/site";
import { AddressLink } from "./AddressLink";
import { CloudEdge } from "./Decor";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.top}>
          <div className={styles.org}>
            <Link href="/" className={styles.brand}>
              <Image
                src="/images/site-logo-full.png"
                alt=""
                width={32}
                height={32}
              />
              <span>Sharing &amp; Circular</span>
            </Link>
            <p className={styles.strong}>community infrastructure network</p>
            <address>
              <AddressLink />
              <br />
              <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
            </address>
            <p>
              A project of the Sharing and Circular Innovations Society, a BC
              non profit serving communities across Canada.
            </p>
          </div>
          <div className={styles.spacer} aria-hidden="true" />
          <div className={styles.cols}>
            <nav aria-label="Pages" className={`${styles.col} ${styles.pages}`}>
              <h3>Pages</h3>
              <ul className={styles.twoCol}>
                {PAGES.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className={`${styles.col} ${styles.involve}`}>
              <h3>Get involved with a space near you</h3>
              <p>
                Browse the map, add your name, or propose a tool library, repair
                café, makerspace, or library of things.
              </p>
              <div className="row">
                <Link href="/initiatives" className="btn btn-primary btn-sm">
                  Browse initiatives
                </Link>
                <Link href="/start" className={styles.ghost}>
                  Start one
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.bar}>
          <p>
            Sharing &amp; Circular Innovations Society ©{" "}
            {new Date().getFullYear()}
          </p>
          <a href={siteUrl()} className={styles.credit}>
            {siteHost()}
          </a>
          <ul className={styles.policies}>
            {POLICIES.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <CloudEdge tone="pine" />
    </footer>
  );
}
