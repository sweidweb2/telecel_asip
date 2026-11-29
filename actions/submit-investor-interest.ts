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
  investorInterestSchemaFor,
  type InvestorInterestInput,
} from "@/validations/investor-interest";

export type SubmitInvestorInterestResult = PublicIntakeResult;

const resource = getAdminResource("investorInterests");
const CONSENT_VERSION = "2026-11-10";

const MESSAGES = {
  en: {
    ...PUBLIC_SUBMIT_GUARD_COPY.en,
    success: "Thank you - your investor interest has been registered.",
    updated: "Thanks, we've updated your details.",
    applicationsGate:
      "Engagement is open. Submit the full investor engagement form instead.",
  },
  fr: {
    ...PUBLIC_SUBMIT_GUARD_COPY.fr,
    success: "Merci - votre intérêt d’investisseur a bien été enregistré.",
    updated: "Merci, nous avons mis à jour vos informations.",
    applicationsGate:
      "Les engagements sont ouverts. Envoyez le formulaire d’engagement investisseur complet.",
  },
} as const;

/** Public — no account. One entry per email + organisation; resubmits update it. */
export async function submitInvestorInterest(
  input: InvestorInterestInput,
  signals?: IntakeBotSignals,
): Promise<SubmitInvestorInterestResult> {
  return runPublicIntakeSubmit({
    input,
    signals,
    messages: MESSAGES,
    applicationsMustBeOpen: false,
    rateLimitPrefix: "investor-interest",
    parse: ({ input: values, locale }) =>
      investorInterestSchemaFor(locale).safeParse(values),
    insert: ({ admin, data, locale }) =>
      admin.from("investor_interests").insert(rowFor(data, locale)),
    updateExisting: ({ admin, data, locale }) =>
      admin
        .from("investor_interests")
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

function rowFor(data: InvestorInterestInput, locale: "en" | "fr") {
  return {
    full_name: data.fullName,
    email: data.email,
    phone: data.phone.trim() ? data.phone.trim() : null,
    organization: data.organization,
    job_title: data.jobTitle.trim() ? data.jobTitle.trim() : null,
    linkedin: data.linkedin?.trim() ? data.linkedin.trim() : null,
    investor_type: data.investorType,
    focus_note: data.focusNote.trim() ? data.focusNote.trim() : null,
    consent: data.consent,
    comms_opt_in: data.commsOptIn,
    locale,
    source_path: `/${locale}/register-interest`,
    consent_version: CONSENT_VERSION,
  };
}
