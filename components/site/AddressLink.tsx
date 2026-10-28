import { CONTACT } from "@/lib/content";

export function AddressLink({ className }: { className?: string }) {
  return (
    <a
      href={CONTACT.mapsHref}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {CONTACT.address}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}
