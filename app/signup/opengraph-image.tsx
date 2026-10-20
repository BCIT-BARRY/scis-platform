import { ogContentType, ogSize, sectionOg } from "@/lib/og";

export const alt = "Create a Sharing and Circular account";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return sectionOg("signup");
}
