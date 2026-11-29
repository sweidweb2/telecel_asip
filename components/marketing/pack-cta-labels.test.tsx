import { describe, expect, it } from "vitest";

import { applyLabelsFor } from "@/components/marketing/apply-labels";
import { blogLabelsFor } from "@/components/marketing/blog-labels";
import { footerLabelsFor } from "@/components/layout/site-footer-labels";
import { navLabelsFor } from "@/components/layout/site-nav-labels";
import { audienceCopyFor } from "@/constants/audience-copy";
import { homeV2CopyFor } from "@/constants/home-v2-copy";
import { marketingCopyFor } from "@/constants/marketing-copy";
import { partnersCopyFor } from "@/constants/partners-copy";
import { programmeCopyFor } from "@/constants/programme-copy";
import { rolePrimaryCtaFor } from "@/lib/marketing/role-primary-cta";

/**
 * CTA labels locked by "ASIP Website Final Text Pack & Sitemap v2.0"
 * (sections 04-13 and the implementation map in section 17).
 */
describe("Text Pack v2 CTA labels (EN)", () => {
  const home = homeV2CopyFor("en");

  it("home modules", () => {
    expect([home.hero.founder.label, home.hero.investor.label]).toEqual([
      "I’m a Founder",
      "I’m an Investor",
    ]);
    expect([home.ai.founderCta.label, home.ai.investorCta.label]).toEqual([
      "Explore the AI Next Cohort",
      "See 2026 activity",
    ]);
    expect(home.founder.cta.label).toBe("Explore the founder journey");
    expect([
      home.investor.primaryCta.label,
      home.investor.secondaryCta.label,
    ]).toEqual(["Explore the portfolio", "View current activity"]);
    expect(home.stories.cta.label).toBe("Meet the founders");
    expect(home.map.cta.label).toBe("Explore the map");
    expect(home.ecosystem.cta.label).toBe("See the ecosystem");
    expect(home.closing.investorCta.label).toBe("Explore the portfolio");
  });

  it("founder status default state uses Register interest", () => {
    expect(
      rolePrimaryCtaFor({ locale: "en", openApplications: false }).label,
    ).toBe("Register interest");
    expect(applyLabelsFor("en", "register").submitLabel).toBe(
      "Register interest",
    );
  });

  it("page heroes", () => {
    expect(marketingCopyFor("en", "about").cta?.label).toBe(
      "Explore the journey",
    );
    expect(marketingCopyFor("en", "founders").cta?.label).toBe(
      "Explore the portfolio",
    );
    const programme = programmeCopyFor("en");
    expect([
      programme.hero.primaryCta.label,
      programme.hero.secondaryCta.label,
    ]).toEqual(["Register interest", "Explore founders"]);
    const partners = partnersCopyFor("en");
    expect([partners.hero.portfolioCta.label, partners.hero.cta.label]).toEqual(
      ["Explore the portfolio", "Discuss collaboration"],
    );
    expect([
      partners.proposition.primaryCta.label,
      partners.proposition.secondaryCta.label,
    ]).toEqual(["View founder portfolio", "See current activity"]);
    expect(blogLabelsFor("en").exploreLabel).toBe("Explore insights");
  });

  it("navigation uses programme, never the US spelling", () => {
    const labels = navLabelsFor("en").items.map((item) => item.label);
    expect(labels).toContain("Programme");
    expect(labels).not.toContain("Program");
    const footer = footerLabelsFor("en", false);
    expect(footer.programmeHeading).toBe("Programme");
  });

  it("audience chooser mirrors the hero labels", () => {
    const audience = audienceCopyFor("en");
    expect(audience.founder.label).toBe(home.hero.founder.label);
    expect(audience.investor.label).toBe(home.hero.investor.label);
  });
});

describe("Footer link list matches the pack in both locales", () => {
  it("includes Partners in EN and FR", () => {
    for (const locale of ["en", "fr"] as const) {
      const footer = footerLabelsFor(locale, false);
      expect(footer.explore.map((link) => link.href)).toContain(
        `/${locale}/partners`,
      );
    }
  });
});
