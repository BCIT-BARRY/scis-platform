import Link from "next/link";
import styles from "./Pagination.module.css";

export function Pagination({
  page,
  pages,
  hrefFor,
}: {
  page: number;
  pages: number;
  hrefFor: (page: number) => string;
}) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className={styles.pager}>
      {page > 1 ? (
        <Link
          href={hrefFor(page - 1)}
          rel="prev"
          className="btn btn-outline btn-sm"
        >
          Previous
        </Link>
      ) : (
        <span className={`btn btn-outline btn-sm ${styles.off}`} aria-hidden>
          Previous
        </span>
      )}
      <span aria-current="page">
        Page {page} of {pages}
      </span>
      {page < pages ? (
        <Link
          href={hrefFor(page + 1)}
          rel="next"
          className="btn btn-outline btn-sm"
        >
          Next
        </Link>
      ) : (
        <span className={`btn btn-outline btn-sm ${styles.off}`} aria-hidden>
          Next
        </span>
      )}
    </nav>
  );
}
