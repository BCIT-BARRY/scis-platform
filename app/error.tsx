"use client";

import Link from "next/link";
import { PageHeader } from "@/components/ui/display";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div role="alert">
      <PageHeader
        eyebrow="Something went wrong"
        title="This page didn't load"
        lede="Something broke on our side. Try again, and if it keeps happening, let us know."
        actions={
          <>
            <button type="button" className="btn btn-primary" onClick={reset}>
              Try again
            </button>
            <Link href="/contact" className="btn btn-ghost">
              Contact SCIS
            </Link>
          </>
        }
      />
    </div>
  );
}
