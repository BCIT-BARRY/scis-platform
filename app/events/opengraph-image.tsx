import { ogContentType, ogSize, sectionOg } from "@/lib/og";

export const alt = "Events: gather, learn and share";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return sectionOg("events");
}
