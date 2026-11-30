import Image from "next/image";
import { CtaProgram } from "@/components/initiatives/CtaProgram";
import { PageHero } from "@/components/initiatives/PageHero";
import pages from "@/components/initiatives/pages.module.css";
import { CtaLink } from "@/components/site/CtaLink";
import { Hl } from "@/components/site/Decor";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { getCurrentUser } from "@/lib/auth";
import { getThresholds } from "@/lib/data/admin";
import { PROPOSAL_REVIEW_TIME } from "@/lib/domain/review";
import { STAGE_LABEL } from "@/lib/domain/stages";
import sharedWorkshop from "@/public/images/photo-shared-workshop.jpg";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Start an initiative",
  description:
    "Propose a tool library, repair café, makerspace, or library of things for your community. See the four stages and what SCIS review involves.",
  path: "/start",
});

const TILE = ["tile-blue", "tile-leaf", "tile-violet", "tile-amber"];

type Way = {
  title: string;
  amount: string;
  unit: string;
  body: string;
  features: string[];
  action: { href: string; label: string };
  dark?: boolean;
};

export default async function StartPage() {
  const thresholds = await getThresholds();
  const user = await getCurrentUser();
  const proposeHref = "/organizer/initiatives/new";
  const propose = user
    ? { href: proposeHref, label: "Propose an initiative" }
    : {
        href: `/login?next=${encodeURIComponent(proposeHref)}`,
        label: "Log in to propose",
      };

  const steps = [
    {
      title: "Share your idea",
      sub: "ten minutes",
      body: "Tell us what you'd like to start and where. A rough idea is fine; you can refine it with SCIS later.",
    },
    {
      title: "SCIS reviews it",
      sub: PROPOSAL_REVIEW_TIME,
      body: "SCIS looks over your proposal and emails you with next steps.",
    },
    {
      title: `It goes live at ${STAGE_LABEL.interest}`,
      sub: `${thresholds.interest} names`,
      body: `Approved initiatives appear on the map so neighbours can add their names. Reach ${thresholds.interest} names to ask SCIS to move to ${STAGE_LABEL.forming}.`,
    },
    {
      title: "Build your committee",
      sub: `${thresholds.forming} supporters`,
      body: `At ${STAGE_LABEL.forming} you grow to ${thresholds.forming} supporters, including 100 membership commitments and 5 local champions, and confirm a final candidate site. SCIS verifies each step forward.`,
    },
  ];

  const needs = [
    {
      title: "Supporters",
      body: `${thresholds.forming} supporters in total, including everyone below.`,
    },
    {
      title: "Memberships",
      body: "100 supporters who commit to a membership once the space opens.",
    },
    {
      title: "Champions",
      body: "5 local champions who form the volunteer committee.",
    },
    {
      title: "Location",
      body: "A final candidate site. Ideas are welcome until it is confirmed.",
    },
  ];

  const ways: Way[] = [
    {
      title: "Propose an initiative",
      amount: "10",
      unit: "minutes",
      body: steps[0].body,
      features: [
        `SCIS reviews it ${PROPOSAL_REVIEW_TIME}`,
        `It goes live at ${STAGE_LABEL.interest}`,
        `Reach ${thresholds.interest} names to ask for ${STAGE_LABEL.forming}`,
      ],
      action: propose,
      dark: true,
    },
    {
      title: "Support one near you",
      amount: "30",
      unit: "seconds",
      body: "Approved initiatives appear on the map so neighbours can add their names.",
      features: [
        "Browse the map and list",
        "Add your name",
        "Contribute funds or offer help",
      ],
      action: { href: "/initiatives", label: "Browse initiatives" },
    },
  ];
  if (!user) {
    ways.push({
      title: "Create an organizer account",
      amount: "1",
      unit: "minute",
      body: "Proposals come from an organizer account, so SCIS can follow up and you can manage your initiative once it is live.",
      features: [
        "Propose an initiative",
        "Post updates",
        "Request advancement",
      ],
      action: {
        href: "/signup?role=organizer",
        label: "Create an organizer account",
      },
    });
  }

  return (
    <>
      <PageHero
        background="sand"
        topWidth={760}
        size="h2"
        eyebrow="Start Something"
        title={
          <>
            From an idea to <Hl size="tall">open doors</Hl>
          </>
        }
        lede="Have an idea for a tool library, repair café, makerspace, or library of things? Here is the path, and how SCIS helps along the way."
      >
        <div
          className={`${pages.prices} ${ways.length === 2 ? pages.prices2 : ""}`}
        >
          {ways.map((way, index) => (
            <Reveal
              key={way.title}
              appear
              delay={0.5 + 0.1 * index}
              className={`${pages.price} ${way.dark ? pages.priceDark : ""}`}
            >
              <div className={pages.priceTop}>
                <div className={pages.priceHead}>
                  <div className={pages.priceTitle}>
                    <h2 className={pages.priceName}>{way.title}</h2>
                    <div className={pages.amount}>
                      <b>{way.amount}</b>
                      <span>{way.unit}</span>
                    </div>
                  </div>
                  <p>{way.body}</p>
                </div>
                <div className={pages.rule} />
                <ul className={pages.itemList}>
                  {way.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </div>
              <div className={pages.priceBottom}>
                <CtaLink
                  href={way.action.href}
                  className={`btn btn-block ${way.dark ? "btn-pine" : "btn-sand"}`}
                >
                  {way.action.label}
                </CtaLink>
              </div>
            </Reveal>
          ))}
        </div>
      </PageHero>

      <section
        data-motion="manual"
        className={pages.pad}
        aria-labelledby="path-heading"
      >
        <div className="container">
          <div className={pages.steps}>
            <div className={pages.stepsTop}>
              <div className={pages.stepsLeft}>
                <Reveal delay={0.2} className={pages.stepsText}>
                  <Heading id="path-heading" className={pages.title}>
                    What happens after <Hl size="tall">you propose</Hl>
                  </Heading>
                </Reveal>
                <Reveal delay={0.3} className={pages.stepsPhoto}>
                  <Image
                    src={sharedWorkshop}
                    alt="A shared community workshop with workbenches and tools"
                    placeholder="blur"
                    fill
                    sizes="(max-width: 809px) 350px, 590px"
                  />
                </Reveal>
              </div>
              <div className={pages.stepsRight}>
                {steps.map((step, i) => (
                  <Reveal
                    key={step.title}
                    delay={0.4 + 0.1 * i}
                    className={`step ${i % 2 ? "tilt-l-sm" : "tilt-r-sm"}`}
                  >
                    <span className={`tile tile-sm ${TILE[i]}`}>0{i + 1}</span>
                    <div>
                      <h3 className="h4">
                        {step.title} <i>{step.sub}</i>
                      </h3>
                      <p>{step.body}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        data-motion="manual"
        className={`${pages.pad} ${pages.tightTop}`}
        aria-labelledby="forming-heading"
      >
        <div className="container">
          <div className={pages.content}>
            <Reveal delay={0.2} className={pages.headRow}>
              <div className={pages.headLeft}>
                <p className="eyebrow">Community Formation</p>
                <Heading id="forming-heading" className={pages.title}>
                  Prove <Hl size="tall">capacity</Hl>
                </Heading>
              </div>
              <p className={pages.headRight}>
                Community Formation is where an idea becomes a committee. SCIS
                verifies these four things before an initiative moves to Secure
                Location and Fundraise.
              </p>
            </Reveal>
            <Reveal delay={0.3} className={pages.panel}>
              {needs.map((need) => (
                <div key={need.title} className={pages.benefit}>
                  <div>
                    <h3>{need.title}</h3>
                    <p>{need.body}</p>
                  </div>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      <CtaProgram
        eyebrow="Ready to Propose?"
        title={
          <>
            Start one <Hl size="tall">nearby</Hl>
          </>
        }
        lede="Proposals come from an organizer account, so SCIS can follow up and you can manage your initiative once it is live. It takes a minute to create one."
        stats={[
          {
            value: String(thresholds.interest),
            label: `names to reach ${STAGE_LABEL.forming}`,
          },
          {
            value: String(thresholds.forming),
            label: `supporters to reach ${STAGE_LABEL.active}`,
          },
        ]}
        action={propose}
        more={{ href: "/how-it-works", label: "See how it works" }}
      />
    </>
  );
}
