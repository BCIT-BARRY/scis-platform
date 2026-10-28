import type { Metadata } from "next";
import { AppPage } from "@/components/account/AppPage";
import styles from "@/components/account/account.module.css";
import { Hl } from "@/components/site/Decor";
import { ProposalForm } from "@/components/organizer/OrganizerForms";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Propose an initiative",
  robots: { index: false },
};

export default async function NewInitiativePage() {
  await requireUser(["supporter", "organizer"], "/organizer/initiatives/new");

  return (
    <AppPage
      eyebrow="Organizer area"
      title={
        <>
          Propose an <Hl size="tall">initiative</Hl>
        </>
      }
      lede="SCIS reviews every proposal and emails you with next steps."
    >
      <div className={`form-card ${styles.narrow}`}>
        <ProposalForm />
      </div>
    </AppPage>
  );
}
