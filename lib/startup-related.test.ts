import { describe, expect, it } from "vitest";

import { pickRelatedStartups } from "@/lib/startup-related";
import type { StartupPublicListItem } from "@/types/startup";

function startup(
  slug: string,
  over: Partial<StartupPublicListItem> = {},
): StartupPublicListItem {
  return {
    id: slug,
    name: slug,
    slug,
    logo_url: null,
    description: "",
    founded_at: null,
    cohort: null,
    country_code: null,
    sector: null,
    founder_names: [],
    cover_image_url: null,
    public_outcome: null,
    featured: false,
    image_focal_x: 50,
    image_focal_y: 50,
    ...over,
  };
}

describe("pickRelatedStartups", () => {
  const base = { slug: "a", sector: "FinTech / RetailTech", country_code: "SN", cohort: "ASIP 2022" };

  it("prefers shared sector, then country, then cohort, and excludes itself", () => {
    const pool = [
      startup("a", { sector: "FinTech" }),
      startup("cohort-only", { cohort: "ASIP 2022" }),
      startup("country-only", { country_code: "SN" }),
      startup("sector", { sector: "retailtech" }),
    ];
    expect(pickRelatedStartups(base, pool, 3).map((s) => s.slug)).toEqual([
      "sector",
      "country-only",
      "cohort-only",
    ]);
  });

  it("is deterministic and varies across profiles", () => {
    const pool = Array.from({ length: 20 }, (_, i) => startup(`s${i}`));
    const one = pickRelatedStartups({ ...base, slug: "x" }, pool, 3);
    expect(pickRelatedStartups({ ...base, slug: "x" }, pool, 3)).toEqual(one);
    const sets = new Set(
      ["p", "q", "r", "t"].map((slug) =>
        pickRelatedStartups({ ...base, slug }, pool, 3)
          .map((s) => s.slug)
          .join(","),
      ),
    );
    expect(sets.size).toBeGreaterThan(1);
  });
});
