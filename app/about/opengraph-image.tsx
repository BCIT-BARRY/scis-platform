import { ogContentType, ogSize, sectionOg } from "@/lib/og";

export const alt =
  "About the Sharing and Circular Innovations Society: helping communities share more";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return sectionOg("about");
}
