import { describe, expect, it } from "vitest";

import { CONTACT } from "@/constants/contact";
import { legalCopyFor } from "@/constants/legal-copy";

describe("legalCopyFor", () => {
  it("covers terms and privacy in both locales", () => {
    for (const locale of ["en", "fr"] as const) {
      const terms = legalCopyFor(locale, "terms");
      const privacy = legalCopyFor(locale, "privacy");
      expect(terms.title.length).toBeGreaterThan(0);
      expect(privacy.title.length).toBeGreaterThan(0);
      expect(terms.sections.length).toBeGreaterThan(2);
      expect(privacy.sections.length).toBeGreaterThan(2);
    }
  });

  it("keeps section counts aligned across locales", () => {
    expect(legalCopyFor("en", "terms").sections).toHaveLength(
      legalCopyFor("fr", "terms").sections.length,
    );
    expect(legalCopyFor("en", "privacy").sections).toHaveLength(
      legalCopyFor("fr", "privacy").sections.length,
    );
  });

  it("keeps the cookies anchor and contact details for the live product", () => {
    const privacy = legalCopyFor("en", "privacy");
    expect(privacy.sections.some((section) => section.id === "cookies")).toBe(
      true,
    );
    const blob = [
      ...legalCopyFor("en", "terms").sections.flatMap((s) => s.paragraphs),
      ...privacy.sections.flatMap((s) => s.paragraphs),
    ].join(" ");
    expect(blob).toContain(CONTACT.email);
    expect(blob).toContain("rate limit");
    expect(blob).toMatch(/signed in|sign in/i);
    expect(blob.toLowerCase()).not.toContain("draft");
    expect(blob.toLowerCase()).not.toContain("provisional");
  });

  function allText(locale: "en" | "fr") {
    return (["terms", "privacy"] as const)
      .flatMap((slug) => {
        const copy = legalCopyFor(locale, slug);
        return [
          copy.description,
          ...copy.sections.flatMap((s) => [s.title, ...s.paragraphs]),
        ];
      })
      .join(" ");
  }

  it("uses British English (Text Pack §03), keeping Program only in the ASIP name", () => {
    const text = allText("en").replaceAll(
      "Africa Startup Initiative Program",
      "",
    );
    expect(text).not.toMatch(
      /\b(program|programs|organization|organizations|authorized|unauthorized|anonymize|inquiry)\b/i,
    );
  });

  it("keeps operational / implementation language out of the public pages", () => {
    for (const locale of ["en", "fr"] as const) {
      const text = allText(locale);
      expect(text).not.toMatch(
        /\btables?\b|redirect|server|CRM|\bUI\b|\bCTAs?\b|admin tools|tableau de bord admin|réglage/i,
      );
      // No public accounts any more.
      expect(text).not.toMatch(/viewer/i);
    }
  });

  it("describes the investor forms and the hashed IP rate limit", () => {
    const text = allText("en");
    expect(text).toMatch(/Investor forms \(no account needed\)/);
    expect(text).toMatch(/one-way hash/);
  });
});
