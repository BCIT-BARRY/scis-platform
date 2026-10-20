import { CtaLink } from "@/components/site/CtaLink";
import { ContactForm } from "@/components/site/ContactForm";
import { Hl } from "@/components/site/Decor";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { PageHeader } from "@/components/ui/display";
import { getCurrentUser } from "@/lib/auth";
import { POOLED_SERVICES } from "@/lib/content";
import styles from "./membership.module.css";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Membership",
  description:
    "Pooled member services for organizations in the Sharing & Circular network.",
  path: "/membership",
});

export default async function MembershipPage() {
  const user = await getCurrentUser();
  return (
    <>
      <PageHeader
        soon
        title={
          <>
            One network, <Hl>pooled services</Hl>
          </>
        }
        lede="SCIS gives tool libraries, makerspaces, and repair cafés a common advocacy voice and pooled services."
        actions={
          <CtaLink
            href="/signup?role=organizer"
            className="btn btn-outline"
            tag={false}
          >
            Create an organizer account
          </CtaLink>
        }
      />

      <section
        data-motion="manual"
        className="section section-sand"
        aria-labelledby="services-heading"
      >
        <div className="container">
          <div className="sec-col">
            <Reveal delay={0.2} className="sec-title">
              <Heading id="services-heading" align="center">
                Services the network <Hl>pools</Hl>
              </Heading>
              <p>
                Today, organizations list on the platform for free to reach
                supporters, contributions, volunteers, and the resource library.
              </p>
            </Reveal>
            <Reveal delay={0.4} className="key-panel">
              {POOLED_SERVICES.map((service) => (
                <div key={service} className="key-item">
                  <div className="key-body">
                    <h3 className="h4">{service}</h3>
                  </div>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      <section
        data-motion="manual"
        className="section"
        aria-labelledby="interest-heading"
      >
        <div className="container">
          <Reveal delay={0.2} className={`form-card ${styles.form}`}>
            <h2 id="interest-heading">Membership application</h2>
            <p>Leave your details and SCIS will be in touch.</p>
            <ContactForm
              defaults={{ name: user?.name, email: user?.email }}
              topic="Membership interest"
              messageLabel="Your organization and what you need"
              submitLabel="Register interest"
            />
          </Reveal>
        </div>
      </section>
    </>
  );
}
