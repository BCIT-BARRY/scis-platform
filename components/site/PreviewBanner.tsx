import { version } from "@/package.json";
import { serviceStatus } from "@/lib/services";

// Shown only while a production service is not connected, so nobody mistakes a pledge for a payment.
export function PreviewBanner() {
  if (serviceStatus().every((s) => s.ok)) return null;
  return (
    <p className="announce">
      <strong>UNDER ACTIVE DEVELOPMENT</strong>
      <span>{version}</span>
    </p>
  );
}
