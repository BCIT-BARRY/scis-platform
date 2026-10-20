import { ogContentType, ogSize, sectionOg } from "@/lib/og";

export const alt =
  "Sharing and Circular: tool libraries, repair cafés and makerspaces, building a circular future together";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return sectionOg("home");
}
