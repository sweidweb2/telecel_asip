import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  investorSectorChips,
  PartnersInvestorSection,
} from "@/components/marketing/partners-investor-section";
import { homeV2CopyFor } from "@/constants/home-v2-copy";
import { partnersCopyFor } from "@/constants/partners-copy";
import { intakeCtaFor } from "@/lib/marketing/intake-cta";
import type { StartupPublicListItem } from "@/types/startup";

const startup = (i: number): StartupPublicListItem => ({
  id: `s${i}`,
  name: `Startup ${i}`,
  slug: `startup-${i}`,
  logo_url: null,
  description: "A one-line proposition for the card.",
  founded_at: null,
  cohort: null,
  country_code: "SN",
  sector: "FinTech",
  founder_names: [],
  cover_image_url: null,
  public_outcome: null,
  featured: i === 0,
  image_focal_x: 50,
  image_focal_y: 50,
});

const copy = partnersCopyFor("en").investors;

describe("PartnersInvestorSection", () => {
  const portfolio = {
    featured: Array.from({ length: 6 }, (_, i) => startup(i)),
    companies: 42,
    countries: ["NG", "SN"],
    sectors: ["FinTech", "Information Technology / HealthTech"],
  };

  it("answers the four investor questions under #investors", () => {
    const { container } = render(
      <PartnersInvestorSection
        locale="en"
        copy={copy}
        intake={intakeCtaFor("en", false)}
        portfolio={portfolio}
      />,
    );
    expect(container.querySelector("section#investors")).not.toBeNull();
    for (const title of [
      copy.quality.title,
      copy.markets.title,
      copy.activity.title,
      copy.engage.title,
    ]) {
      expect(screen.getByRole("heading", { level: 3, name: title })).toBeInTheDocument();
    }
    // Featured companies capped at four.
    expect(screen.getAllByText(/^Startup \d$/)).toHaveLength(4);
    // Final counts in the HTML, never an animated 0.
    // Approved figures: 40 companies and 2 scale-ups stay separate, never 42.
    expect(screen.getByText("40")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.queryByText("42")).not.toBeInTheDocument();
  });

  it("links markets and sectors to the filtered portfolio", () => {
    render(
      <PartnersInvestorSection
        locale="en"
        copy={copy}
        intake={intakeCtaFor("en", false)}
        portfolio={portfolio}
      />,
    );
    const markets = screen.getByRole("list", { name: copy.markets.marketsLabel });
    expect(within(markets).getByRole("link", { name: "Nigeria" })).toHaveAttribute(
      "href",
      "/en/founders?country=NG",
    );
    const sectors = screen.getByRole("list", { name: copy.markets.sectorsLabel });
    expect(within(sectors).getAllByRole("link")).toHaveLength(1);
  });

  it("gives investors a direct contact route to the investor form", () => {
    render(
      <PartnersInvestorSection
        locale="en"
        copy={copy}
        intake={intakeCtaFor("en", false)}
        portfolio={null}
      />,
    );
    expect(screen.getByRole("link", { name: copy.engage.cta })).toHaveAttribute(
      "href",
      "/en/register-interest?as=investor",
    );
    expect(screen.getByText(copy.guardrail)).toBeInTheDocument();
    // No portfolio data: data blocks hide, no zero counts.
    expect(screen.queryByRole("heading", { name: copy.quality.title })).toBeNull();
    expect(screen.queryByText("0")).toBeNull();
  });
});

describe("investorSectorChips", () => {
  it("drops combined CMS tags and empty values", () => {
    expect(investorSectorChips(["FinTech", "IT / HealthTech", " ", "AgriTech"])).toEqual([
      "FinTech",
      "AgriTech",
    ]);
  });
});

describe("homepage investor question tiles", () => {
  it("each tile opens a block that exists in the Partners investor section", () => {
    const { container } = render(
      <PartnersInvestorSection
        locale="en"
        copy={copy}
        intake={intakeCtaFor("en", false)}
        portfolio={{
          featured: [startup(0)],
          companies: 1,
          countries: ["SN"],
          sectors: ["FinTech"],
        }}
      />,
    );
    for (const locale of ["en", "fr"] as const) {
      for (const question of homeV2CopyFor(locale).investor.questions) {
        expect(container.querySelector(`#${question.hash}`), question.hash).not.toBeNull();
      }
    }
  });
});

describe("homepage investor route", () => {
  it("sends investors to the Partners investor section, not the general directory", () => {
    for (const locale of ["en", "fr"] as const) {
      const home = homeV2CopyFor(locale);
      expect(home.investor.primaryCta).toMatchObject({ slug: "partners", hash: "investors" });
      expect(home.closing.investorCta).toMatchObject({ slug: "partners", hash: "investors" });
    }
  });
});
