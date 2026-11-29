import { type NextRequest, NextResponse } from "next/server";

import { DEFAULT_LOCALE, isLocale } from "@/constants/locales";
import { authPath } from "@/constants/routes";
import { getAuthCallbackProfile } from "@/data/profiles";
import { isStaffRole, resolvePostAuthRedirect } from "@/lib/auth/role-landing";
import {
  createAuthCallbackClient,
  publicRequestOrigin,
} from "@/lib/supabase/auth-callback-client";

export const runtime = "nodejs";

/**
 * Supabase email-link / OAuth code exchange. Only staff (admin, editor) may
 * keep a session — any other account is signed straight back out.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const origin = publicRequestOrigin(request);
  const code = searchParams.get("code");
  const next = searchParams.get("next");
  const requestedLocale = searchParams.get("locale");
  const locale =
    requestedLocale && isLocale(requestedLocale)
      ? requestedLocale
      : DEFAULT_LOCALE;

  const loginUrl = new URL(authPath(locale, "login"), origin).toString();

  if (!code) {
    return NextResponse.redirect(loginUrl);
  }

  const { supabase, redirect } = createAuthCallbackClient(request);
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error(
      "[auth/callback] exchangeCodeForSession failed",
      error.message,
    );
    return redirect(loginUrl);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let role = null;
  if (user?.id) {
    try {
      const profile = await getAuthCallbackProfile(supabase, user.id);
      role = profile?.role ?? null;
    } catch (err) {
      console.error("[auth/callback] profile load failed", err);
    }
  }

  if (!isStaffRole(role)) {
    await supabase.auth.signOut({ scope: "local" });
    return redirect(loginUrl);
  }

  const redirectTo = resolvePostAuthRedirect({ next, role, locale });
  return redirect(new URL(redirectTo, origin).toString());
}
