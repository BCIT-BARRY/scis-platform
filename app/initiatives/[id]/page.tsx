import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import pages from "@/components/initiatives/pages.module.css";
import { ProgramCard } from "@/components/initiatives/ProgramCard";
import { ProposeCta } from "@/components/initiatives/ProposeCta";
import { SaveHeart } from "@/components/initiatives/SaveHeart";
import { ShareButton } from "@/components/initiatives/ShareButton";
import { StageSwitcher } from "@/components/initiatives/StageSwitcher";
import { SupportForm } from "@/components/initiatives/SupportForm";
import { TYPE_VISUALS } from "@/components/initiatives/typeVisuals";
import { Hl } from "@/components/site/Decor";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { getCurrentUser } from "@/lib/auth";
import { getThresholds } from "@/lib/data/admin";
import {
  getPublicInitiative,
  relatedInitiatives,
  updatesFor,
  needsFor,
} from "@/lib/data/initiatives";
import type { Initiative } from "@/lib/data";
import {
  INITIATIVE_TYPE_LABEL,
  OFFER_COPY,
  OFFER_KINDS,
} from "@/lib/domain/catalog";
import {
  nextStage,
  progressPercent,
  STAGE_LABEL,
  supporterGoal,
  supportLine,
  type Thresholds,
} from "@/lib/domain/stages";
import { formatDate, formatDollars } from "@/lib/format";
import { clip, pageMetadata } from "@/lib/site";
import communityMeeting from "@/public/images/photo-community-meeting.jpg";

export async function generateMetadata({
  params,
}: PageProps<"/initiatives/[id]">): Promise<Metadata> {
  const initiative = await getPublicInitiative((await params).id);
  if (!initiative) return {};
  return pageMetadata({
    title: initiative.name,
    description: clip(initiative.description),
    path: `/initiatives/${initiative.id}`,
  });
}

function needsNow(
  initiative: Initiative,
  thresholds: Thresholds,
  custom: string[],
) {
  const goal = supporterGoal(initiative.stage, thresholds);
  const next = nextStage(initiative.stage);
  const counting = goal !== null && next;

  const defaults = counting
    ? initiative.stage === "interest"
      ? ["Neighbours adding their names to prove local demand."]
      : [
          "Champions and committee members to lead the opening.",
          "Volunteers, donated tools and materials, and a space.",
        ]
    : [
        "Volunteers with time and skills to share.",
        "Donated tools and materials.",
        "Contributions toward long term funding.",
      ];
  const body = custom.length > 0 ? custom : defaults;

  if (goal !== null && next) {
    const remaining = Math.max(0, goal - initiative.supporters);
    const progress =
      remaining > 0
        ? `${remaining} more ${initiative.stage === "interest" ? "names" : "supporters"} to reach ${STAGE_LABEL[next]}.`
        : `Enough support to ask SCIS to move to ${STAGE_LABEL[next]}.`;
    return [progress, ...body];
  }
  return body;
}

function Icon({ d }: { d: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const NEEDS_ICON = "M5 12l4.5 4.5L19 7";
const UPDATES_ICON = "M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4";

export default async function InitiativePage({
  params,
}: PageProps<"/initiatives/[id]">) {
  const { id } = await params;
  const initiative = await getPublicInitiative(id);
  if (!initiative) notFound();

  const thresholds = await getThresholds();
  const user = await getCurrentUser();
  const updates = await updatesFor(initiative.id);
  const related = await relatedInitiatives(initiative);
  const goal = supporterGoal(initiative.stage, thresholds);
  const counting = goal !== null;
  const saved = user?.savedInitiativeIds.includes(initiative.id) ?? false;
  const visual = TYPE_VISUALS[initiative.type];
  const next = nextStage(initiative.stage);
  const supportTitle = counting ? "Add your name" : "Get involved";
  const needs = await needsFor(initiative.id);

  return (
    <>
      <section
        data-motion="manual"
        className={`${pages.hero} ${pages.heroCompact}`}
        aria-labelledby="initiative-title"
      >
        <div className="container">
          <div className={pages.col}>
            <Reveal appear delay={0.2} className={pages.full}>
              <div className={pages.crumbRow}>
                <nav aria-label="Breadcrumb" className={pages.crumbs}>
                  <Link href="/initiatives">Initiatives</Link>
                  <span aria-hidden="true">→</span>
                  <span aria-current="page">{initiative.name}</span>
                </nav>
                <SaveHeart
                  initiativeId={initiative.id}
                  saved={saved}
                  signedIn={Boolean(user)}
                />
              </div>
            </Reveal>
            <Reveal appear delay={0.3} className={pages.compactBanner}>
              <span>
                <Image
                  src={visual.photo}
                  alt={visual.alt}
                  placeholder="blur"
                  fill
                  priority
                  sizes="(max-width: 1199px) 100vw, 1290px"
                />
              </span>
              <span className={pages.levelBadge}>
                {STAGE_LABEL[initiative.stage]}
              </span>
            </Reveal>

            <div className={pages.compactGrid}>
              <div className={pages.compactMain}>
                <Reveal appear delay={0.4} className={pages.detailHead}>
                  <p className="eyebrow">
                    {initiative.city} · {INITIATIVE_TYPE_LABEL[initiative.type]}
                  </p>
                  <h1 id="initiative-title" className={pages.detailTitle}>
                    {initiative.name}
                  </h1>
                  <p className={pages.ledeStart}>{initiative.description}</p>
                </Reveal>

                <aside className={pages.infoGrid} aria-label="Support progress">
                  <div className={`${pages.info} ${pages.blue}`}>
                    <b className="num">{initiative.supporters}</b>
                    <span>
                      {counting ? `of ${goal} supporters` : "supporters"}
                    </span>
                  </div>
                  <div className={`${pages.info} ${pages.leaf}`}>
                    <b className="num">
                      {counting
                        ? `${progressPercent(initiative.supporters, goal)}%`
                        : "Open"}
                    </b>
                    <span>
                      {counting && next
                        ? `of the way to ${STAGE_LABEL[next]}`
                        : "and running"}
                    </span>
                  </div>
                  <div className={`${pages.info} ${pages.violet}`}>
                    <b className="num">
                      {formatDollars(initiative.raisedCents)}
                    </b>
                    <span>raised so far</span>
                  </div>
                </aside>

                <StageSwitcher
                  current={initiative.stage}
                  thresholds={thresholds}
                />

                <section className={pages.wide} aria-labelledby="needs-heading">
                  <span
                    className="tile tile-blue"
                    style={{ width: 46, height: 46 }}
                  >
                    <Icon d={NEEDS_ICON} />
                  </span>
                  <h2 id="needs-heading" className={pages.wideTitle}>
                    What it needs now
                  </h2>
                  <ul className={pages.itemList}>
                    {needsNow(initiative, thresholds, needs).map((need) => (
                      <li key={need}>{need}</li>
                    ))}
                  </ul>
                </section>

                <section
                  className={pages.wide}
                  aria-labelledby="updates-heading"
                >
                  <span
                    className="tile tile-leaf"
                    style={{ width: 46, height: 46 }}
                  >
                    <Icon d={UPDATES_ICON} />
                  </span>
                  <h2 id="updates-heading" className={pages.wideTitle}>
                    Updates
                  </h2>
                  {updates.length === 0 ? (
                    <p className={pages.ledeStart}>
                      No updates yet. Add your name to hear when the organizers
                      post one.
                    </p>
                  ) : (
                    <ol className={`${pages.itemList} ${pages.updateList}`}>
                      {updates.map((update) => (
                        <li key={update.id}>
                          <time dateTime={update.createdAt.toISOString()}>
                            {formatDate(update.createdAt)}
                          </time>
                          <p>{update.body}</p>
                        </li>
                      ))}
                    </ol>
                  )}
                </section>
              </div>

              <aside
                className={pages.compactSide}
                aria-label="Support this initiative"
              >
                <div className={pages.supportCard}>
                  <p className={pages.supportCount} data-testid="support-count">
                    {counting ? (
                      <>
                        <b>{initiative.supporters}</b>{" "}
                        <span>of {goal} supporters</span>
                      </>
                    ) : (
                      supportLine(initiative, thresholds)
                    )}
                  </p>
                  {counting && (
                    <div
                      className={pages.meter}
                      role="progressbar"
                      aria-label="Progress to the next stage"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={progressPercent(
                        initiative.supporters,
                        goal,
                      )}
                    >
                      <span
                        style={{
                          width: `${progressPercent(initiative.supporters, goal)}%`,
                        }}
                      />
                    </div>
                  )}
                  <Link
                    href={`/initiatives/${initiative.id}/contribute`}
                    className="btn btn-primary btn-block"
                  >
                    Contribute funds
                  </Link>
                  <hr className={pages.rule} />
                  <div id="support" className={pages.supportForm}>
                    <h2 id="support-heading" className={pages.supportTitle}>
                      {supportTitle}
                    </h2>
                    <p className={pages.ledeStart}>
                      {counting
                        ? "It takes 30 seconds and helps this initiative reach its goal."
                        : "Add your details and the organizers will be in touch about volunteering."}
                    </p>
                    <div className={pages.formCard}>
                      <SupportForm
                        initiativeId={initiative.id}
                        initiativeName={initiative.name}
                        counting={counting}
                        defaults={{
                          name: user?.name,
                          email: user?.email,
                          postalCode: user?.postalCode,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div
                  id="more-help"
                  className={`${pages.supportCard} ${pages.moreHelp}`}
                >
                  <h3 className={pages.stageH3}>Other Ways to Help</h3>
                  <ul className={pages.badges}>
                    {OFFER_KINDS.map((kind) => (
                      <li key={kind}>
                        <Link
                          href={`/initiatives/${initiative.id}/help?kind=${kind}`}
                          className={pages.badge}
                        >
                          {OFFER_COPY[kind].title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <ShareButton />
                </div>

                <div className={pages.sidePhoto}>
                  <Image
                    src={communityMeeting}
                    alt="Neighbours meeting around a long table"
                    placeholder="blur"
                    fill
                    sizes="(max-width: 809px) 350px, 380px"
                  />
                </div>
              </aside>
            </div>
          </div>
        </div>

        <nav className={pages.mobileBar} aria-label="Quick actions">
          <a href="#support" className="btn btn-outline">
            {supportTitle}
          </a>
          <Link
            href={`/initiatives/${initiative.id}/contribute`}
            className="btn btn-primary"
          >
            Contribute funds
          </Link>
        </nav>
      </section>

      {related.length > 0 && (
        <section
          data-motion="manual"
          className={`${pages.pad} ${pages.sand}`}
          aria-labelledby="related-heading"
        >
          <div className="container">
            <div className={pages.content}>
              <Reveal delay={0.2} className={pages.top}>
                <Heading
                  id="related-heading"
                  align="center"
                  className={pages.title}
                >
                  More {INITIATIVE_TYPE_LABEL[initiative.type].toLowerCase()}{" "}
                  <Hl size="tall">initiatives</Hl>
                </Heading>
              </Reveal>
              <div className={pages.cardsCentered}>
                {related.map((item, index) => (
                  <Reveal
                    key={item.id}
                    delay={0.3 + 0.1 * index}
                    className={pages.cardWrap}
                  >
                    <ProgramCard
                      initiative={item}
                      thresholds={thresholds}
                      layout="stack"
                    />
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <ProposeCta />
    </>
  );
}
