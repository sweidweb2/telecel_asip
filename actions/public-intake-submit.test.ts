import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Feature tests for the public (no-login) intake actions: founder Register
 * Interest / Apply and investor interest / engagement.
 */

vi.mock("next/headers", () => ({
  headers: vi.fn(async () => ({
    get: (name: string) =>
      name === "x-forwarded-for" ? "198.51.100.7, 10.0.0.1" : null,
  })),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: vi.fn(async () => "en" as const),
}));

vi.mock("@/lib/rate-limit", () => ({
  consumeSharedRateLimit: vi.fn(async () => true),
  releaseSharedRateLimit: vi.fn(async () => undefined),
}));

vi.mock("@/data/settings", () => ({
  getOpenApplicationsFresh: vi.fn(async () => false),
}));

// Auth must never be consulted: if anything imports these, fail loudly.
vi.mock("@/lib/admin/get-auth-user", () => ({
  getAuthUser: vi.fn(() => {
    throw new Error("public intake must not read the session");
  }),
}));
vi.mock("@/data/users", () => ({
  getCurrentUserProfile: vi.fn(() => {
    throw new Error("public intake must not read the profile");
  }),
}));

type DbResult = { error: { code?: string; message?: string } | null };

const db = vi.hoisted(() => ({
  insertResult: { error: null } as DbResult,
  updateResult: { error: null, count: 1 } as DbResult & { count: number | null },
  inserts: [] as Array<{ table: string; row: Record<string, unknown> }>,
  updates: [] as Array<{
    table: string;
    row: Record<string, unknown>;
    options: unknown;
    filters: Array<[string, string]>;
  }>,
}));

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: vi.fn(() => ({
    from: (table: string) => ({
      insert: (row: Record<string, unknown>) => {
        db.inserts.push({ table, row });
        return Promise.resolve(db.insertResult);
      },
      update: (row: Record<string, unknown>, options: unknown) => {
        const entry = {
          table,
          row,
          options,
          filters: [] as Array<[string, string]>,
        };
        db.updates.push(entry);
        const chain = {
          ilike(column: string, value: string) {
            entry.filters.push([column, value]);
            return chain;
          },
          then(
            resolve: (value: unknown) => unknown,
            reject?: (reason: unknown) => unknown,
          ) {
            return Promise.resolve(db.updateResult).then(resolve, reject);
          },
        };
        return chain;
      },
    }),
  })),
}));

import { submitApplication } from "@/actions/submit-application";
import { submitInterestRegistration } from "@/actions/submit-interest-registration";
import { submitInvestorEngagement } from "@/actions/submit-investor-engagement";
import { submitInvestorInterest } from "@/actions/submit-investor-interest";
import { getOpenApplicationsFresh } from "@/data/settings";
import {
  consumeSharedRateLimit,
  releaseSharedRateLimit,
} from "@/lib/rate-limit";
import type { InvestorEngagementInput } from "@/validations/investor-engagement";

const HUMAN = { hp: "", elapsedMs: 12_000 };

const founder = {
  fullName: "Ada Lovelace",
  founderRole: "Founder & CEO",
  email: "  Ada@Example.COM ",
  phone: "+233 20 123 4567",
  country: "Ghana",
  linkedin: "",
  companyName: "Analytical Engines",
  website: "",
  companyCountry: "Ghana",
  sector: "Fintech",
  pitch: "",
  commsOptIn: false,
  consent: true as const,
};

const application = {
  ...founder,
  linkedin: "https://linkedin.com/in/ada",
  website: "https://analyticalengines.example",
  problemProduct:
    "African SMEs lack working capital. We build a mobile-first credit platform that underwrites inventory loans in days, not months.",
  traction: "120 active merchants, $40k GMV last quarter, one bank pilot live.",
  programmeFit:
    "We need market access and investor intros to expand beyond Accra.",
};

const investor = {
  fullName: "Ivy Investor",
  email: "Ivy@Capital.example",
  phone: "",
  organization: "Ivy Capital",
  jobTitle: "",
  linkedin: "",
  investorType: "angel" as const,
  focusNote: "",
  consent: true as const,
  commsOptIn: false,
};

const engagement: InvestorEngagementInput = {
  ...investor,
  phone: "+233 20 000 0000",
  jobTitle: "Partner",
  investorType: "vc",
  stages: ["seed", "series_a"],
  ticketSize: "250k_1m",
  sectors: ["FinTech"],
  geographies: ["West Africa"],
  engagementIntent: "introductions",
  thesis:
    "We back African founders applying AI to real operating problems in regulated markets.",
  timeline: "this_quarter",
  referredBy: "",
  message: "",
};

beforeEach(() => {
  vi.clearAllMocks();
  db.insertResult = { error: null };
  db.updateResult = { error: null, count: 1 };
  db.inserts = [];
  db.updates = [];
  vi.mocked(getOpenApplicationsFresh).mockResolvedValue(false);
  vi.mocked(consumeSharedRateLimit).mockResolvedValue(true);
});

describe("submitInterestRegistration (public, no login)", () => {
  it("registers interest with no session and a normalised email", async () => {
    const result = await submitInterestRegistration(founder, HUMAN);

    expect(result).toEqual({
      status: "success",
      message: "Thank you - your interest has been registered.",
      updated: false,
    });
    expect(db.inserts).toHaveLength(1);
    const { table, row } = db.inserts[0]!;
    expect(table).toBe("interest_registrations");
    expect(row).toMatchObject({
      email: "ada@example.com",
      company_name: "Analytical Engines",
      linkedin: null,
      website: null,
      pitch: null,
      locale: "en",
      source_path: "/en/register-interest",
      consent_version: "2026-09-17",
    });
    expect(row).not.toHaveProperty("user_id");
  });

  it("updates the existing entry when the same email + startup registers again", async () => {
    db.insertResult = {
      error: {
        code: "23505",
        message:
          'duplicate key value violates unique constraint "interest_registrations_email_company_uidx"',
      },
    };

    const result = await submitInterestRegistration(
      { ...founder, phone: "+233 24 999 9999" },
      HUMAN,
    );

    expect(result).toEqual({
      status: "success",
      message: "Thanks, we've updated your details.",
      updated: true,
    });
    expect(db.updates).toHaveLength(1);
    const update = db.updates[0]!;
    expect(update.table).toBe("interest_registrations");
    expect(update.row).toMatchObject({
      phone: "+233 24 999 9999",
      inbox_status: "unread",
    });
    expect(update.options).toEqual({ count: "exact" });
    expect(update.filters).toEqual([
      ["email", "ada@example.com"],
      ["company_name", "Analytical Engines"],
    ]);
    // Successful update keeps the rate-limit hits (it was a real write).
    expect(releaseSharedRateLimit).not.toHaveBeenCalled();
  });

  it("escapes LIKE wildcards when matching the existing row", async () => {
    db.insertResult = { error: { code: "23505" } };

    await submitInterestRegistration(
      { ...founder, companyName: "100%_Growth" },
      HUMAN,
    );

    expect(db.updates[0]!.filters).toContainEqual([
      "company_name",
      "100\\%\\_Growth",
    ]);
  });

  it("fails safely when the duplicate row cannot be found to update", async () => {
    db.insertResult = { error: { code: "23505" } };
    db.updateResult = { error: null, count: 0 };

    const result = await submitInterestRegistration(founder, HUMAN);

    expect(result).toEqual({
      status: "error",
      message: "Something went wrong. Please try again.",
    });
    expect(releaseSharedRateLimit).toHaveBeenCalled();
  });

  it("quietly drops a filled honeypot without writing or rate limiting", async () => {
    const result = await submitInterestRegistration(founder, {
      hp: "+1 555 0100",
      elapsedMs: 12_000,
    });

    expect(result.status).toBe("success");
    expect(db.inserts).toHaveLength(0);
    expect(consumeSharedRateLimit).not.toHaveBeenCalled();
    expect(getOpenApplicationsFresh).not.toHaveBeenCalled();
  });

  it("quietly drops forms submitted in under 2 seconds", async () => {
    const result = await submitInterestRegistration(founder, {
      hp: "",
      elapsedMs: 600,
    });

    expect(result.status).toBe("success");
    expect(db.inserts).toHaveLength(0);
  });

  it("quietly drops calls with no timing signal", async () => {
    const result = await submitInterestRegistration(founder);

    expect(result.status).toBe("success");
    expect(db.inserts).toHaveLength(0);
  });

  it("rejects while applications are open (Apply is the live form)", async () => {
    vi.mocked(getOpenApplicationsFresh).mockResolvedValue(true);

    const result = await submitInterestRegistration(founder, HUMAN);

    expect(result).toEqual({
      status: "error",
      message:
        "Applications are open. Submit an official application instead of registering interest.",
    });
    expect(db.inserts).toHaveLength(0);
  });

  it("rejects invalid payloads before rate limiting", async () => {
    const result = await submitInterestRegistration(
      { ...founder, email: "not-an-email" },
      HUMAN,
    );

    expect(result.status).toBe("error");
    expect(consumeSharedRateLimit).not.toHaveBeenCalled();
    expect(db.inserts).toHaveLength(0);
  });

  it("rejects when the rate limit is exhausted", async () => {
    vi.mocked(consumeSharedRateLimit).mockResolvedValue(false);

    const result = await submitInterestRegistration(founder, HUMAN);

    expect(result).toEqual({
      status: "error",
      message: "Too many submissions. Please wait and try again later.",
    });
    expect(db.inserts).toHaveLength(0);
  });

  it("uses a loose per-IP cap (10/hour) and a per-email cap, with hashed keys", async () => {
    await submitInterestRegistration(founder, HUMAN);

    const calls = vi.mocked(consumeSharedRateLimit).mock.calls;
    expect(calls).toHaveLength(2);
    const [ipCall, emailCall] = calls;
    expect(ipCall![1]).toMatch(/^register-interest:ip:[0-9a-f]{32}$/);
    expect(ipCall![2]).toBe(10);
    expect(ipCall![3]).toBe(60 * 60 * 1000);
    expect(emailCall![1]).toMatch(/^register-interest:email:[0-9a-f]{32}$/);
    expect(emailCall![2]).toBe(5);
    for (const call of calls) {
      expect(call[1]).not.toContain("198.51.100.7");
      expect(call[1]).not.toContain("ada@example.com");
    }
  });

  it("maps the DB open/closed trigger race to the gate message", async () => {
    db.insertResult = {
      error: { code: "P0001", message: "applications are open" },
    };

    const result = await submitInterestRegistration(founder, HUMAN);

    expect(result.status).toBe("error");
    if (result.status === "error") {
      expect(result.message).toMatch(/applications are open/i);
    }
    expect(releaseSharedRateLimit).toHaveBeenCalled();
  });

  it("hides unexpected DB errors behind a generic message", async () => {
    db.insertResult = {
      error: { code: "23514", message: "violates check constraint secret_x" },
    };

    const result = await submitInterestRegistration(founder, HUMAN);

    expect(result).toEqual({
      status: "error",
      message: "Something went wrong. Please try again.",
    });
  });
});

describe("submitApplication (public, no login)", () => {
  beforeEach(() => {
    vi.mocked(getOpenApplicationsFresh).mockResolvedValue(true);
  });

  it("submits an application with no session", async () => {
    const result = await submitApplication(application, HUMAN);

    expect(result).toEqual({
      status: "success",
      message: "Thank you - your application has been submitted.",
      updated: false,
    });
    expect(db.inserts[0]).toMatchObject({
      table: "applications",
      row: {
        email: "ada@example.com",
        linkedin: "https://linkedin.com/in/ada",
        problem_product: application.problemProduct,
      },
    });
    expect(db.inserts[0]!.row).not.toHaveProperty("user_id");
  });

  it("rejects while applications are closed", async () => {
    vi.mocked(getOpenApplicationsFresh).mockResolvedValue(false);

    const result = await submitApplication(application, HUMAN);

    expect(result).toEqual({
      status: "error",
      message:
        "Applications are closed. Register your interest to hear when the next chapter opens.",
    });
  });

  it("updates an existing application for the same email + startup", async () => {
    db.insertResult = { error: { code: "23505" } };

    const result = await submitApplication(application, HUMAN);

    expect(result).toEqual({
      status: "success",
      message: "Thanks, we've updated your application.",
      updated: true,
    });
    expect(db.updates[0]).toMatchObject({
      table: "applications",
      filters: [
        ["email", "ada@example.com"],
        ["company_name", "Analytical Engines"],
      ],
    });
  });
});

describe("submitInvestorInterest (public, no login)", () => {
  it("registers investor interest with no session", async () => {
    const result = await submitInvestorInterest(investor, HUMAN);

    expect(result.status).toBe("success");
    expect(db.inserts[0]).toMatchObject({
      table: "investor_interests",
      row: {
        email: "ivy@capital.example",
        organization: "Ivy Capital",
        phone: null,
        source_path: "/en/register-interest",
      },
    });
  });

  it("updates the existing entry for the same email + organisation", async () => {
    db.insertResult = { error: { code: "23505" } };

    const result = await submitInvestorInterest(investor, HUMAN);

    expect(result).toEqual({
      status: "success",
      message: "Thanks, we've updated your details.",
      updated: true,
    });
    expect(db.updates[0]!.filters).toEqual([
      ["email", "ivy@capital.example"],
      ["organization", "Ivy Capital"],
    ]);
  });

  it("drops bots quietly", async () => {
    const result = await submitInvestorInterest(investor, {
      hp: "x",
      elapsedMs: 9000,
    });
    expect(result.status).toBe("success");
    expect(db.inserts).toHaveLength(0);
  });
});

describe("submitInvestorEngagement (public, no login)", () => {
  it("requires applications to be open", async () => {
    const result = await submitInvestorEngagement(engagement, HUMAN);
    expect(result.status).toBe("error");
    expect(db.inserts).toHaveLength(0);
  });

  it("submits the engagement form with no session when open", async () => {
    vi.mocked(getOpenApplicationsFresh).mockResolvedValue(true);

    const result = await submitInvestorEngagement(engagement, HUMAN);

    expect(result.status).toBe("success");
    expect(db.inserts[0]).toMatchObject({
      table: "investor_engagements",
      row: {
        email: "ivy@capital.example",
        source_path: "/en/apply",
        stages: ["seed", "series_a"],
      },
    });
  });
});
