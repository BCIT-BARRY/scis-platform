import type { Metadata } from "next";
import Link from "next/link";
import { AppPage } from "@/components/account/AppPage";
import styles from "@/components/account/account.module.css";
import { Hl } from "@/components/site/Decor";
import { OrganizerInitiatives } from "@/components/organizer/OrganizerInitiatives";
import { EmptyState } from "@/components/ui/display";
import { requireUser } from "@/lib/auth";
import { getThresholds } from "@/lib/data/admin";
import { initiativesOwnedBy } from "@/lib/data/initiatives";

export const metadata: Metadata = {
  title: "Organizer area",
  robots: { index: false },
};

export default async function OrganizerPage() {
  const user = await requireUser(["organizer"], "/organizer");
  const [initiatives, thresholds] = await Promise.all([
    initiativesOwnedBy(user.id),
    getThresholds(),
  ]);

  return (
    <AppPage
      eyebrow="Organizer Area"
      title={
        <>
          Your <Hl>initiatives</Hl>
        </>
      }
      actions={
        <Link href="/organizer/initiatives/new" className="btn btn-primary">
          Propose an initiative
        </Link>
      }
    >
      <section
        className={`card stack ${styles.panel}`}
        aria-labelledby="owned-heading"
      >
        <h2 id="owned-heading">Initiatives you run</h2>
        {initiatives.length === 0 ? (
          <EmptyState
            title="Nothing yet"
            action={
              <Link
                href="/organizer/initiatives/new"
                className="btn btn-ghost btn-sm"
              >
                Propose an initiative
              </Link>
            }
          >
            Propose an initiative and it shows up here.
          </EmptyState>
        ) : (
          <OrganizerInitiatives
            initiatives={initiatives}
            thresholds={thresholds}
          />
        )}
      </section>
    </AppPage>
  );
}
