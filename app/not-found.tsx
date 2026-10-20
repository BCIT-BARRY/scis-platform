import Link from "next/link";
import { Hl } from "@/components/site/Decor";
import { PageHeader } from "@/components/ui/display";

export default function NotFound() {
  return (
    <PageHeader
      eyebrow="Page not found"
      title={
        <>
          We couldn&apos;t find <Hl size="tall">that page</Hl>
        </>
      }
      lede="It may have moved, or the initiative may no longer be listed."
      actions={
        <>
          <Link href="/initiatives" className="btn btn-primary">
            Browse initiatives
          </Link>
          <Link href="/" className="btn btn-ghost">
            Go home
          </Link>
        </>
      }
    />
  );
}
