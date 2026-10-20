import { ogContentType, ogSize, sectionOg } from "@/lib/og";

export const alt = "Start an initiative: start a shared space in your town";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return sectionOg("start");
}
