import { ogContentType, ogSize, sectionOg } from "@/lib/og";

export const alt =
  "Membership: pooled services for the Sharing and Circular network";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return sectionOg("membership");
}
