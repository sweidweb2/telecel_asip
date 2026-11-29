"use server";

import { redirect } from "next/navigation";
import { match, P } from "ts-pattern";

import { authActionMessagesFor } from "@/constants/auth-labels";
import type { Locale } from "@/constants/locales";
import { authPath } from "@/constants/routes";
import { isStaffRole, resolvePostAuthRedirect } from "@/lib/auth/role-landing";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import { loginSchemaFor, type LoginInput } from "@/validations/auth";

export type AuthActionResult =
  | { status: "success"; message?: string; redirectTo?: string }
  | { status: "error"; message: string };

function mapAuthError(message: string, locale: Locale): string {
  const copy = authActionMessagesFor(locale);
  const lower = message.toLowerCase();

  return match(lower)
    .with(
      P.when(
        (value) =>
          value.includes("invalid login credentials") ||
          value.includes("invalid credentials"),
      ),
      () => copy.invalidCredentials,
    )
    .with(
      P.when((value) => value.includes("email not confirmed")),
      () => copy.emailNotConfirmed,
    )
    .with(
      P.when(
        (value) =>
          value.includes("rate limit") ||
          value.includes("too many requests") ||
          value.includes("over_request_rate_limit"),
      ),
      () => copy.rateLimited,
    )
    .otherwise(() => {
      // Unmapped GoTrue messages can name internals or confirm account state.
      // Log them for us; show the visitor a translated generic message.
      console.error("[auth] unmapped Supabase auth error", message);
      return copy.genericError;
    });
}

/**
 * Staff-only sign-in. Public visitors never have accounts: intake forms are
 * open without login. Legacy `viewer` accounts are signed straight back out.
 */
export async function signIn(
  input: LoginInput,
  redirectTo?: string,
): Promise<AuthActionResult> {
  const locale = await getRequestLocale();
  const copy = authActionMessagesFor(locale);
  const parsed = loginSchemaFor(locale).safeParse(input);

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? copy.invalidLoginDetails,
    };
  }

  const supabase = await createClient();
  const { data: signedIn, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { status: "error", message: mapAuthError(error.message, locale) };
  }

  let role: Database["public"]["Enums"]["user_role"] | null = null;
  if (signedIn.user?.id) {
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", signedIn.user.id)
      .maybeSingle();
    if (profileError) {
      console.error("[auth] profile role lookup failed", profileError);
      await supabase.auth.signOut({ scope: "local" });
      return { status: "error", message: copy.genericError };
    }
    role = profile?.role ?? null;
  }

  if (!isStaffRole(role)) {
    // Valid credentials for a non-staff account: do not keep the session.
    const { error: signOutError } = await supabase.auth.signOut({
      scope: "local",
    });
    if (signOutError) {
      console.error("[auth] non-staff signOut failed", signOutError);
    }
    return { status: "error", message: copy.staffOnly };
  }

  return {
    status: "success",
    message: copy.signedIn,
    redirectTo: resolvePostAuthRedirect({
      next: redirectTo,
      role,
      locale,
    }),
  };
}

export async function signOut(): Promise<void> {
  const locale = await getRequestLocale();
  const supabase = await createClient();
  // Local only — "Log out" means this browser. Global would revoke every
  // session for the user (and flake parallel E2E that share storageState).
  const { error } = await supabase.auth.signOut({ scope: "local" });

  // Still redirect on failure: the local cookies are cleared either way, so
  // leaving the user on the dashboard would be worse than a stale server session.
  if (error) {
    console.error("[auth] signOut failed", error);
  }

  redirect(authPath(locale, "login"));
}
