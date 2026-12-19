// Relative imports only: this module is loaded by `next.config.ts`, which does
// not resolve the `@/*` tsconfig alias.
import { LOCALES } from "./locales";

/**
 * Founder-page slugs retired when a startup was renamed, mapped to the slug it
 * uses now. Old links (shared, indexed, bookmarked) 301 to the new page.
 *
 * When a startup's slug changes in the CMS, add the old → new pair here.
 */
export const STARTUP_SLUG_REDIRECTS: Readonly<Record<string, string>> = {
  "ags-tribe-herconomy": "herconomy",
  "powerstove-energy": "powerstove",
  parkwell: "justparkwell",
  "safetrack-cognx": "safetrack",
  "10mg-pharma": "10mg-health",
};

/** Expands {@link STARTUP_SLUG_REDIRECTS} into `next.config.ts` 301 rules. */
export function startupSlugRedirectRules() {
  const localeMatcher = LOCALES.join("|");

  return Object.entries(STARTUP_SLUG_REDIRECTS).map(([from, to]) => ({
    source: `/:locale(${localeMatcher})/founders/${from}`,
    destination: `/:locale/founders/${to}`,
    statusCode: 301 as const,
  }));
}
