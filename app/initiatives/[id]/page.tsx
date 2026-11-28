import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import pages from "@/components/initiatives/pages.module.css";
import { ProgramCard } from "@/components/initiatives/ProgramCard";
import { ProposeCta } from "@/components/initiatives/ProposeCta";
import { SaveHeart } from "@/components/initiatives/SaveHeart";
import { ShareButton } from "@/components/initiatives/ShareButton";
import { StageTrack } from "@/components/initiatives/StageTrack";
import { SupportForm } from "@/components/initiatives/SupportForm";
import { TYPE_VISUALS } from "@/components/initiatives/typeVisuals";
import { CloudEdge, Hl } from "@/components/site/Decor";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { getCurrentUser } from "@/lib/auth";
import { getThresholds } from "@/lib/data/admin";
import {
  getPublicInitiative,
  relatedInitiatives,
  updatesFor,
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

function needsNow(initiative: Initiative, thresholds: Thresholds) {
  const goal = supporterGoal(initiative.stage, thresholds);
  const next = nextStage(initiative.stage);
  if (goal !== null && next) {
    const remaining = Math.max(0, goal - initiative.supporters);
    const progress =
      remaining > 0
        ? `${remaining} more ${initiative.stage === "interest" ? "names" : "supporters"} to reach ${STAGE_LABEL[next]}.`
        : `Enough support to ask SCIS to move to ${STAGE_LABEL[next]}.`;
    return initiative.stage === "interest"
      ? [progress, "Neighbours adding their names to prove local demand."]
      : [
          progress,
          "Champions and committee members to lead the opening.",
          "Volunteers, donated tools and materials, and a space.",
        ];
  }
  return [
    "Volunteers with time and skills to share.",
    "Donated tools and materials.",
    "Contributions toward long term funding.",
  ];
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
  const supportWords = supportTitle.split(" ");

  return (
    <>
      <section
        data-motion="manual"
        className={`${pages.hero} ${pages.heroDetail}`}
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
            <div className={pages.detailRow}>
              <Reveal appear delay={0.4} className={pages.detailPhoto}>
                <span>
                  <Image
                    src={visual.photo}
                    alt={visual.alt}
                    placeholder="blur"
                    fill
                    priority
                    sizes="(max-width: 809px) 350px, (max-width: 1199px) 309px, 565px"
                  />
                </span>
                <span className={pages.levelBadge}>
                  {STAGE_LABEL[initiative.stage]}
                </span>
              </Reveal>
              <div className={pages.detailText}>
                <Reveal appear delay={0.35} className={pages.detailHead}>
                  <p className="eyebrow">
                    {initiative.city} · {INITIATIVE_TYPE_LABEL[initiative.type]}
                  </p>
                  <h1 id="initiative-title" className={pages.detailTitle}>
                    {initiative.name}
                  </h1>
                  <p className={pages.ledeStart}>{initiative.description}</p>
                </Reveal>
                <Reveal
                  appear
                  delay={0.5}
                  className={`${pages.actions} ${pages.actionsStart}`}
                >
                  <Link
                    href={`/initiatives/${initiative.id}/contribute`}
                    className="btn btn-primary"
                  >
                    Contribute funds
                  </Link>
                  <Link href="#support" className="btn btn-outline">
                    {supportTitle}
                  </Link>
                  <a href="#more-help" className="btn btn-outline">
                    Other Ways to Help
                  </a>
                </Reveal>
                <aside className={pages.infoGrid} aria-label="Support progress">
                  <Reveal
                    appear
                    delay={0.6}
                    className={`${pages.info} ${pages.blue}`}
                  >
                    <b className="num">{initiative.supporters}</b>
                    <span>
                      {counting ? `of ${goal} supporters` : "supporters"}
                    </span>
                  </Reveal>
                  <Reveal
                    appear
                    delay={0.7}
                    className={`${pages.info} ${pages.leaf}`}
                  >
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
                  </Reveal>
                  <Reveal
                    appear
                    delay={0.8}
                    className={`${pages.info} ${pages.violet}`}
                  >
                    <b className="num">
                      {formatDollars(initiative.raisedCents)}
                    </b>
                    <span>raised so far</span>
                  </Reveal>
                </aside>
              </div>
            </div>
          </div>
        </div>
        <div className={pages.cloud}>
          <CloudEdge tone="sand" />
        </div>
      </section>

      <section
        data-motion="manual"
        className={`${pages.pad} ${pages.sand}`}
        aria-labelledby="stage-heading"
      >
        <div className="container">
          <div className={pages.content}>
            <Reveal delay={0.2} className={pages.top}>
              <Heading
                id="stage-heading"
                align="center"
                className={pages.title}
              >
                Initiative <Hl size="tall">stage</Hl>
              </Heading>
            </Reveal>
            <Reveal delay={0.3} className={pages.full}>
              <StageTrack current={initiative.stage} thresholds={thresholds} />
            </Reveal>
            <div className={`${pages.subjects} ${pages.subjects2}`}>
              <Reveal delay={0.4}>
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
                    {needsNow(initiative, thresholds).map((need) => (
                      <li key={need}>{need}</li>
                    ))}
                  </ul>
                </section>
              </Reveal>
              <Reveal delay={0.5}>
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
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section
        id="support"
        data-motion="manual"
        className={pages.pad}
        aria-labelledby="support-heading"
      >
        <div className="container">
          <div className={pages.split}>
            <Reveal delay={0.2} className={pages.splitPhoto}>
              <Image
                src={communityMeeting}
                alt="Neighbours meeting around a long table"
                placeholder="blur"
                fill
                sizes="(max-width: 809px) 350px, 548px"
              />
            </Reveal>
            <Reveal delay={0.4} className={pages.splitText}>
              <div className={pages.heading}>
                <p className="eyebrow">{supportLine(initiative, thresholds)}</p>
                <Heading id="support-heading" className={pages.title}>
                  {supportWords.slice(0, -1).join(" ")}{" "}
                  <Hl size="tall">{supportWords.at(-1)}</Hl>
                </Heading>
              </div>
              <p className={pages.ledeStart}>
                {counting
                  ? "It takes 30 seconds and helps this initiative reach its goal."
                  : "Add your details and the organizers will be in touch about volunteering."}
              </p>
              <div className={`${pages.formCard} ${pages.full}`}>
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
              <div id="more-help" className={pages.moreHelp}>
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
            </Reveal>
          </div>
        </div>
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
              <div className={`${pages.cards} ${pages.cards3}`}>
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
