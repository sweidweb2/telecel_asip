import { describe, expect, it, vi } from "vitest";

import {
  AUDIENCE_ROLE_TTL_MS,
  AUDIENCE_SKIP_TTL_MS,
  AUDIENCE_STORAGE_KEY,
  AUDIENCE_VERSION,
  clearAudience,
  isAudienceModalExcludedPath,
  isAudienceRole,
  parseStoredAudience,
  readAudience,
  writeAudience,
} from "@/lib/audience/audience-storage";

const NOW = Date.UTC(2026, 10, 29, 12, 0, 0);

function raw(value: unknown): string {
  return JSON.stringify(value);
}

function memoryStorage(initial: Record<string, string> = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: vi.fn((key: string) => map.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      map.set(key, value);
    }),
    removeItem: vi.fn((key: string) => {
      map.delete(key);
    }),
    map,
  };
}

describe("parseStoredAudience", () => {
  it("accepts a fresh founder, investor or skip choice", () => {
    for (const role of ["founder", "investor", "skip"] as const) {
      expect(
        parseStoredAudience(raw({ role, at: NOW - 1000, v: AUDIENCE_VERSION }), NOW),
      ).toEqual({ role, at: NOW - 1000, v: AUDIENCE_VERSION });
    }
  });

  it("keeps founder / investor for 90 days, then asks again", () => {
    const justInside = NOW - AUDIENCE_ROLE_TTL_MS + 1;
    const expired = NOW - AUDIENCE_ROLE_TTL_MS;
    expect(
      parseStoredAudience(raw({ role: "investor", at: justInside, v: 1 }), NOW),
    ).not.toBeNull();
    expect(
      parseStoredAudience(raw({ role: "investor", at: expired, v: 1 }), NOW),
    ).toBeNull();
    expect(AUDIENCE_ROLE_TTL_MS).toBe(90 * 24 * 60 * 60 * 1000);
  });

  it("keeps a skip for 7 days only", () => {
    const eightDaysAgo = NOW - 8 * 24 * 60 * 60 * 1000;
    expect(
      parseStoredAudience(raw({ role: "skip", at: eightDaysAgo, v: 1 }), NOW),
    ).toBeNull();
    // The same age is still valid for a real role.
    expect(
      parseStoredAudience(raw({ role: "founder", at: eightDaysAgo, v: 1 }), NOW),
    ).not.toBeNull();
    expect(AUDIENCE_SKIP_TTL_MS).toBe(7 * 24 * 60 * 60 * 1000);
  });

  it("asks again when the version does not match", () => {
    expect(
      parseStoredAudience(
        raw({ role: "founder", at: NOW, v: AUDIENCE_VERSION + 1 }),
        NOW,
      ),
    ).toBeNull();
    expect(
      parseStoredAudience(raw({ role: "founder", at: NOW }), NOW),
    ).toBeNull();
  });

  it("rejects corrupt, unknown or tampered values", () => {
    expect(parseStoredAudience(null, NOW)).toBeNull();
    expect(parseStoredAudience("", NOW)).toBeNull();
    expect(parseStoredAudience("{not json", NOW)).toBeNull();
    expect(parseStoredAudience("\"founder\"", NOW)).toBeNull();
    expect(parseStoredAudience("null", NOW)).toBeNull();
    expect(
      parseStoredAudience(raw({ role: "admin", at: NOW, v: 1 }), NOW),
    ).toBeNull();
    expect(
      parseStoredAudience(raw({ role: "founder", at: "yesterday", v: 1 }), NOW),
    ).toBeNull();
    expect(
      parseStoredAudience(raw({ role: "founder", at: -5, v: 1 }), NOW),
    ).toBeNull();
    // Far-future timestamps would otherwise never expire.
    expect(
      parseStoredAudience(
        raw({ role: "founder", at: NOW + 24 * 60 * 60 * 1000, v: 1 }),
        NOW,
      ),
    ).toBeNull();
  });

  it("tolerates a few minutes of clock drift", () => {
    expect(
      parseStoredAudience(raw({ role: "founder", at: NOW + 60_000, v: 1 }), NOW),
    ).not.toBeNull();
  });
});

describe("readAudience / writeAudience / clearAudience", () => {
  it("round-trips a choice under the asip_audience key", () => {
    const storage = memoryStorage();
    const written = writeAudience(storage, "investor", NOW);

    expect(written).toEqual({ role: "investor", at: NOW, v: AUDIENCE_VERSION });
    expect(JSON.parse(storage.map.get(AUDIENCE_STORAGE_KEY)!)).toEqual(written);
    expect(readAudience(storage, NOW + 1000)).toEqual(written);
  });

  it("removes expired or corrupt values when reading", () => {
    const storage = memoryStorage({ [AUDIENCE_STORAGE_KEY]: "{broken" });

    expect(readAudience(storage, NOW)).toBeNull();
    expect(storage.removeItem).toHaveBeenCalledWith(AUDIENCE_STORAGE_KEY);
  });

  it("returns null instead of throwing when storage is unavailable", () => {
    const throwing = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      removeItem: () => {
        throw new Error("SecurityError");
      },
    };

    expect(readAudience(throwing, NOW)).toBeNull();
    expect(writeAudience(throwing, "founder", NOW)).toBeNull();
    expect(() => clearAudience(throwing)).not.toThrow();
    expect(readAudience(null, NOW)).toBeNull();
    expect(writeAudience(null, "founder", NOW)).toBeNull();
  });

  it("clears the stored choice", () => {
    const storage = memoryStorage();
    writeAudience(storage, "founder", NOW);
    clearAudience(storage);
    expect(readAudience(storage, NOW)).toBeNull();
  });
});

describe("isAudienceRole", () => {
  it("only accepts founder and investor", () => {
    expect(isAudienceRole("founder")).toBe(true);
    expect(isAudienceRole("investor")).toBe(true);
    expect(isAudienceRole("skip")).toBe(false);
    expect(isAudienceRole("startup")).toBe(false);
    expect(isAudienceRole(undefined)).toBe(false);
  });
});

describe("isAudienceModalExcludedPath", () => {
  it("shows the modal on public marketing pages", () => {
    for (const path of [
      "/en",
      "/fr",
      "/en/about",
      "/en/programme",
      "/en/founders",
      "/en/founders/acme",
      "/fr/insights/some-post",
      "/en/partners?tab=all",
      "/en/contact",
      "/en/faq",
    ]) {
      expect(isAudienceModalExcludedPath(path)).toBe(false);
    }
  });

  it("never shows on login, staff shells, legal pages or the intake forms", () => {
    for (const path of [
      "/login",
      "/en/login",
      "/fr/login?next=/dashboard",
      "/admin",
      "/admin/users",
      "/dashboard",
      "/dashboard/blogs/new",
      "/auth/callback",
      "/en/privacy",
      "/fr/terms",
      "/en/register-interest",
      "/fr/register-interest?as=investor",
      "/en/apply",
    ]) {
      expect(isAudienceModalExcludedPath(path)).toBe(true);
    }
  });
});
