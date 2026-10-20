import type { Metadata } from "next";
import { AppPage } from "@/components/account/AppPage";
import styles from "@/components/account/account.module.css";
import { Hl } from "@/components/site/Decor";
import { ProfileForm } from "@/components/site/ProfileForm";
import { requireUser } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/domain/catalog";

export const metadata: Metadata = {
  title: "Profile and settings",
  robots: { index: false },
};

export default async function ProfilePage() {
  const user = await requireUser(null, "/profile");
  return (
    <AppPage
      eyebrow="Account"
      title={
        <>
          Profile and <Hl size="tall">settings</Hl>
        </>
      }
      lede={`${user.email} · ${ROLE_LABEL[user.role]}`}
    >
      <div className={`form-card ${styles.narrow}`}>
        <ProfileForm
          defaults={{
            name: user.name,
            postalCode: user.postalCode,
            emailUpdates: user.emailUpdates,
          }}
        />
      </div>
    </AppPage>
  );
}
