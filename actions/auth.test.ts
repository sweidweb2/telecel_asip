import { beforeEach, describe, expect, it, vi } from "vitest";

const { createClient, getRequestLocale, redirect } =
  vi.hoisted(() => ({
    createClient: vi.fn(),
    getRequestLocale: vi.fn(async () => "en" as const),
    redirect: vi.fn(),
  }));

vi.mock("@/lib/supabase/server", () => ({
  createClient,
}));

vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale,
}));

vi.mock("next/navigation", () => ({
  redirect,
}));

vi.mock("next/headers", () => ({
  headers: vi.fn(async () => ({
    get: (name: string) => (name === "x-forwarded-for" ? "127.0.0.1" : null),
  })),
}));

import * as authActions from "@/actions/auth";
import { signIn, signOut } from "@/actions/auth";

const validLogin = {
  email: "staff@example.com",
  password: "Testpass1",
};

function mockSignedInWithRole(role: string | null) {
  const signOutMock = vi.fn().mockResolvedValue({ error: null });
  createClient.mockResolvedValue({
    auth: {
      signInWithPassword: vi.fn().mockResolvedValue({
        data: { user: { id: "u1" } },
        error: null,
      }),
      signOut: signOutMock,
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          maybeSingle: vi.fn().mockResolvedValue({
            data: role ? { role } : null,
            error: null,
          }),
        })),
      })),
    })),
  });
  return { signOutMock };
}

describe("auth actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not export a public signUp action", () => {
    expect("signUp" in authActions).toBe(false);
    expect("signInWithGoogle" in authActions).toBe(false);
  });

  it("signs editors in and lands them on the dashboard", async () => {
    const { signOutMock } = mockSignedInWithRole("editor");

    await expect(signIn(validLogin)).resolves.toMatchObject({
      status: "success",
      redirectTo: "/dashboard",
    });
    expect(signOutMock).not.toHaveBeenCalled();
  });

  it("signs admins in and lands them on the admin panel", async () => {
    mockSignedInWithRole("admin");

    await expect(signIn(validLogin)).resolves.toMatchObject({
      status: "success",
      redirectTo: "/admin",
    });
  });

  it("rejects legacy viewer accounts and clears their session", async () => {
    const { signOutMock } = mockSignedInWithRole("viewer");

    const result = await signIn(validLogin);

    expect(result).toEqual({
      status: "error",
      message:
        "Sign-in is for the ASIP team only. You can register interest without an account.",
    });
    expect(signOutMock).toHaveBeenCalledWith({ scope: "local" });
  });

  it("rejects accounts with no profile row", async () => {
    const { signOutMock } = mockSignedInWithRole(null);

    const result = await signIn(validLogin);

    expect(result.status).toBe("error");
    expect(signOutMock).toHaveBeenCalledWith({ scope: "local" });
  });

  it("maps invalid login credentials", async () => {
    createClient.mockResolvedValue({
      auth: {
        signInWithPassword: vi.fn().mockResolvedValue({
          error: { message: "Invalid login credentials" },
        }),
      },
    });

    const result = await signIn(validLogin);
    expect(result.status).toBe("error");
    if (result.status === "error") {
      expect(result.message.toLowerCase()).toMatch(/invalid|credential/i);
    }
  });

  it("rejects malformed login details before calling Supabase", async () => {
    const result = await signIn({ email: "bad", password: "" });

    expect(result.status).toBe("error");
    expect(createClient).not.toHaveBeenCalled();
  });

  it("signs out locally and redirects to login", async () => {
    const signOutMock = vi.fn().mockResolvedValue({ error: null });
    createClient.mockResolvedValue({
      auth: {
        signOut: signOutMock,
      },
    });

    await signOut();
    expect(signOutMock).toHaveBeenCalledWith({ scope: "local" });
    expect(redirect).toHaveBeenCalledWith("/en/login");
  });
});
