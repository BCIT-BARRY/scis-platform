import type { Metadata } from "next";
import styles from "@/components/account/account.module.css";
import { AdminPage } from "@/components/admin/AdminPage";
import { ThresholdsForm } from "@/components/admin/ThresholdsForm";
import { Hl } from "@/components/site/Decor";
import { requireAdmin } from "@/lib/auth";
import { getThresholds } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Admin settings",
  robots: { index: false },
};

export default async function AdminSettingsPage() {
  await requireAdmin();
  const thresholds = await getThresholds();

  return (
    <AdminPage
      title={
        <>
          Admin <Hl size="tall">settings</Hl>
        </>
      }
    >
      <div className={`form-card ${styles.narrow}`}>
        <h2>Stage thresholds</h2>
        <ThresholdsForm defaults={thresholds} />
      </div>
    </AdminPage>
  );
}
