import type { ReactNode } from "react";
import { AppPage } from "@/components/account/AppPage";
import { NavLink } from "@/components/site/NavLink";
import styles from "./admin.module.css";

const LINKS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/initiatives", label: "Initiatives" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/resources", label: "Resources" },
  { href: "/admin/contributions", label: "Contributions" },
  { href: "/admin/requests", label: "Requests" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminPage({
  title,
  lede,
  children,
}: {
  title: ReactNode;
  lede?: string;
  children: ReactNode;
}) {
  return (
    <AppPage eyebrow="Admin" title={title} lede={lede}>
      <nav aria-label="Admin">
        <ul className={styles.nav}>
          {LINKS.map(({ href, label, exact }) => (
            <li key={href}>
              <NavLink href={href} exact={exact}>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      {children}
    </AppPage>
  );
}
