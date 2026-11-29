import { describe, expect, it } from "vitest";

import * as authValidations from "@/validations/auth";
import { loginSchema, loginSchemaFor } from "@/validations/auth";

describe("loginSchema", () => {
  it("accepts a valid email and password", () => {
    const result = loginSchema.safeParse({
      email: "staff@example.com",
      password: "Testpass1",
    });

    expect(result.success).toBe(true);
  });

  it("lowercases and trims the email", () => {
    const result = loginSchema.safeParse({
      email: "  Staff@Example.COM ",
      password: "Testpass1",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("staff@example.com");
    }
  });

  it("rejects an invalid email", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: "Testpass1",
    });

    expect(result.success).toBe(false);
  });

  it("maps undefined fields to friendly messages instead of Zod type noise", () => {
    const result = loginSchema.safeParse({
      email: undefined,
      password: undefined,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      for (const issue of result.error.issues) {
        expect(issue.message.toLowerCase()).not.toContain("expected string");
        expect(issue.message.toLowerCase()).not.toContain("received undefined");
      }
    }
  });

  it("returns french validation messages", () => {
    const result = loginSchemaFor("fr").safeParse({ email: "bad", password: "" });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        "Entrez une adresse e-mail valide",
      );
    }
  });
});

describe("public signup", () => {
  it("no longer exposes a register schema (staff-only auth)", () => {
    expect("registerSchema" in authValidations).toBe(false);
    expect("registerSchemaFor" in authValidations).toBe(false);
  });
});
