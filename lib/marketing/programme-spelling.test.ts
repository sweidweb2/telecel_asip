import { describe, expect, it } from "vitest";

import {
  publicSources,
  toProgrammeSpelling,
} from "@/lib/marketing/programme-spelling";

describe("toProgrammeSpelling", () => {
  it("uses British programme in running copy and tags", () => {
    expect(toProgrammeSpelling("in-person program support")).toBe(
      "in-person programme support",
    );
    expect(toProgrammeSpelling("Program Updates")).toBe("Programme Updates");
    expect(toProgrammeSpelling("ASIP Accelerator Cohort 1 | Program History | ASIP")).toBe(
      "ASIP Accelerator Cohort 1 | Programme History | ASIP",
    );
    expect(toProgrammeSpelling("<h2>Building program connections</h2>")).toBe(
      "<h2>Building programme connections</h2>",
    );
  });

  it("uses curly apostrophes inside words only", () => {
    expect(toProgrammeSpelling("ASIP's fourth cohort and Africa's markets")).toBe(
      "ASIP’s fourth cohort and Africa’s markets",
    );
    expect(toProgrammeSpelling("<a href='/x'>link</a>")).toBe("<a href='/x'>link</a>");
  });

  it("uses British towards", () => {
    expect(toProgrammeSpelling("a step toward everyday food buying")).toBe(
      "a step towards everyday food buying",
    );
    expect(toProgrammeSpelling("already towards")).toBe("already towards");
  });

  it("keeps the ASIP name, the Telecel lock-up and existing programme", () => {
    expect(toProgrammeSpelling("Africa Startup Initiative Program")).toBe(
      "Africa Startup Initiative Program",
    );
    expect(toProgrammeSpelling("A Telecel Group Program")).toBe("A Telecel Group Program");
    expect(toProgrammeSpelling("the programme")).toBe("the programme");
    expect(toProgrammeSpelling("programmatic")).toBe("programmatic");
    expect(toProgrammeSpelling(null)).toBeNull();
  });
});

describe("publicSources", () => {
  it("shows web links only, never internal working paths", () => {
    expect(
      publicSources([
        "Docs/[05] Guy Data/01 Program History & Milestones/ASIP DD Booklet C4.pdf",
        "https://example.org/report",
        " ",
      ]),
    ).toEqual(["https://example.org/report"]);
    expect(publicSources(null)).toEqual([]);
  });
});
