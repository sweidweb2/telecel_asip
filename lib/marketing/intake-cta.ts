import type { Locale } from "@/constants/locales";
import type { PublicPageSlug } from "@/constants/public-pages";
import { publicPath } from "@/constants/routes";

export type IntakeCta = {
  slug: Extract<PublicPageSlug, "apply" | "register-interest">;
  label: string;
  href: string;
};

const LABELS = {
  en: {
    closed: "Register interest",
    open: "Apply to ASIP",
  },
  fr: {
    closed: "Manifester votre intérêt",
    open: "Postuler à ASIP",
  },
} as const;

/** `?as=` on the intake page picks the Founder or Investor form tab. */
export const INTAKE_AUDIENCE_PARAM = "as";

/** Intake link that opens on the Founder or Investor form, e.g. `/en/register-interest?as=investor`. */
export function intakeHrefFor(
  intake: Pick<IntakeCta, "href">,
  role: "founder" | "investor",
): string {
  return `${intake.href}?${INTAKE_AUDIENCE_PARAM}=${role}`;
}

/**
 * Primary public intake CTA from `site_settings.open_applications`.
 * Both `/register-interest` and `/apply` stay live; this only picks which
 * one marketing chrome and page CTAs promote.
 */
export function intakeCtaFor(
  locale: Locale,
  openApplications: boolean,
): IntakeCta {
  const slug = openApplications ? "apply" : "register-interest";
  const label = openApplications
    ? LABELS[locale].open
    : LABELS[locale].closed;

  return {
    slug,
    label,
    href: publicPath(locale, slug),
  };
}
