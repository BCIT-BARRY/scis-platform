import { ogContentType, ogSize, sectionOg } from "@/lib/og";

export const alt = "Browse initiatives: find a shared space near you";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return sectionOg("initiatives");
}
