import type { Metadata } from "next";
import Link from "next/link";
import { AppPage } from "@/components/account/AppPage";
import styles from "@/components/account/account.module.css";
import { Hl } from "@/components/site/Decor";
import { EmptyState, StagePill } from "@/components/ui/display";
import { requireUser } from "@/lib/auth";
import { initiativesOwnedBy } from "@/lib/data/initiatives";
import { STATUS_LABEL } from "@/components/organizer/status";

export const metadata: Metadata = {
  title: "Organizer area",
  robots: { index: false },
};

export default async function OrganizerPage() {
  const user = await requireUser(["organizer"], "/organizer");
  const initiatives = await initiativesOwnedBy(user.id);

  return (
    <AppPage
      eyebrow="Organizer area"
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
          <ul className="rows">
            {initiatives.map((initiative) => (
              <li key={initiative.id}>
                <div>
                  <Link href={`/organizer/initiatives/${initiative.id}/manage`}>
                    <strong>{initiative.name}</strong>
                  </Link>
                  <p className="small muted">{initiative.city}</p>
                </div>
                {initiative.status === "published" ? (
                  <StagePill stage={initiative.stage} />
                ) : (
                  <span className="pill pill-neutral">
                    {STATUS_LABEL[initiative.status]}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </AppPage>
  );
}
