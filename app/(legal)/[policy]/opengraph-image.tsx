import { ogContentType, ogSize, sectionOg } from "@/lib/og";

export const alt = "Policies of the Sharing and Circular Innovations Society";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return sectionOg("policies");
}
