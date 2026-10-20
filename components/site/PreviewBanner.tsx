import { version } from "@/package.json";

export function PreviewBanner() {
  const commit = process.env.NEXT_PUBLIC_COMMIT_SHA;
  const released = process.env.NEXT_PUBLIC_RELEASED_AT;
  return (
    <p className="announce">
      <strong>UNDER ACTIVE DEVELOPMENT</strong>
      <span>{version}</span>
      {commit && (
        <a
          className="announce-mono"
          href={`${process.env.NEXT_PUBLIC_REPOSITORY_URL}/commit/${commit}`}
        >
          {commit.slice(0, 7)}
        </a>
      )}
      {released && (
        <span className="announce-release">Released {released}</span>
      )}
    </p>
  );
}
