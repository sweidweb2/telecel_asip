/**
 * Initials for startup logo placeholder (1–2 letters from the name).
 */
export function startupInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "?";
  if (parts.length === 1) {
    return parts[0]!.slice(0, 2).toUpperCase();
  }

  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

/**
 * ASIP spectrum accent per cohort, keyed by its (first) year so every
 * cohort keeps the same colour across cards, chips and filters.
 * Classes are literal so Tailwind can see them.
 */
const COHORT_ACCENTS = [
  { bar: "bg-brand", chip: "bg-brand-strong text-white" },
  // Chips carry 12px white labels: teal uses brand-strong and magenta darkens toward ink to clear AA.
  { bar: "bg-asip-magenta", chip: "bg-[color-mix(in_srgb,var(--asip-magenta)_85%,var(--asip-ink))] text-white" },
  { bar: "bg-asip-coral", chip: "bg-asip-coral text-white" },
  { bar: "bg-asip-mint", chip: "bg-asip-mint text-asip-ink" },
  { bar: "bg-asip-ink", chip: "bg-asip-ink text-white" },
] as const;

export type CohortAccent = (typeof COHORT_ACCENTS)[number];

export function cohortAccent(cohort: string | null): CohortAccent {
  const year = cohort ? /\d{4}/.exec(cohort)?.[0] : undefined;
  const key = year
    ? Number(year)
    : [...(cohort ?? "")].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return COHORT_ACCENTS[key % COHORT_ACCENTS.length]!;
}

/** Localised country name from an ISO alpha-2 code; falls back to the code. */
export function countryDisplayName(
  code: string | null,
  locale: "en" | "fr",
): string | null {
  if (!code) return null;
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** Extract YYYY from a Postgres `date` (YYYY-MM-DD) or ISO string. */
export function foundedYearFromDate(value: string | null): string | null {
  if (!value) return null;
  const match = /^(\d{4})/.exec(value.trim());
  return match?.[1] ?? null;
}

/**
 * Format a Postgres `date` (YYYY-MM-DD) without UTC timezone shift.
 */
export function formatFoundedDate(
  value: string,
  locale: "en" | "fr" = "en",
): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return value;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Public founding year only. Most records hold a year with a placeholder
 * "-01-01" day, so a full date ("Jan 1, 2019") would state a fact we do not
 * have (Text Pack §08 / §16: accurate facts only).
 */
export function formatFoundedYear(value: string | null | undefined): string | null {
  const match = /^(\d{4})/.exec(value?.trim() ?? "");
  return match ? match[1]! : null;
}

export type ProfileFactLabels = {
  founded: string;
  sector: string;
  country: string;
  cohort: string;
  location: string;
  category: string;
};

export type ProfileFactInput = {
  founded_at: string | null;
  sector: string | null;
  country_code: string | null;
  cohort: string | null;
  industry?: string | null;
  category?: string | null;
  location?: string | null;
};

function sameValue(a: string, b: string): boolean {
  const norm = (v: string) => v.trim().toLowerCase().replace(/[\s/&,-]+/g, " ");
  return norm(a) === norm(b);
}

/**
 * Profile fact list without repeats (Text Pack §08 card / profile model):
 * Founded (year) • Sector • Country (full name) • Cohort, then Location or
 * Category only when they add something the other facts do not already say.
 * "Industry" is folded into Sector, so the two are never shown side by side.
 */
export function profileFacts(
  input: ProfileFactInput,
  labels: ProfileFactLabels,
  locale: "en" | "fr",
): Array<{ label: string; value: string }> {
  const sector = input.sector?.trim() || input.industry?.trim() || null;
  const countryName = countryDisplayName(input.country_code, locale);
  const facts: Array<{ label: string; value: string }> = [];
  const shown: string[] = [];

  const push = (label: string, value: string | null | undefined) => {
    const v = value?.trim();
    if (!v) return;
    if (shown.some((existing) => sameValue(existing, v))) return;
    facts.push({ label, value: v });
    shown.push(v);
  };

  push(labels.founded, formatFoundedYear(input.founded_at));
  push(labels.sector, sector);
  push(labels.country, countryName);
  push(labels.cohort, input.cohort);

  const location = input.location?.trim();
  const locationIsCountry =
    !!location &&
    ((input.country_code && sameValue(location, input.country_code)) ||
      (countryName && sameValue(location, countryName)));
  if (!locationIsCountry) push(labels.location, location);

  const category = input.category?.trim();
  const industry = input.industry?.trim();
  if (category && !(industry && sameValue(category, industry))) {
    push(labels.category, category);
  }

  return facts;
}

