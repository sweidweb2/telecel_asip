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
  interestRegistrationSchemaFor,
  type InterestRegistrationInput,
} from "@/validations/interest-registration";

export type SubmitInterestRegistrationResult = PublicIntakeResult;

const resource = getAdminResource("registrations");
const REGISTER_INTEREST_CONSENT_VERSION = "2026-09-17";

const MESSAGES = {
  en: {
    ...PUBLIC_SUBMIT_GUARD_COPY.en,
    success: "Thank you - your interest has been registered.",
    updated: "Thanks, we've updated your details.",
    applicationsGate:
      "Applications are open. Submit an official application instead of registering interest.",
  },
  fr: {
    ...PUBLIC_SUBMIT_GUARD_COPY.fr,
    success: "Merci - votre intérêt a bien été enregistré.",
    updated: "Merci, nous avons mis à jour vos informations.",
    applicationsGate:
      "Les candidatures sont ouvertes. Envoyez une candidature officielle plutôt que de manifester votre intérêt.",
  },
} as const;

/** Public — no account. One entry per email + startup; resubmits update it. */
export async function submitInterestRegistration(
  input: InterestRegistrationInput,
  signals?: IntakeBotSignals,
): Promise<SubmitInterestRegistrationResult> {
  return runPublicIntakeSubmit({
    input,
    signals,
    messages: MESSAGES,
    applicationsMustBeOpen: false,
    rateLimitPrefix: "register-interest",
    parse: ({ input: values, locale }) =>
      interestRegistrationSchemaFor(locale).safeParse(values),
    insert: ({ admin, data, locale }) =>
      admin.from("interest_registrations").insert({
        ...rowFor(data),
        locale,
        source_path: `/${locale}/register-interest`,
        consent_version: REGISTER_INTEREST_CONSENT_VERSION,
      }),
    updateExisting: ({ admin, data, locale }) =>
      admin
        .from("interest_registrations")
        .update(
          {
            ...rowFor(data),
            locale,
            source_path: `/${locale}/register-interest`,
            consent_version: REGISTER_INTEREST_CONSENT_VERSION,
            // Resubmission is new information — put it back in the inbox.
            inbox_status: "unread",
          },
          { count: "exact" },
        )
        .ilike("email", escapeIlikePattern(data.email))
        .ilike("company_name", escapeIlikePattern(data.companyName)),
    refresh: () =>
      refreshAdminResource({
        listPath: resource.listPath,
        cacheTags: resource.cacheTags,
        bustNavCounts: false,
      }),
  });
}

function rowFor(data: InterestRegistrationInput) {
  return {
    full_name: data.fullName,
    founder_role: data.founderRole,
    email: data.email,
    phone: data.phone,
    country: data.country,
    linkedin: data.linkedin?.trim() ? data.linkedin.trim() : null,
    company_name: data.companyName,
    website: data.website?.trim() ? data.website.trim() : null,
    company_country: data.companyCountry,
    sector: data.sector,
    pitch: data.pitch?.trim() ? data.pitch.trim() : null,
    consent: data.consent,
    comms_opt_in: data.commsOptIn,
  };
}
