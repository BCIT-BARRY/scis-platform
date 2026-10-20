import { ogContentType, ogSize, sectionOg } from "@/lib/og";

export const alt = "Contact the Sharing and Circular team";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return sectionOg("contact");
}
