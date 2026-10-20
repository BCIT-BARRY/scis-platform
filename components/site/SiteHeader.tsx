import Image from "next/image";
import Link from "next/link";
import { signOutAction } from "@/app/actions/auth";
import { getCurrentUser, homeFor } from "@/lib/auth";
import { CtaLink } from "./CtaLink";
import { MobileMenu } from "./MobileMenu";
import { NavLink } from "./NavLink";
import styles from "./SiteHeader.module.css";

const NAV = [
  { href: "/", label: "Home", exact: true },
  { href: "/initiatives", label: "Initiatives" },
  { href: "/start", label: "Start" },
  { href: "/resources", label: "Resources" },
  { href: "/events", label: "Events" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const PORTAL_LABEL = {
  supporter: "Dashboard",
  organizer: "Organizer portal",
  admin: "Admin",
} as const;

export async function SiteHeader() {
  const user = await getCurrentUser();

  const login = user ? (
    <form action={signOutAction}>
      <button type="submit" className={styles.textLink}>
        Log out
        <span className="visually-hidden"> {user.name}</span>
      </button>
    </form>
  ) : (
    <CtaLink href="/login" className={styles.textLink} tag={false}>
      Log in
    </CtaLink>
  );

  const cta = user ? (
    <NavLink href={homeFor(user.role)} className="btn btn-nav">
      {PORTAL_LABEL[user.role]}
    </NavLink>
  ) : (
    <CtaLink href="/signup" className="btn btn-nav" tag={false}>
      Get started
    </CtaLink>
  );

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.brand}>
          <Image
            src="/images/site-logo-full.png"
            alt=""
            width={32}
            height={32}
            priority
          />
          <span>Sharing &amp; Circular</span>
        </Link>
        <MobileMenu login={login} cta={cta}>
          <nav aria-label="Main" className={styles.nav}>
            <ul className={styles.links}>
              {NAV.map((item) => (
                <li key={item.href}>
                  <NavLink
                    href={item.href}
                    exact={item.exact}
                    className={styles.link}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </MobileMenu>
      </div>
    </header>
  );
}
