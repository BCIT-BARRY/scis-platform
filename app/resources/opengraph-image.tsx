import { ogContentType, ogSize, sectionOg } from "@/lib/og";

export const alt = "Resource library: guides, webinars and toolkits";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return sectionOg("resources");
}
