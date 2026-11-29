import type { Locale } from "@/constants/locales";
import { isStaffRole, roleHomePath } from "@/lib/auth/role-landing";
import { intakeCtaFor, type IntakeCta } from "@/lib/marketing/intake-cta";
import type { CurrentUserProfile } from "@/types/profile";

export type PrimaryCta = {
  href: string;
  label: string;
};

/**
 * Server-side audience. Visitors never sign in, so everyone who is not
 * staff is a guest. Founder / investor personalisation is client-side
 * (see `lib/audience/audience-storage.ts`).
 */
export type MarketingAudience = "guest" | "staff";

type ProfileSlice = Pick<CurrentUserProfile, "role" | "type"> | null;

const LABELS = {
  en: {
    dashboard: "Dashboard",
    admin: "Admin",
  },
  fr: {
    dashboard: "Tableau de bord",
    admin: "Admin",
  },
} as const;

export function marketingAudienceFor(profile: ProfileSlice): MarketingAudience {
  if (!profile) return "guest";
  return isStaffRole(profile.role) ? "staff" : "guest";
}

/**
 * Staff shell link for the account menu — never the marketing chrome CTA.
 */
export function portalCtaFor(
  profile: ProfileSlice,
  locale: Locale,
): PrimaryCta | null {
  if (!profile) return null;
  const copy = LABELS[locale];
  if (profile.role === "admin") {
    return { href: roleHomePath("admin", locale), label: copy.admin };
  }
  if (profile.role === "editor") {
    return { href: roleHomePath("editor", locale), label: copy.dashboard };
  }
  return null;
}

/**
 * Primary marketing CTA for chrome + page heroes. Same for every visitor:
 * "Register interest" while applications are closed (the pack default),
 * "Apply to ASIP" only when staff open applications in Settings.
 */
export function rolePrimaryCtaFor(options: {
  locale: Locale;
  openApplications: boolean;
  profile?: ProfileSlice;
}): PrimaryCta {
  const intake = intakeCtaFor(options.locale, options.openApplications);
  return { href: intake.href, label: intake.label };
}

/** Intake-shaped CTA for pages that still expect {@link IntakeCta}. */
export function roleIntakeCtaFor(options: {
  locale: Locale;
  openApplications: boolean;
  profile?: ProfileSlice;
}): IntakeCta {
  return intakeCtaFor(options.locale, options.openApplications);
}
