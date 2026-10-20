"use client";

import "./globals.css";

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en-CA">
      <body>
        <main className="container section" role="alert">
          <h1>This page didn&apos;t load</h1>
          <p>
            Something broke on our side. Try again, and if it keeps happening,
            let us know.
          </p>
          <button type="button" className="btn btn-primary" onClick={reset}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
