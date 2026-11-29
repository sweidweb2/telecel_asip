import type { Locale } from "@/constants/locales";
import { getOpenApplicationsFresh } from "@/data/settings";
import { logServerActionError } from "@/lib/admin/log-server-action-error";
import type { PgActionError } from "@/lib/admin/pg-action-error";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import {
  checkIntakeBotSignals,
  type IntakeBotSignals,
} from "@/lib/intake/bot-guard";
import {
  guardPublicFormSubmission,
  runGuardedAdminWork,
  type PublicSubmitGuardMessages,
} from "@/lib/intake/submit-guard";
import type { createAdminClient } from "@/lib/supabase/admin";
type AdminClient = ReturnType<typeof createAdminClient>;

/** `updated` is true when an existing entry (same email + company / org) was refreshed. */
export type PublicIntakeResult =
  | { status: "success"; message: string; updated: boolean }
  | { status: "error"; message: string };

export type PublicIntakeMessages = PublicSubmitGuardMessages & {
  success: string;
  /** Same email (+ company / organisation) submitted again: row refreshed. */
  updated: string;
  applicationsGate: string;
  invalidDetails: string;
  genericError: string;
};

/**
 * Loose on purpose: mobile carriers, offices and hubs put many real people
 * behind one IP, so the IP cap only stops floods. Email is the real key.
 */
export const PUBLIC_INTAKE_RATE_LIMITS = {
  windowMs: 60 * 60 * 1000,
  perIp: 10,
  perIdentity: 5,
} as const;

type IntakeParseResult<TParsed> =
  | { success: true; data: TParsed }
  | { success: false; error: { issues: Array<{ message?: string }> } };

type WriteArgs<TParsed> = {
  admin: AdminClient;
  data: TParsed;
  locale: Locale;
};

/**
 * Shared pipeline for public intake submits (founder + investor). No login:
 * the submitted email is the identity.
 *
 * 1. Bot signals (honeypot, fill time) — quiet fake success, nothing stored.
 * 2. Open / closed gate from `site_settings.open_applications`.
 * 3. Validate.
 * 4. Rate limit: loose per-IP + per-email (hashed keys).
 * 5. Insert. On a duplicate (same email + company / organisation) update the
 *    existing row instead and tell the visitor their details were updated.
 *
 * Lives under `actions/` (not `lib/`) because it reads `data/` for the gate.
 */
export async function runPublicIntakeSubmit<
  TInput,
  TParsed extends { email: string },
>(options: {
  input: TInput;
  signals: IntakeBotSignals | undefined;
  messages: Record<Locale, PublicIntakeMessages>;
  applicationsMustBeOpen: boolean;
  parse: (args: { input: TInput; locale: Locale }) => IntakeParseResult<TParsed>;
  rateLimitPrefix: string;
  insert: (args: WriteArgs<TParsed>) => PromiseLike<{ error: PgActionError | null }>;
  /** Refresh the existing row for this email (+ company / organisation). */
  updateExisting: (
    args: WriteArgs<TParsed>,
  ) => PromiseLike<{ error: PgActionError | null; count: number | null }>;
  refresh: () => void;
}): Promise<PublicIntakeResult> {
  const locale = await getRequestLocale();
  const copy = options.messages[locale];

  const verdict = checkIntakeBotSignals(options.signals);
  if (verdict.bot) {
    console.warn("[intake-submit] bot signal, dropped", {
      reason: verdict.reason,
      rateLimitPrefix: options.rateLimitPrefix,
    });
    return { status: "success", message: copy.success, updated: false };
  }

  const applicationsOpen = await getOpenApplicationsFresh();
  if (options.applicationsMustBeOpen ? !applicationsOpen : applicationsOpen) {
    return { status: "error", message: copy.applicationsGate };
  }

  const parsed = options.parse({ input: options.input, locale });
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? copy.invalidDetails,
    };
  }

  const data = parsed.data;
  const guard = await guardPublicFormSubmission({
    rateLimitPrefix: options.rateLimitPrefix,
    identityKind: "email",
    identity: data.email,
    messages: copy,
    limits: PUBLIC_INTAKE_RATE_LIMITS,
  });
  if (guard.status === "error") return guard;

  let updated = false;
  const { error } = await runGuardedAdminWork(guard, async (admin) => {
    const inserted = await options.insert({ admin, data, locale });
    if (!isUniqueViolation(inserted.error)) return inserted;

    // Same email + company / organisation already registered: refresh it.
    const refreshed = await options.updateExisting({ admin, data, locale });
    if (refreshed.error) return { error: refreshed.error };
    if (!refreshed.count) {
      // Conflict on a different unique index — surface the original error.
      return inserted;
    }
    updated = true;
    return { error: null };
  });

  if (error) {
    const lower = (error.message ?? "").toLowerCase();
    // DB BEFORE INSERT triggers (open/closed TOCTOU) raise P0001 with these texts.
    if (
      lower.includes("applications are closed") ||
      lower.includes("applications are open")
    ) {
      logServerActionError("[intake-submit]", error, {
        kind: "applications_gate",
        rateLimitPrefix: options.rateLimitPrefix,
      });
      return { status: "error", message: copy.applicationsGate };
    }
    logServerActionError("[intake-submit]", error, {
      kind: "write_failed",
      rateLimitPrefix: options.rateLimitPrefix,
    });
    return { status: "error", message: copy.genericError };
  }

  options.refresh();
  return {
    status: "success",
    message: updated ? copy.updated : copy.success,
    updated,
  };
}

function isUniqueViolation(error: PgActionError | null): boolean {
  if (!error) return false;
  return (
    error.code === "23505" ||
    (error.message ?? "").toLowerCase().includes("duplicate key")
  );
}
