import Link from "next/link";
import { CtaBand } from "@/components/site/CtaBand";
import { Hl } from "@/components/site/Decor";
import { FaqSection } from "@/components/site/FaqSection";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { PageHeader } from "@/components/ui/display";
import { FAQS, PLATFORM_GIVES } from "@/lib/content";
import { getThresholds } from "@/lib/data/admin";
import { STAGE_LABEL, type Stage } from "@/lib/domain/stages";
import styles from "./how.module.css";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "How it works",
  description:
    "How supporters back local initiatives, how organizers propose and grow them through four stages, and how SCIS reviews each one.",
  path: "/how-it-works",
});

const TILE = [
  "tile-blue",
  "tile-leaf",
  "tile-violet",
  "tile-amber",
  "tile-clay",
];

// Planned requirements until the platform tracks them in settings.
const MEMBERSHIP_COMMITMENTS = 100;
const CHAMPIONS = 5;

type StageCard = {
  stage: Stage;
  location?: string;
  groups: { title: string; items: string[]; platform?: boolean }[];
};

function StepList({ steps }: { steps: string[] }) {
  return (
    <ol className={styles.cards}>
      {steps.map((step, i) => (
        <Reveal
          key={step}
          as="li"
          delay={Math.min(0.4 + 0.1 * i, 0.9)}
          className={`step ${i % 2 ? "tilt-l-sm" : "tilt-r-sm"}`}
        >
          <span className={`tile tile-sm ${TILE[i]}`}>0{i + 1}</span>
          <div>
            <p>{step}</p>
          </div>
        </Reveal>
      ))}
    </ol>
  );
}

export default async function HowItWorksPage() {
  const thresholds = await getThresholds();

  const supporters = [
    "Find an initiative on the map or from a link someone shared.",
    `Add your name, email, and postal code at ${STAGE_LABEL.interest}. It takes 30 seconds, and your postal code confirms you're local.`,
    `At ${STAGE_LABEL.forming}, pledge a membership, sign up as a local champion, or offer your time, tools, and skills.`,
    "Contribute funds, one time or monthly, and follow committee updates as the project secures a location and raises money.",
    `Once it's open, you can still volunteer, donate tools, materials, or money, or become a member.`,
  ];
  const organizers = [
    "Create an organizer account and propose your initiative with its project type and a short description.",
    `SCIS reviews the proposal and publishes it at ${STAGE_LABEL.interest}.`,
    `Share your page. At ${thresholds.interest} local names, ask SCIS to move to ${STAGE_LABEL.forming}.`,
    `Confirm a final candidate site and gather ${thresholds.forming} supporters, including ${MEMBERSHIP_COMMITMENTS} membership commitments and ${CHAMPIONS} local champions who form your volunteer committee.`,
    `At ${STAGE_LABEL.active}, your committee meets regularly while you prepare a budget, project plan, insurance, renovation scope, and launch date. Then you open as ${STAGE_LABEL.funded}.`,
  ];

  const stageCards: StageCard[] = [
    {
      stage: "interest",
      location: "Preliminary",
      groups: [
        {
          title: "Community Participation",
          items: [
            `${thresholds.interest} local residents add their name, email, and postal code (used to confirm they're local)`,
          ],
        },
        {
          title: "Project Information",
          items: ["Project type", "High-level description"],
        },
        {
          title: "On the Project Page",
          platform: true,
          items: [
            "Interest progress bar",
            "“Add your name” form",
            "“Submit project type” options",
          ],
        },
      ],
    },
    {
      stage: "forming",
      location: "Final candidate site confirmed, location ideas welcome",
      groups: [
        {
          title: "Community Participation",
          items: [
            `${thresholds.forming} supporters in total`,
            `${MEMBERSHIP_COMMITMENTS} of them committing to a membership`,
            `${CHAMPIONS} local champions forming a volunteer committee`,
          ],
        },
        {
          title: "Donations and Participation",
          items: [
            "Tool donations",
            "Volunteer offers (painting, repairs, setup)",
            "Services (skilled tasks, professional support)",
            "Fundraising",
          ],
        },
        {
          title: "On the Project Page",
          platform: true,
          items: [
            "Membership commitment button",
            "Location ideas",
            "Champion sign-up",
            "Donation and volunteering forms",
            `Committee roster (at least ${CHAMPIONS} people meeting once a month)`,
          ],
        },
      ],
    },
    {
      stage: "active",
      location: "Formally approved with partner",
      groups: [
        {
          title: "Community Participation",
          items: ["Committee meets regularly"],
        },
        {
          title: "Organizers Provide",
          items: [
            "Budget",
            "Project plan",
            "Insurance",
            "Renovation scope",
            "Launch date",
          ],
        },
        {
          title: "On the Project Page",
          platform: true,
          items: [
            "Project plan summary",
            "Renovation checklist",
            "Committee updates",
          ],
        },
      ],
    },
    {
      stage: "funded",
      groups: [
        {
          title: "Still Open for",
          items: [
            "Volunteering",
            "Tool and material donations",
            "Donating money",
            "Becoming a member",
          ],
        },
      ],
    },
  ];

  const faqs = [
    ...FAQS,
    {
      q: "How does a location get approved?",
      a: `At ${STAGE_LABEL.forming}, organizers confirm a final candidate site and supporters can suggest ideas. At ${STAGE_LABEL.active}, the location is formally approved with a partner.`,
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="How It Works"
        title={
          <>
            From an idea to <Hl>open doors</Hl>
          </>
        }
        lede="Supporters show there's demand, organizers do the work, and SCIS reviews each of four stages so everyone can trust where a project stands."
      />

      <section
        data-motion="manual"
        className="section"
        aria-labelledby="supporters-heading"
      >
        <div className="container">
          <div className={styles.steps}>
            <Reveal delay={0.2} className={styles.left}>
              <div className="sec-title start">
                <p className="eyebrow">For Project Supporters</p>
                <Heading id="supporters-heading">
                  Back something <Hl>near you</Hl>
                </Heading>
              </div>
              <Link href="/initiatives" className="btn btn-primary">
                Browse initiatives
              </Link>
            </Reveal>
            <StepList steps={supporters} />
          </div>
        </div>
      </section>

      <section
        data-motion="manual"
        className="section section-sand"
        aria-labelledby="organizers-heading"
      >
        <div className="container">
          <div className="sec-col">
            <div className={`${styles.steps} ${styles.flip}`}>
              <Reveal delay={0.2} className={styles.left}>
                <div className="sec-title start">
                  <p className="eyebrow">For Initiative Organizers</p>
                  <Heading id="organizers-heading">
                    Start or list an <Hl>initiative</Hl>
                  </Heading>
                </div>
                <Link href="/start" className="btn btn-primary">
                  Start an initiative
                </Link>
              </Reveal>
              <StepList steps={organizers} />
            </div>
          </div>
        </div>
      </section>

      <section
        data-motion="manual"
        className="section"
        aria-labelledby="stages-heading"
      >
        <div className="container">
          <div className="sec-col">
            <Reveal delay={0.2} className="sec-title">
              <Heading id="stages-heading" align="center">
                Four stages, <Hl>one clear path</Hl>
              </Heading>
              <p>
                Each stage has its own requirements, and SCIS reviews every
                step forward.
              </p>
            </Reveal>
            <ol className={styles.stageGrid}>
              {stageCards.map((card, i) => (
                <Reveal
                  key={card.stage}
                  as="li"
                  delay={Math.min(0.3 + 0.1 * i, 0.9)}
                  className={`${styles.stageCard} ${styles[`stage_${card.stage}`] ?? ""}`}
                >
                  <div className={styles.stageHead}>
                    <span className={styles.stageNum}>0{i + 1}</span>
                    <h3 className={styles.stageName}>
                      {STAGE_LABEL[card.stage]}
                    </h3>
                    {card.location && (
                      <div className={styles.location}>
                        <p className={styles.locationLabel}>Location</p>
                        <p className={styles.locationValue}>{card.location}</p>
                      </div>
                    )}
                  </div>
                  <div className={styles.groups}>
                    {card.groups.map((group) => (
                      <div
                        key={group.title}
                        className={group.platform ? styles.groupPlatform : ""}
                      >
                        <h4 className={styles.groupTitle}>{group.title}</h4>
                        <ul className={styles.groupList}>
                          {group.items.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </Reveal>
              ))}
            </ol>
            <p className={styles.note}>
              Tools for the later stages are still being built, so some of what
              is listed here is planned rather than live.
            </p>
          </div>
        </div>
      </section>

      <section
        data-motion="manual"
        className="section"
        aria-labelledby="gives-heading"
      >
        <div className="container">
          <div className="sec-col">
            <Reveal delay={0.2} className="sec-title">
              <Heading id="gives-heading" align="center">
                Built for the organizations <Hl>doing the work</Hl>
              </Heading>
            </Reveal>
            <Reveal delay={0.3} className="key-panel">
              {PLATFORM_GIVES.map((item) => (
                <div key={item.title} className="key-item">
                  <div className="key-body">
                    <h3 className="h4">{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      <FaqSection faqs={faqs} />
      <CtaBand tone="violet" />
    </>
  );
}
