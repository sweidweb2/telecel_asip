"use server";

import {
  runPublicIntakeSubmit,
  type PublicIntakeResult,
} from "@/actions/run-public-intake-submit";
import { getAdminResource } from "@/constants/admin-resources";
import { escapeIlikePattern } from "@/lib/admin/escape-ilike";
import { refreshAdminResource } from "@/lib/admin/run-admin-mutation";
import type { IntakeBotSignals } from "@/lib/intake/bot-guard";
import { PUBLIC_SUBMIT_GUARD_COPY } from "@/lib/intake/submit-guard";
import {
  investorEngagementSchemaFor,
  type InvestorEngagementInput,
} from "@/validations/investor-engagement";

export type SubmitInvestorEngagementResult = PublicIntakeResult;

const resource = getAdminResource("investorEngagements");
const CONSENT_VERSION = "2026-11-10";

const MESSAGES = {
  en: {
    ...PUBLIC_SUBMIT_GUARD_COPY.en,
    success: "Thank you - your investor engagement request has been submitted.",
    updated: "Thanks, we've updated your engagement request.",
    applicationsGate:
      "Engagement is closed. Register your investor interest to hear when the next chapter opens.",
  },
  fr: {
    ...PUBLIC_SUBMIT_GUARD_COPY.fr,
    success: "Merci - votre demande d’engagement investisseur a bien été envoyée.",
    updated: "Merci, nous avons mis à jour votre demande d’engagement.",
    applicationsGate:
      "Les engagements sont fermés. Manifestez votre intérêt d’investisseur pour être informé de la suite.",
  },
} as const;

/** Public — no account. One request per email + organisation; resubmits update it. */
export async function submitInvestorEngagement(
  input: InvestorEngagementInput,
  signals?: IntakeBotSignals,
): Promise<SubmitInvestorEngagementResult> {
  return runPublicIntakeSubmit({
    input,
    signals,
    messages: MESSAGES,
    applicationsMustBeOpen: true,
    rateLimitPrefix: "investor-engagement",
    parse: ({ input: values, locale }) =>
      investorEngagementSchemaFor(locale).safeParse(values),
    insert: ({ admin, data, locale }) =>
      admin.from("investor_engagements").insert(rowFor(data, locale)),
    updateExisting: ({ admin, data, locale }) =>
      admin
        .from("investor_engagements")
        .update(
          { ...rowFor(data, locale), inbox_status: "unread" },
          { count: "exact" },
        )
        .ilike("email", escapeIlikePattern(data.email))
        .ilike("organization", escapeIlikePattern(data.organization)),
    refresh: () =>
      refreshAdminResource({
        listPath: resource.listPath,
        cacheTags: resource.cacheTags,
        bustNavCounts: false,
      }),
  });
}

function rowFor(data: InvestorEngagementInput, locale: "en" | "fr") {
  return {
    full_name: data.fullName,
    email: data.email,
    phone: data.phone.trim() ? data.phone.trim() : null,
    organization: data.organization,
    job_title: data.jobTitle.trim() ? data.jobTitle.trim() : null,
    linkedin: data.linkedin?.trim() ? data.linkedin.trim() : null,
    investor_type: data.investorType,
    stages: data.stages,
    ticket_size: data.ticketSize,
    sectors: data.sectors,
    geographies: data.geographies,
    engagement_intent: data.engagementIntent,
    thesis: data.thesis,
    timeline: data.timeline ?? null,
    referred_by: data.referredBy.trim() ? data.referredBy.trim() : null,
    message: data.message.trim() ? data.message.trim() : null,
    consent: data.consent,
    comms_opt_in: data.commsOptIn,
    locale,
    source_path: `/${locale}/apply`,
    consent_version: CONSENT_VERSION,
  };
}
