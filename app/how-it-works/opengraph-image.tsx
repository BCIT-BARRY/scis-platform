import { ogContentType, ogSize, sectionOg } from "@/lib/og";

export const alt = "How it works: from a good idea to an open door";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return sectionOg("how-it-works");
}
