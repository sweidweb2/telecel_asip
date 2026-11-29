import { describe, expect, it } from "vitest";

import {
  marketingAudienceFor,
  portalCtaFor,
  roleIntakeCtaFor,
  rolePrimaryCtaFor,
} from "@/lib/marketing/role-primary-cta";

describe("rolePrimaryCtaFor", () => {
  it("uses the pack wording Register interest while applications are closed", () => {
    expect(
      rolePrimaryCtaFor({ locale: "en", openApplications: false, profile: null }),
    ).toEqual({ href: "/en/register-interest", label: "Register interest" });

    expect(
      rolePrimaryCtaFor({ locale: "fr", openApplications: false, profile: null }),
    ).toEqual({
      href: "/fr/register-interest",
      label: "Manifester votre intérêt",
    });
  });

  it("switches to Apply only when staff open applications", () => {
    expect(
      rolePrimaryCtaFor({ locale: "en", openApplications: true, profile: null }),
    ).toEqual({ href: "/en/apply", label: "Apply to ASIP" });
  });

  it("is the same for every visitor (no account-based variants)", () => {
    const guest = rolePrimaryCtaFor({
      locale: "en",
      openApplications: false,
      profile: null,
    });
    for (const profile of [
      { role: "viewer" as const, type: "startup" as const },
      { role: "viewer" as const, type: "investor" as const },
      { role: "editor" as const, type: "startup" as const },
      { role: "admin" as const, type: "admin" as const },
    ]) {
      expect(
        rolePrimaryCtaFor({ locale: "en", openApplications: false, profile }),
      ).toEqual(guest);
    }
  });

  it("roleIntakeCtaFor keeps the intake slug", () => {
    expect(
      roleIntakeCtaFor({ locale: "en", openApplications: false }),
    ).toMatchObject({ slug: "register-interest" });
    expect(
      roleIntakeCtaFor({ locale: "en", openApplications: true }),
    ).toMatchObject({ slug: "apply" });
  });
});

describe("portalCtaFor", () => {
  it("links staff to their shell", () => {
    expect(portalCtaFor({ role: "admin", type: "admin" }, "en")).toEqual({
      href: "/admin",
      label: "Admin",
    });
    expect(portalCtaFor({ role: "editor", type: "startup" }, "en")).toEqual({
      href: "/dashboard",
      label: "Dashboard",
    });
  });

  it("returns nothing for guests and legacy viewers", () => {
    expect(portalCtaFor(null, "en")).toBeNull();
    expect(portalCtaFor({ role: "viewer", type: "startup" }, "en")).toBeNull();
  });
});

describe("marketingAudienceFor", () => {
  it("treats everyone but staff as a guest", () => {
    expect(marketingAudienceFor(null)).toBe("guest");
    expect(marketingAudienceFor({ role: "viewer", type: "startup" })).toBe(
      "guest",
    );
    expect(marketingAudienceFor({ role: "viewer", type: "investor" })).toBe(
      "guest",
    );
    expect(marketingAudienceFor({ role: "editor", type: "startup" })).toBe(
      "staff",
    );
    expect(marketingAudienceFor({ role: "admin", type: "admin" })).toBe(
      "staff",
    );
  });
});
