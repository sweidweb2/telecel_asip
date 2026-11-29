import { render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { HomeImpactYearsSection } from "@/components/marketing/home-impact-years-section";
import { homeV2CopyFor } from "@/constants/home-v2-copy";
import { programmeCopyFor } from "@/constants/programme-copy";

/** Guy points 1–2 / Text Pack v2 homepage modules 01–09, in source order. */
describe("homepage module order", () => {
  it("puts the 2026 AI Advantage right after the hero and Impact after the stories", () => {
    const source = readFileSync(
      join(process.cwd(), "components/marketing/home-page-content.tsx"),
      "utf8",
    );
    const at = (tag: string) => {
      const index = source.indexOf(`<${tag}`);
      expect(index, tag).toBeGreaterThan(-1);
      return index;
    };
    const order = [
      "HomeHero",
      "HomeAiAdvantageSection",
      "HomeProofStrip",
      "HomePathwaysSection",
      "HomeFounderStoriesSection",
      "HomeImpactYearsSection",
      "HomeAfricaMap",
      "HomeEcosystemValueSection",
      "HomeClosingSection",
    ].map(at);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it("gives the Impact band its pack CTA", () => {
    render(
      <HomeImpactYearsSection locale="en" copy={homeV2CopyFor("en").impact} metrics={[]} />,
    );
    expect(screen.getByRole("link", { name: "See the impact" })).toHaveAttribute(
      "href",
      "/en/impact",
    );
  });
});

describe("pack wording", () => {
  it("uses the exact Module 02 AI sentence and no team-written support copy", () => {
    const ai = homeV2CopyFor("en").ai;
    expect(ai.description).toBe(
      "The next ASIP chapter focuses on founders applying AI to real business problems, using it to build better products, improve productivity and create measurable advantage in African markets.",
    );
    expect(ai.support).toBe("");
    expect(JSON.stringify(ai)).not.toMatch(/recognize|AI Advantage in Action/);
  });

  it("hero buttons read I’m a Founder / I’m an Investor in both locales", () => {
    expect(homeV2CopyFor("en").hero.founder.label).toBe("I’m a Founder");
    expect(homeV2CopyFor("en").hero.investor.label).toBe("I’m an Investor");
    expect(homeV2CopyFor("fr").hero.founder.label).not.toMatch(/^Startup$/i);
  });

  it("uses the pack's six general eligibility bullets verbatim", () => {
    expect(programmeCopyFor("en").eligibility.items).toEqual([
      "African-founded, Africa-focused or solving a material challenge in African markets.",
      "Technology-led product, platform or business model with credible potential to scale.",
      "Committed founding team with relevant insight and the ability to execute.",
      "Evidence of a real market need. Traction requirements may vary by cohort.",
      "Clear potential for commercial, social or economic value.",
      "Ability to participate fully in the published programme format and timetable.",
    ]);
    expect(programmeCopyFor("fr").eligibility.items).toHaveLength(6);
  });
});
