import type { StartupPublicListItem } from "@/types/startup";

/** "FinTech / RetailTech" → ["fintech", "retailtech"]. */
function sectorTokens(sector: string | null): string[] {
  return (sector ?? "")
    .split("/")
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
}

/** Small stable hash so ties break differently per profile but never per request. */
function stableHash(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

type RelatedBase = Pick<StartupPublicListItem, "slug" | "sector" | "country_code" | "cohort">;

function relatedScore(base: RelatedBase, other: StartupPublicListItem): number {
  const baseSectors = sectorTokens(base.sector);
  const sharedSector = sectorTokens(other.sector).some((token) =>
    baseSectors.includes(token),
  );
  let score = 0;
  if (sharedSector) score += 4;
  if (base.country_code && base.country_code === other.country_code) score += 2;
  if (base.cohort && base.cohort === other.cohort) score += 1;
  return score;
}

/**
 * Pick related startups for a profile: same sector first, then same country,
 * then same cohort. Ties break by a hash of both slugs so each profile gets a
 * different, stable set instead of everyone seeing the same newest three.
 */
export function pickRelatedStartups(
  base: RelatedBase,
  candidates: StartupPublicListItem[],
  limit: number,
): StartupPublicListItem[] {
  return candidates
    .filter((item) => item.slug !== base.slug)
    .map((item) => ({
      item,
      score: relatedScore(base, item),
      tie: stableHash(`${base.slug}:${item.slug}`),
    }))
    .sort((a, b) => b.score - a.score || a.tie - b.tie)
    .slice(0, limit)
    .map(({ item }) => item);
}
