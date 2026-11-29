import { describe, expect, it } from "vitest";

import { formatFoundedYear, profileFacts } from "@/lib/startup-display";

const LABELS = {
  founded: "Founded",
  sector: "Sector",
  country: "Country",
  cohort: "Cohort",
  location: "Location",
  category: "Category",
};

describe("formatFoundedYear", () => {
  it("shows the year only, never a placeholder day", () => {
    expect(formatFoundedYear("2019-01-01")).toBe("2019");
    expect(formatFoundedYear("2021-06-15")).toBe("2021");
    expect(formatFoundedYear(null)).toBeNull();
    expect(formatFoundedYear("")).toBeNull();
    expect(formatFoundedYear("unknown")).toBeNull();
  });
});

describe("profileFacts", () => {
  it("never repeats Industry and Sector, or Location and Country", () => {
    const facts = profileFacts(
      {
        founded_at: "2019-01-01",
        sector: "FinTech",
        industry: "Fintech",
        country_code: "NG",
        location: "Nigeria",
        cohort: "ASIP 2022",
        category: "FinTech",
      },
      LABELS,
      "en",
    );

    expect(facts).toEqual([
      { label: "Founded", value: "2019" },
      { label: "Sector", value: "FinTech" },
      { label: "Country", value: "Nigeria" },
      { label: "Cohort", value: "ASIP 2022" },
    ]);
  });

  it("treats a location equal to the country code as a repeat", () => {
    const facts = profileFacts(
      { founded_at: null, sector: "HealthTech", country_code: "KE", location: "ke", cohort: null },
      LABELS,
      "en",
    );
    expect(facts.map((f) => f.label)).toEqual(["Sector", "Country"]);
  });

  it("keeps a location that adds detail (a city)", () => {
    const facts = profileFacts(
      { founded_at: null, sector: "AgriTech", country_code: "SN", location: "Dakar", cohort: null },
      LABELS,
      "en",
    );
    expect(facts).toContainEqual({ label: "Location", value: "Dakar" });
  });

  it("uses industry as the sector when sector is empty, shown once", () => {
    const facts = profileFacts(
      { founded_at: null, sector: null, industry: "EdTech", country_code: null, cohort: null },
      LABELS,
      "en",
    );
    expect(facts).toEqual([{ label: "Sector", value: "EdTech" }]);
  });

  it("shows a distinct category, but not one that repeats the industry", () => {
    const distinct = profileFacts(
      { founded_at: null, sector: "FinTech", industry: "Payments", category: "B2B SaaS", country_code: null, cohort: null },
      LABELS,
      "en",
    );
    expect(distinct).toContainEqual({ label: "Category", value: "B2B SaaS" });

    const repeat = profileFacts(
      { founded_at: null, sector: "FinTech", industry: "Payments", category: "payments", country_code: null, cohort: null },
      LABELS,
      "en",
    );
    expect(repeat.map((f) => f.label)).not.toContain("Category");
  });

  it("localises the country name", () => {
    const facts = profileFacts(
      { founded_at: null, sector: null, country_code: "CI", cohort: null },
      LABELS,
      "fr",
    );
    expect(facts[0]?.value).toMatch(/Côte d.Ivoire/);
  });
});
