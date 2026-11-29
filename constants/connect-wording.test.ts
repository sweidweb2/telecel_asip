import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { homeV2CopyFor } from "@/constants/home-v2-copy";

/**
 * Guy point 3 / Text Pack checklist: "connect", "connected" and "connecting"
 * are not used as generic filler. "Connecting Energies" stays as the brand
 * line, and "connectivity" (a sector name) is fine.
 */
const FILLER = /connect(?!ivity)/i;

function strings(value: unknown, key = ""): string[] {
  if (typeof value === "string") {
    return [value.replace(/Connecting Energies/g, "")];
  }
  if (Array.isArray(value)) return value.flatMap((item) => strings(item, key));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => strings(v, k));
  }
  return [];
}

function seed(name: string): unknown {
  return JSON.parse(
    readFileSync(join(process.cwd(), "data/seed/cms", name), "utf8"),
  );
}

describe("no generic connect wording", () => {
  it.each(["en", "fr"] as const)("homepage copy (%s)", (locale) => {
    const offenders = strings(homeV2CopyFor(locale)).filter((s) =>
      FILLER.test(s),
    );
    expect(offenders).toEqual([]);
  });

  it.each(["blogs.json", "founder-stories.json"])(
    "seeded insight posts and stories (%s)",
    (file) => {
      const offenders = strings(seed(file)).filter((s) => FILLER.test(s));
      expect(offenders).toEqual([]);
    },
  );
});
