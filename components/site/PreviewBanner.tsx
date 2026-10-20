import { version } from "@/package.json";

export function PreviewBanner() {
  const commit = process.env.NEXT_PUBLIC_COMMIT_SHA;
  const released = process.env.NEXT_PUBLIC_RELEASED_AT;
  return (
    <p className="announce">
      <strong>UNDER ACTIVE DEVELOPMENT</strong>
      <span>{version}</span>
      {commit && <span className="announce-mono">{commit}</span>}
      {released && <span>Released {released}</span>}
    </p>
  );
}
