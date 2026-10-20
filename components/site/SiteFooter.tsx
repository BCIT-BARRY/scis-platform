import Image from "next/image";
import Link from "next/link";
import { CloudEdge } from "./Decor";
import styles from "./SiteFooter.module.css";

const PAGES = [
  { href: "/", label: "Home" },
  { href: "/initiatives", label: "Initiatives" },
  { href: "/start", label: "Start an initiative" },
  { href: "/incubator", label: "Incubator" },
  { href: "/membership", label: "Membership" },
  { href: "/resources", label: "Resources" },
  { href: "/events", label: "Events" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const POLICIES = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/accessibility", label: "Accessibility" },
  { href: "/donation-policy", label: "Donations" },
  { href: "/refunds", label: "Refunds" },
];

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
              1308 Merritt Street, Victoria, BC V8X 2P6
              <br />
              <a href="tel:+17788287033">(778) 828 7033</a>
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
          <a href="https://scis-platforms.vercel.app" className={styles.credit}>
            scis-platforms.vercel.app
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
