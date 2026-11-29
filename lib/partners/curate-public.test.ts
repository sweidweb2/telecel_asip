import { describe, expect, it } from "vitest";

import {
  curatePublicPartners,
  ecosystemPartnersSentence,
} from "@/lib/partners/curate-public";

/** Shape of the live `partners_public` rows (29 Nov 2026 snapshot). */
const LIVE = [
  { name: "Accelerator²", org: null, link: null },
  { name: "ASIP", org: "Telecel Group", link: null },
  { name: "AWS", org: "Amazon Web Services", link: "https://aws.amazon.com" },
  { name: "Cloudworx", org: null, link: null },
  { name: "DER/FJ", org: "Delegation for Youth and Women's Entrepreneurship", link: "https://der.sn/" },
  { name: "D-Hub", org: "DER/FJ", link: "https://der.sn/" },
  { name: "Firstbase", org: null, link: "https://www.firstbase.io" },
  { name: "FMO Ventures", org: "FMO", link: "https://www.fmo.nl" },
  { name: "Google Cloud", org: "Google", link: "https://cloud.google.com" },
  { name: "Startupbootcamp AfriTech", org: null, link: "https://sbcafritech.com/" },
  { name: "VC4A", org: null, link: "https://vc4a.com" },
];

describe("curatePublicPartners", () => {
  const curated = curatePublicPartners(LIVE);
  const names = curated.map((p) => p.name);

  it("drops ASIP listing itself and held-back partners", () => {
    expect(names).not.toContain("ASIP");
    expect(names).not.toContain("Startupbootcamp AfriTech");
  });

  it("never shows two entries linking to the same website", () => {
    const dhub = curated.find((p) => p.name === "D-Hub");
    const derfj = curated.find((p) => p.name === "DER/FJ");
    expect(derfj?.link).toBe("https://der.sn/");
    expect(dhub?.link).toBeNull();

    const links = curated.map((p) => p.link).filter(Boolean);
    expect(new Set(links).size).toBe(links.length);
  });

  it("treats www / trailing slash variants as the same site", () => {
    const out = curatePublicPartners([
      { name: "A", org: null, link: "https://www.example.org/" },
      { name: "B", org: null, link: "https://example.org" },
    ]);
    expect(out[1]?.link).toBeNull();
  });

  it("keeps order and leaves complete partners untouched", () => {
    expect(names).toEqual([
      "Accelerator²",
      "AWS",
      "Cloudworx",
      "DER/FJ",
      "D-Hub",
      "Firstbase",
      "FMO Ventures",
      "Google Cloud",
      "VC4A",
    ]);
  });

  it("drops rows with no name and Telecel Group itself", () => {
    expect(
      curatePublicPartners([
        { name: "", org: null, link: null },
        { name: "Telecel Group", org: null, link: null },
        { name: "  ", org: null, link: null },
      ]),
    ).toEqual([]);
  });
});

describe("ecosystemPartnersSentence", () => {
  it("names only partners that are actually listed, in pack order", () => {
    const visible = curatePublicPartners(LIVE);
    expect(ecosystemPartnersSentence("en", visible)).toBe(
      "ASIP has worked with ecosystem partners including AWS, Google, FMO and VC4A.",
    );
    expect(ecosystemPartnersSentence("fr", visible)).toBe(
      "ASIP a travaillé avec des partenaires de l’écosystème, dont AWS, Google, FMO et VC4A.",
    );
  });

  it("never mentions Microsoft, IBM or the United Nations without an entry", () => {
    const line = ecosystemPartnersSentence("en", curatePublicPartners(LIVE));
    expect(line).not.toMatch(/Microsoft|IBM|United Nations/);
  });

  it("adds them automatically once they are published", () => {
    const line = ecosystemPartnersSentence("en", [
      { name: "Microsoft for Startups", org: "Microsoft" },
      { name: "UNDP Accelerator Lab", org: "United Nations" },
    ]);
    expect(line).toBe(
      "ASIP has worked with ecosystem partners including Microsoft and the United Nations.",
    );
  });

  it("returns an empty string (sentence hidden) when none are listed", () => {
    expect(ecosystemPartnersSentence("en", [])).toBe("");
    expect(
      ecosystemPartnersSentence("en", [{ name: "Cloudworx", org: null }]),
    ).toBe("");
  });
});
