import { ogContentType, ogSize, sectionOg } from "@/lib/og";

export const alt = "Incubator: coaching that helps shared space ideas grow";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return sectionOg("incubator");
}
