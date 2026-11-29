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
  applicationSchemaFor,
  type ApplicationInput,
} from "@/validations/application";

export type SubmitApplicationResult = PublicIntakeResult;

const resource = getAdminResource("applications");

const MESSAGES = {
  en: {
    ...PUBLIC_SUBMIT_GUARD_COPY.en,
    success: "Thank you - your application has been submitted.",
    updated: "Thanks, we've updated your application.",
    applicationsGate:
      "Applications are closed. Register your interest to hear when the next chapter opens.",
  },
  fr: {
    ...PUBLIC_SUBMIT_GUARD_COPY.fr,
    success: "Merci - votre candidature a bien été envoyée.",
    updated: "Merci, nous avons mis à jour votre candidature.",
    applicationsGate:
      "Les candidatures sont fermées. Manifestez votre intérêt pour être informé de l’ouverture du prochain chapitre.",
  },
} as const;

/** Public — no account. One application per email + startup; resubmits update it. */
export async function submitApplication(
  input: ApplicationInput,
  signals?: IntakeBotSignals,
): Promise<SubmitApplicationResult> {
  return runPublicIntakeSubmit({
    input,
    signals,
    messages: MESSAGES,
    applicationsMustBeOpen: true,
    rateLimitPrefix: "application",
    parse: ({ input: values, locale }) =>
      applicationSchemaFor(locale).safeParse(values),
    insert: ({ admin, data }) =>
      admin.from("applications").insert(rowFor(data)),
    updateExisting: ({ admin, data }) =>
      admin
        .from("applications")
        .update(
          { ...rowFor(data), inbox_status: "unread" },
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

function rowFor(data: ApplicationInput) {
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
    problem_product: data.problemProduct,
    traction: data.traction,
    programme_fit: data.programmeFit,
    consent: data.consent,
    comms_opt_in: data.commsOptIn,
  };
}
