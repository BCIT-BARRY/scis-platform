import Image from "next/image";
import Link from "next/link";
import { signOutAction } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth";
import { PAGES } from "@/lib/content";
import { MobileMenu } from "./MobileMenu";
import { NavLink } from "./NavLink";
import { PagesMenu } from "./PagesMenu";
import styles from "./SiteHeader.module.css";

const RESOURCES_MENU = [
  { href: "/resources", label: "Resources" },
  { href: "/how-it-works", label: "How It Works" },
];

type NavItem = {
  href: string;
  label: string;
  exact?: boolean;
  children?: { href: string; label: string }[];
};

const NAV: NavItem[] = [
  { href: "/", label: "Home", exact: true },
  { href: "/initiatives", label: "Initiatives" },
  { href: "/start", label: "Start" },
  { href: "/resources", label: "Resources", children: RESOURCES_MENU },
  { href: "/events", label: "Events" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

// Pages already reachable from the header (including inside the Resources menu) stay out of Explore.
const SHOWN_HREFS = new Set(
  NAV.flatMap((item) => item.children ?? [item]).map((item) => item.href),
);
const EXTRA_PAGES = PAGES.filter((page) => !SHOWN_HREFS.has(page.href));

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
    <Link href="/login" className={styles.textLink}>
      Log in
    </Link>
  );

  const cta = user ? (
    <NavLink href="/dashboard" className="btn btn-nav">
      Dashboard
    </NavLink>
  ) : (
    <Link href="/signup" className="btn btn-nav">
      Get started
    </Link>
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
          <span>Sharing &amp; Circular Innovations Society</span>
        </Link>
        <MobileMenu login={login} cta={cta}>
          <nav aria-label="Main" className={styles.nav}>
            <ul className={styles.links}>
              {NAV.map((item) => (
                <li key={item.href}>
                  {item.children ? (
                    <PagesMenu label={item.label} links={item.children} />
                  ) : (
                    <NavLink
                      href={item.href}
                      exact={item.exact}
                      className={styles.link}
                    >
                      {item.label}
                    </NavLink>
                  )}
                </li>
              ))}
              <li>
                <PagesMenu label="Explore" links={EXTRA_PAGES} />
              </li>
            </ul>
          </nav>
        </MobileMenu>
      </div>
    </header>
  );
}
