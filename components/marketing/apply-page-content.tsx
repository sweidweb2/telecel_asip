import { redirect } from "next/navigation";

import { applyLabelsFor } from "@/components/marketing/apply-labels";
import { IntakeAudienceForms } from "@/components/marketing/intake-audience-forms";
import { investorIntakeLabelsFor } from "@/components/marketing/investor-intake-labels";
import { InstitutionalHero } from "@/components/marketing/institutional-hero";
import { PageCtaSection } from "@/components/marketing/page-cta-section";
import { Section, SectionHeading } from "@/components/marketing/page-elements";
import { Card, CardContent } from "@/components/ui/card";
import { contactLabelsFor } from "@/components/marketing/contact-labels";
import { EnquiryContactList } from "@/components/marketing/enquiry-contact-list";
import {
  INVESTOR_ENQUIRY_CONTACTS,
  MEDIA_ENQUIRY_CONTACTS,
} from "@/constants/enquiry-routes";
import type { Locale } from "@/constants/locales";
import { publicPath } from "@/constants/routes";
import type { AudienceRole } from "@/lib/audience/audience-storage";
import { INTAKE_AUDIENCE_PARAM } from "@/lib/marketing/intake-cta";
import type { MarketingPageCopy } from "@/types/marketing-page";

type ApplyPageContentProps = {
  locale: Locale;
  copy: MarketingPageCopy;
  mode: "register" | "apply";
  openApplications: boolean;
  /** `?as=founder|investor` from the URL, already validated. */
  initialRole: AudienceRole | null;
};

/**
 * Public intake — no login, no account. Founder and Investor forms sit
 * side by side as tabs.
 *
 * Mutual gate: only one intake path is live.
 * - applications closed → register-interest (the pack default)
 * - applications open → apply
 * The wrong path redirects and keeps the `?as=` tab.
 */
export function ApplyPageContent({
  locale,
  copy,
  mode,
  openApplications,
  initialRole,
}: ApplyPageContentProps) {
  const contactLabels = contactLabelsFor(locale);
  const keepTab = initialRole
    ? `?${INTAKE_AUDIENCE_PARAM}=${initialRole}`
    : "";
  if (mode === "apply" && !openApplications) {
    redirect(`${publicPath(locale, "register-interest")}${keepTab}`);
  }
  if (mode === "register" && openApplications) {
    redirect(`${publicPath(locale, "apply")}${keepTab}`);
  }

  return (
    <main className="bg-white">
      <InstitutionalHero
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        headingId={
          mode === "register" ? "register-hero-heading" : "apply-hero-heading"
        }
        patternId={mode === "register" ? "register-hero" : "apply-hero"}
        composition={mode === "register" ? "signal" : "gateway"}
        size="default"
      />

      <Section className="bg-white">
        <div
          className={
            mode === "register"
              ? "grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_18rem]"
              : undefined
          }
        >
          <Card className="min-w-0 bg-white text-asip-ink">
            <CardContent>
              <IntakeAudienceForms
                locale={locale}
                mode={mode}
                founderLabels={applyLabelsFor(locale, mode)}
                investorLabels={investorIntakeLabelsFor(locale, mode)}
                initialRole={initialRole}
              />
            </CardContent>
          </Card>

          {mode === "register" ? (
            <aside
              aria-label={contactLabels.directContactsTitle}
              className="grid gap-4 sm:grid-cols-2 lg:sticky lg:top-28 lg:grid-cols-1"
            >
              {[
                {
                  label: contactLabels.mediaContactLabel,
                  contacts: MEDIA_ENQUIRY_CONTACTS,
                },
                {
                  label: contactLabels.investorContactLabel,
                  contacts: INVESTOR_ENQUIRY_CONTACTS,
                },
              ].map((group) => (
                <Card key={group.label} size="sm" className="bg-white text-asip-ink">
                  <CardContent>
                    <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      {group.label}
                    </h2>
                    <EnquiryContactList
                      contacts={group.contacts}
                      className="mt-3 space-y-3 text-sm leading-6 [&_a]:block [&_span[aria-hidden]]:hidden"
                      linkClassName="text-asip-ink"
                    />
                  </CardContent>
                </Card>
              ))}
            </aside>
          ) : null}
        </div>

        {mode === "apply" ? (
          <div className="mt-10">
            <SectionHeading
              title={copy.sectionTitle}
              description={copy.sectionDescription}
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {copy.cards.map((card) => (
                <article key={card.title} className="rounded-xl border p-5 sm:p-6">
                  <h2 className="font-heading text-xl font-semibold tracking-tight">{card.title}</h2>
                  <p className="mt-3 leading-7 text-muted-foreground">{card.description}</p>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </Section>

      {mode === "apply" && copy.ctaSection ? (
        <PageCtaSection locale={locale} cta={copy.ctaSection} />
      ) : null}
    </main>
  );
}
