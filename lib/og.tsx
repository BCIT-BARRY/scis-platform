import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { CSSProperties, ReactNode } from "react";
import sharp from "sharp";
import { BRAND } from "./brand";
import type { Initiative } from "./data";
import { HERO_EYEBROW } from "./content";
import { INITIATIVE_TYPE_LABEL, type InitiativeType } from "./domain/catalog";
import {
  progressPercent,
  STAGE_LABEL,
  supporterGoal,
  supportLine,
  type Stage,
  type Thresholds,
} from "./domain/stages";
import { clip, siteUrl } from "./site";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const DISPLAY = "Bricolage Grotesque";
const BODY = "Instrument Sans";

const PHOTOS = {
  meeting: "photo-community-meeting.jpg",
  workshop: "photo-community-workshop.jpg",
  wall: "photo-living-wall.jpg",
  maker: "photo-makerspace.jpg",
  table: "photo-members-workshop-table.jpg",
  neighbours: "photo-neighbours.jpg",
  planning: "photo-planning-session.jpg",
  repair: "photo-repair-bench.jpg",
  shared: "photo-shared-workshop.jpg",
  library: "photo-sharing-library.jpg",
  tools: "photo-tool-wall.jpg",
  team: "photo-volunteer-team-presenting.jpg",
  woodshop: "photo-woodshop-tour.jpg",
} as const;
type PhotoKey = keyof typeof PHOTOS;
type PhotoSet = [PhotoKey, PhotoKey, PhotoKey, PhotoKey];

const ART = {
  blob: "sticker-blob.svg",
  smile: "sticker-smile.svg",
  star: "star.svg",
  squiggle: "squiggle.svg",
  wordmark: "wordmark.png",
};
type Art = Record<keyof typeof ART, string>;

const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  svg: "image/svg+xml",
};

const files = new Map<string, Promise<Buffer>>();
function read(path: string) {
  let file = files.get(path);
  if (!file)
    files.set(path, (file = readFile(join(process.cwd(), "assets", path))));
  return file;
}

async function dataUri(path: string) {
  const mime = MIME[path.slice(path.lastIndexOf(".") + 1)];
  return `data:${mime};base64,${(await read(path)).toString("base64")}`;
}

async function font(file: string, weight: 400 | 600 | 700) {
  const { buffer, byteOffset, byteLength } = await read(`fonts/${file}`);
  const data = buffer.slice(byteOffset, byteOffset + byteLength) as ArrayBuffer;
  return { name: file.startsWith("Bricolage") ? DISPLAY : BODY, data, weight };
}

export function titleSize(text: string) {
  if (text.length <= 16) return 96;
  if (text.length <= 28) return 80;
  if (text.length <= 44) return 66;
  return 54;
}

function Img({
  src,
  width,
  height,
  style,
}: {
  src: string;
  width: number;
  height?: number;
  style?: CSSProperties;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- ImageResponse markup, not a page
    <img src={src} alt="" width={width} height={height} style={style} />
  );
}

function Card({
  src,
  width,
  height,
  left,
  top,
  rotate,
}: {
  src: string;
  width: number;
  height: number;
  left: number;
  top: number;
  rotate: number;
}) {
  return (
    <div
      style={{
        position: "absolute",
        display: "flex",
        left,
        top,
        width,
        height,
        padding: 8,
        background: "#ffffff",
        borderRadius: 24,
        transform: `rotate(${rotate}deg)`,
        boxShadow: "0 10px 22px rgba(20, 38, 29, 0.2)",
      }}
    >
      <Img
        src={src}
        width={width - 16}
        height={height - 16}
        style={{ objectFit: "cover", borderRadius: 17 }}
      />
    </div>
  );
}

function Frame({
  art,
  photos,
  children,
}: {
  art: Art;
  photos: string[];
  children: ReactNode;
}) {
  const host = new URL(siteUrl()).host;
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        width: 1200,
        height: 630,
        background: BRAND.paper,
        fontFamily: BODY,
        color: BRAND.ink,
      }}
    >
      <Img
        src={art.blob}
        width={300}
        style={{ position: "absolute", left: -120, top: -110 }}
      />
      <Img
        src={art.blob}
        width={260}
        style={{ position: "absolute", right: -90, bottom: -100 }}
      />
      <Card
        src={photos[0]}
        width={236}
        height={300}
        left={34}
        top={64}
        rotate={-5}
      />
      <Card
        src={photos[1]}
        width={190}
        height={190}
        left={84}
        top={392}
        rotate={4}
      />
      <Card
        src={photos[2]}
        width={236}
        height={300}
        left={930}
        top={96}
        rotate={5}
      />
      <Card
        src={photos[3]}
        width={190}
        height={190}
        left={900}
        top={420}
        rotate={-4}
      />
      <Img
        src={art.smile}
        width={92}
        style={{ position: "absolute", left: 214, top: 330 }}
      />
      <Img
        src={art.star}
        width={54}
        style={{ position: "absolute", right: 70, top: 44 }}
      />
      <div
        style={{
          position: "absolute",
          left: 270,
          top: 0,
          width: 660,
          height: 630,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "34px 0 30px",
        }}
      >
        <Img src={art.wordmark} width={230} height={57} />
        {children}
        <div
          style={{
            display: "flex",
            fontSize: 26,
            fontWeight: 600,
            color: BRAND.inkSoft,
          }}
        >
          {host}
        </div>
      </div>
    </div>
  );
}

function Stack({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 20,
      }}
    >
      {children}
    </div>
  );
}

function Pill({
  children,
  background = BRAND.violetSoft,
  dot = true,
}: {
  children: ReactNode;
  background?: string;
  dot?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "8px 24px",
        borderRadius: 100,
        background,
        fontSize: 26,
      }}
    >
      {dot && (
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: 10,
            background: BRAND.clay,
          }}
        />
      )}
      {children}
    </div>
  );
}

function Headline({
  art,
  lead,
  highlight,
  size,
}: {
  art: Art;
  lead: string;
  highlight: string;
  size: number;
}) {
  return (
    <div
      style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          textAlign: "center",
          fontFamily: DISPLAY,
          fontWeight: 700,
          fontSize: size,
          maxWidth: 640,
          lineHeight: 1.02,
          textWrap: "balance",
          letterSpacing: -2,
        }}
      >
        {lead}
      </div>
      <div
        style={{
          position: "relative",
          display: "flex",
          padding: "0 34px 30px 8px",
        }}
      >
        <div
          style={{
            display: "flex",
            fontFamily: DISPLAY,
            fontWeight: 700,
            fontSize: size,
            lineHeight: 1,
            letterSpacing: -2,
            color: BRAND.pine,
            transform: "rotate(5deg)",
          }}
        >
          {highlight}
        </div>
        <Img
          src={art.squiggle}
          width={300}
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: "100%",
            height: 34,
          }}
        />
        <Img
          src={art.star}
          width={36}
          style={{ position: "absolute", right: 0, top: -4 }}
        />
      </div>
    </div>
  );
}

async function render(photos: PhotoSet, content: (art: Art) => ReactNode) {
  const [art, ...images] = await Promise.all([
    Promise.all(
      Object.entries(ART).map(async ([key, path]) => [
        key,
        await dataUri(`og/${path}`),
      ]),
    ).then((entries) => Object.fromEntries(entries) as Art),
    ...photos.map((key) => dataUri(`og/${PHOTOS[key]}`)),
  ]);
  const image = new ImageResponse(
    <Frame art={art} photos={images}>
      {content(art)}
    </Frame>,
    {
      ...ogSize,
      fonts: await Promise.all([
        font("BricolageGrotesque-Bold.ttf", 700),
        font("InstrumentSans-Regular.ttf", 400),
        font("InstrumentSans-SemiBold.ttf", 600),
      ]),
    },
  );
  // ImageResponse emits truecolour PNG; palette quantising keeps photo cards under the 300KB crawler limit.
  const png = await sharp(await image.arrayBuffer())
    .png({ palette: true, quality: 90 })
    .toBuffer();
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": ogContentType,
      "Cache-Control":
        "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

type Section = {
  eyebrow: string;
  lead: string;
  highlight: string;
  photos: PhotoSet;
};

export const OG_SECTIONS = {
  home: {
    eyebrow: HERO_EYEBROW,
    lead: "Building a circular future",
    highlight: "together",
    photos: ["neighbours", "woodshop", "workshop", "meeting"],
  },
  about: {
    eyebrow: "About us",
    lead: "Helping communities",
    highlight: "share more",
    photos: ["team", "planning", "neighbours", "shared"],
  },
  "how-it-works": {
    eyebrow: "How it works",
    lead: "From a good idea to an open",
    highlight: "door",
    photos: ["planning", "tools", "maker", "meeting"],
  },
  start: {
    eyebrow: "Start an initiative",
    lead: "Start a shared space in",
    highlight: "your town",
    photos: ["woodshop", "repair", "library", "table"],
  },
  contact: {
    eyebrow: "Contact",
    lead: "Questions? Let's",
    highlight: "talk",
    photos: ["meeting", "neighbours", "team", "planning"],
  },
  signup: {
    eyebrow: "Join the network",
    lead: "Create your",
    highlight: "account",
    photos: ["neighbours", "team", "meeting", "planning"],
  },
  initiatives: {
    eyebrow: "Browse initiatives",
    lead: "Find a shared space",
    highlight: "near you",
    photos: ["tools", "repair", "maker", "library"],
  },
  incubator: {
    eyebrow: "Incubator",
    lead: "Coaching that helps ideas",
    highlight: "grow",
    photos: ["table", "planning", "wall", "team"],
  },
  membership: {
    eyebrow: "Membership",
    lead: "Pooled services for the",
    highlight: "network",
    photos: ["shared", "meeting", "tools", "neighbours"],
  },
  events: {
    eyebrow: "Events",
    lead: "Gather, learn and",
    highlight: "share",
    photos: ["team", "table", "meeting", "workshop"],
  },
  policies: {
    eyebrow: "Our policies",
    lead: "Plain rules for how we",
    highlight: "work",
    photos: ["table", "meeting", "planning", "neighbours"],
  },
  resources: {
    eyebrow: "Resource library",
    lead: "Guides, webinars and",
    highlight: "toolkits",
    photos: ["planning", "library", "table", "maker"],
  },
} satisfies Record<string, Section>;

export type OgSection = keyof typeof OG_SECTIONS;

export function sectionOg(key: OgSection) {
  const { eyebrow, lead, highlight, photos } = OG_SECTIONS[key];
  return render(photos, (art) => (
    <Stack>
      <Pill>{eyebrow}</Pill>
      <Headline
        art={art}
        lead={lead}
        highlight={highlight}
        size={titleSize(lead)}
      />
    </Stack>
  ));
}

const TYPE_PHOTOS: Record<InitiativeType, PhotoSet> = {
  tool: ["tools", "woodshop", "shared", "neighbours"],
  repair: ["repair", "table", "meeting", "neighbours"],
  maker: ["maker", "woodshop", "table", "team"],
  things: ["library", "shared", "neighbours", "wall"],
};

const STAGE_TINT: Record<Stage, string> = {
  interest: BRAND.claySoft,
  forming: BRAND.leaf,
  active: BRAND.blueSoft,
  funded: BRAND.violetSoft,
};

export function initiativeOg(initiative: Initiative, thresholds: Thresholds) {
  const goal = supporterGoal(initiative.stage, thresholds);
  const name = clip(initiative.name, 70);
  return render(TYPE_PHOTOS[initiative.type], () => (
    <Stack>
      <Pill>{INITIATIVE_TYPE_LABEL[initiative.type]}</Pill>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          textAlign: "center",
          fontFamily: DISPLAY,
          fontWeight: 700,
          fontSize: titleSize(name),
          maxWidth: 640,
          lineHeight: 1.02,
          textWrap: "balance",
          letterSpacing: -2,
        }}
      >
        {name}
      </div>
      <div
        style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30 }}
      >
        <span>{initiative.city}</span>
        <Pill background={STAGE_TINT[initiative.stage]} dot={false}>
          {STAGE_LABEL[initiative.stage]}
        </Pill>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        {goal !== null && (
          <div
            style={{
              display: "flex",
              width: 460,
              height: 16,
              borderRadius: 16,
              background: BRAND.sand,
            }}
          >
            <div
              style={{
                width: `${progressPercent(initiative.supporters, goal)}%`,
                height: 16,
                borderRadius: 16,
                background: BRAND.pine,
              }}
            />
          </div>
        )}
        <div style={{ display: "flex", fontSize: 28, fontWeight: 600 }}>
          {supportLine(initiative, thresholds)}
        </div>
      </div>
    </Stack>
  ));
}
