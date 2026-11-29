"use client";

import { useState } from "react";

import { ApplyForm } from "@/components/marketing/apply-form";
import type {
  ApplyFormMode,
  ApplyLabels,
} from "@/components/marketing/apply-labels";
import { useOptionalAudience } from "@/components/marketing/audience/audience-provider";
import { InvestorIntakeForm } from "@/components/marketing/investor-intake-form";
import type { InvestorIntakeLabels } from "@/components/marketing/investor-intake-labels";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { audienceCopyFor } from "@/constants/audience-copy";
import type { Locale } from "@/constants/locales";
import type { AudienceRole } from "@/lib/audience/audience-storage";

type IntakeAudienceFormsProps = {
  locale: Locale;
  mode: ApplyFormMode;
  founderLabels: ApplyLabels;
  investorLabels: InvestorIntakeLabels;
  /** From `?as=founder|investor`; wins over the stored audience. */
  initialRole: AudienceRole | null;
};

/**
 * Public intake (no login): Founder and Investor forms as two tabs.
 * Tab order of precedence: explicit `?as=` → stored audience → Founder.
 * Choosing a tab also saves the audience choice for the rest of the site.
 */
export function IntakeAudienceForms({
  locale,
  mode,
  founderLabels,
  investorLabels,
  initialRole,
}: IntakeAudienceFormsProps) {
  const audience = useOptionalAudience();
  const copy = audienceCopyFor(locale);
  // `null` = follow the default (param or stored role); set once the visitor picks.
  const [picked, setPicked] = useState<AudienceRole | null>(null);

  const active: AudienceRole =
    picked ?? initialRole ?? audience?.role ?? "founder";
  const labels = active === "investor" ? investorLabels : founderLabels;

  return (
    <div className="grid gap-6">
      <Tabs
        value={active}
        onValueChange={(value) => {
          if (value !== "founder" && value !== "investor") return;
          setPicked(value);
          audience?.choose(value);
        }}
      >
        <p
          id="intake-audience-label"
          className="text-sm font-semibold text-asip-ink"
        >
          {copy.formTabsLabel}
        </p>
        <TabsList
          aria-labelledby="intake-audience-label"
          className="h-auto w-full sm:w-auto group-data-horizontal/tabs:h-auto"
        >
          <TabsTrigger value="founder" className="min-h-11 px-4">
            {copy.founder.label}
          </TabsTrigger>
          <TabsTrigger value="investor" className="min-h-11 px-4">
            {copy.investor.label}
          </TabsTrigger>
        </TabsList>

        <div className="mt-4 grid gap-1.5">
          <h2 className="font-heading text-xl font-semibold tracking-tight text-asip-ink">
            {labels.formTitle}
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            {labels.formDescription}
          </p>
        </div>

        <TabsContent value="founder" className="mt-4">
          <ApplyForm locale={locale} labels={founderLabels} mode={mode} />
        </TabsContent>
        <TabsContent value="investor" className="mt-4">
          <InvestorIntakeForm
            locale={locale}
            labels={investorLabels}
            mode={mode}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
