import { getThresholds } from "@/lib/data/admin";
import { getPublicInitiative } from "@/lib/data/initiatives";
import { initiativeOg, ogContentType, ogSize, sectionOg } from "@/lib/og";

export const alt = "A shared space initiative on Sharing and Circular";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const initiative = await getPublicInitiative((await params).id);
  if (!initiative) return sectionOg("initiatives");
  return initiativeOg(initiative, await getThresholds());
}
