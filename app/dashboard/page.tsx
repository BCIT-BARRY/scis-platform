import type { Metadata } from "next";
import Link from "next/link";
import { AppPage } from "@/components/account/AppPage";
import styles from "@/components/account/account.module.css";
import { OrganizerInitiatives } from "@/components/organizer/OrganizerInitiatives";
import { CtaLink } from "@/components/site/CtaLink";
import { Hl } from "@/components/site/Decor";
import { EmptyState, StagePill } from "@/components/ui/display";
import { requireUser } from "@/lib/auth";
import { getThresholds } from "@/lib/data/admin";
import { supportLine } from "@/lib/domain/stages";
import {
  getInitiative,
  getPublicInitiative,
  initiativesOwnedBy,
} from "@/lib/data/initiatives";
import { supporterActivity } from "@/lib/data/participation";
import { firstName, formatCents, formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false },
};

const OFFER_STATUS = {
  pending: { label: "Waiting for organizers", tone: "pill-warn" },
  approved: { label: "Accepted", tone: "pill-forming" },
  declined: { label: "Declined", tone: "pill-neutral" },
} as const;

export default async function DashboardPage() {
  const user = await requireUser(null, "/dashboard");
  const thresholds = await getThresholds();
  const owned =
    user.role === "organizer" ? await initiativesOwnedBy(user.id) : [];
  const { supported, contributions, offers, notifications } =
    await supporterActivity(user.id);
  const saved = (
    await Promise.all(user.savedInitiativeIds.map(getPublicInitiative))
  ).filter((initiative) => initiative !== undefined);
  const nameOf = Object.fromEntries(
    await Promise.all(
      [
        ...new Set([...contributions, ...offers].map((x) => x.initiativeId)),
      ].map(async (id) => [
        id,
        (await getInitiative(id))?.name ?? "Initiative",
      ]),
    ),
  ) as Record<string, string>;
  const kept = contributions.filter((c) => c.refundedCents < c.amountCents);
  const totalCents = contributions.reduce(
    (sum, c) => sum + c.amountCents - c.refundedCents,
    0,
  );
  const monthly = kept.filter((c) => c.frequency === "monthly").length;

  const stats = [
    ["Initiatives backed", String(supported.length), "tile-blue"],
    ["Contributed", formatCents(totalCents), "tile-leaf"],
    ["Monthly contributions", String(monthly), "tile-violet"],
    ["Offers of help", String(offers.length), "tile-amber"],
  ];

  return (
    <AppPage
      eyebrow="Your Dashboard"
      title={
        <>
          Welcome back, <Hl>{firstName(user.name)}</Hl>
        </>
      }
      actions={
        <>
          <Link href="/initiatives" className="btn btn-primary">
            Browse initiatives
          </Link>
          {user.role === "admin" && (
            <Link href="/admin" className="btn btn-ghost">
              Admin Overview
            </Link>
          )}
          {user.role === "organizer" && (
            <Link href="/organizer" className="btn btn-ghost">
              Organizer area
            </Link>
          )}
          <Link href="/profile" className="btn btn-ghost">
            Profile and settings
          </Link>
        </>
      }
    >
      <div className="grid-4">
        {stats.map(([label, value, tile]) => (
          <div key={label} className={`stat ${tile}`}>
            <b className="num">{value}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <div className={`grid-2 ${styles.panels}`}>
        {user.role === "organizer" && (
          <section
            className={`card stack ${styles.panel}`}
            aria-labelledby="owned-heading"
          >
            <h2 id="owned-heading">Initiatives you run</h2>
            {owned.length === 0 ? (
              <p className="muted">Initiatives you propose show up here.</p>
            ) : (
              <OrganizerInitiatives
                initiatives={owned}
                thresholds={thresholds}
              />
            )}
          </section>
        )}

        <section
          className={`card stack ${styles.panel}`}
          aria-labelledby="support-heading"
        >
          <h2 id="support-heading">My support</h2>
          {supported.length === 0 ? (
            <EmptyState
              title="Nothing yet"
              action={
                <Link href="/initiatives" className="btn btn-ghost btn-sm">
                  Find an initiative near you
                </Link>
              }
            >
              Add your name to an initiative and it shows up here.
            </EmptyState>
          ) : (
            <ul className="rows">
              {supported.map((initiative) => (
                <li key={initiative.id}>
                  <div>
                    <Link href={`/initiatives/${initiative.id}`}>
                      <strong>{initiative.name}</strong>
                    </Link>
                    <p className="small muted num">
                      {initiative.city} · {supportLine(initiative, thresholds)}
                    </p>
                  </div>
                  <StagePill stage={initiative.stage} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          className={`card stack ${styles.panel}`}
          aria-labelledby="notes-heading"
        >
          <h2 id="notes-heading">Notifications</h2>
          {notifications.length === 0 ? (
            <p className="muted">You&apos;re all caught up.</p>
          ) : (
            <ul className="rows">
              {notifications.slice(0, 8).map((note) => (
                <li key={note.id}>
                  <div>
                    <CtaLink href={note.href}>{note.text}</CtaLink>
                    <p className="small muted">{formatDate(note.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          className={`card stack ${styles.panel}`}
          aria-labelledby="money-heading"
        >
          <h2 id="money-heading">Contributions and receipts</h2>
          {contributions.length === 0 ? (
            <p className="muted">No contributions yet.</p>
          ) : (
            <ul className="rows">
              {contributions.map((contribution) => (
                <li key={contribution.id}>
                  <div>
                    <strong>{nameOf[contribution.initiativeId]}</strong>
                    <p className="small muted">
                      {formatDate(contribution.createdAt)} ·{" "}
                      {contribution.frequency === "monthly"
                        ? "Monthly"
                        : "One time"}
                      {contribution.refundedCents > 0 &&
                        (contribution.refundedCents >= contribution.amountCents
                          ? " · Refunded"
                          : " · Partly refunded")}
                    </p>
                  </div>
                  <span className="num">
                    {formatCents(contribution.amountCents)}
                  </span>
                  <Link
                    href={`/contribute/confirmation?ref=${contribution.id}`}
                    className="small"
                  >
                    Receipt
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          className={`card stack ${styles.panel}`}
          aria-labelledby="offers-heading"
        >
          <h2 id="offers-heading">Volunteer, donation, and champion offers</h2>
          {offers.length === 0 ? (
            <p className="muted">
              No offers yet. Use &quot;Other ways to help&quot; on any
              initiative page.
            </p>
          ) : (
            <ul className="rows">
              {offers.map((offer) => (
                <li key={offer.id}>
                  <div>
                    <strong>{nameOf[offer.initiativeId]}</strong>
                    <p className="small muted">{offer.note}</p>
                  </div>
                  <span className={`pill ${OFFER_STATUS[offer.status].tone}`}>
                    {OFFER_STATUS[offer.status].label}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          className={`card stack ${styles.panel}`}
          aria-labelledby="saved-heading"
        >
          <h2 id="saved-heading">Saved initiatives</h2>
          {saved.length === 0 ? (
            <p className="muted">
              Tap the heart on an initiative page to keep it here.
            </p>
          ) : (
            <ul className="rows">
              {saved.map((initiative) => (
                <li key={initiative.id}>
                  <div>
                    <Link href={`/initiatives/${initiative.id}`}>
                      <strong>{initiative.name}</strong>
                    </Link>
                    <p className="small muted">{initiative.city}</p>
                  </div>
                  <StagePill stage={initiative.stage} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppPage>
  );
}
