import { describe, expect, it } from "vitest";

import { marketingCopyFor } from "@/constants/marketing-copy";

describe("FAQ marketing copy", () => {
  it("keeps bilingual FAQ tabs aligned", () => {
    const en = marketingCopyFor("en", "faq");
    const fr = marketingCopyFor("fr", "faq");
    const enTabs = en.tabs ?? [];
    const frTabs = fr.tabs ?? [];

    expect(enTabs.length).toBeGreaterThan(0);
    expect(enTabs.map((tab) => tab.id)).toEqual(frTabs.map((tab) => tab.id));
    expect(enTabs[0]?.items.length).toBeGreaterThan(0);
    expect(frTabs[0]?.items[0]?.title.length).toBeGreaterThan(0);
  });

  it("has exactly the 11 Text Pack §13 questions, each once in the cards and once in the tabs", () => {
    const PACK_QUESTIONS = [
      "What is ASIP?",
      "What is “Building the AI Advantage”?",
      "Who can apply?",
      "Are applications open?",
      "Does ASIP invest in every startup?",
      "Is the programme virtual or in person?",
      "Which sectors does ASIP support?",
      "What does Telecel Group contribute?",
      "Can investors access the portfolio?",
      "How can organisations work with ASIP?",
      "How is impact verified?",
    ];
    const en = marketingCopyFor("en", "faq");
    expect(en.cards.map((card) => card.title)).toEqual(PACK_QUESTIONS);

    const tabTitles = (en.tabs ?? []).flatMap((tab) =>
      tab.items.map((item) => item.title),
    );
    expect([...tabTitles].sort()).toEqual([...PACK_QUESTIONS].sort());

    const fr = marketingCopyFor("fr", "faq");
    expect(fr.cards).toHaveLength(11);
    expect(new Set(fr.cards.map((card) => card.title)).size).toBe(11);
  });

  it("uses the pack's final answers with British spelling", () => {
    const en = marketingCopyFor("en", "faq");
    const answer = (title: string) =>
      en.cards.find((card) => card.title === title)?.description;
    expect(answer("What is “Building the AI Advantage”?")).toMatch(
      /^It is the 2026 programme direction/,
    );
    expect(answer("What does Telecel Group contribute?")).toMatch(
      /^Telecel Group provides programme backing/,
    );
    expect(answer("How can organisations work with ASIP?")).toMatch(
      /^Organisations can contribute/,
    );
    expect(answer("How is impact verified?")).toBe(
      "Material public claims are reviewed against a named source, reporting period and owner before publication. Metrics that cannot be substantiated are not published.",
    );
    const all = en.cards.map((c) => `${c.title} ${c.description}`).join(" ")
      .replaceAll("Africa Startup Initiative Program", "");
    expect(all).not.toMatch(/\b(program|organization|organizations)\b/i);
  });

  it("mentions Register Interest when applications may be closed", () => {
    const en = marketingCopyFor("en", "faq");
    const text = en.cards
      .map((item) => `${item.title} ${item.description}`)
      .join(" ");
    expect(text).toMatch(/register your interest/i);
    // No internal implementation language ("navbar", "redirects") in public answers.
    expect(text).not.toMatch(/navbar|redirect/i);
  });
});
