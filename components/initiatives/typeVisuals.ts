import type { StaticImageData } from "next/image";
import makerspace from "@/public/images/photo-makerspace.jpg";
import repairBench from "@/public/images/photo-repair-bench.jpg";
import sharingLibrary from "@/public/images/photo-sharing-library.jpg";
import toolWall from "@/public/images/photo-tool-wall.jpg";
import type { InitiativeType } from "@/lib/domain/catalog";

export const TYPE_VISUALS: Record<
  InitiativeType,
  { bg: string; photo: StaticImageData; alt: string }
> = {
  tool: {
    bg: "var(--leaf)",
    photo: toolWall,
    alt: "A wall of shared hand tools",
  },
  repair: {
    bg: "var(--amber-soft)",
    photo: repairBench,
    alt: "A repair bench with tools laid out",
  },
  maker: {
    bg: "var(--violet-soft)",
    photo: makerspace,
    alt: "Members working in a makerspace",
  },
  things: {
    bg: "var(--blue-soft)",
    photo: sharingLibrary,
    alt: "Shelves in a library of things",
  },
};
