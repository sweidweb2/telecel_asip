/**
 * Visitor audience preference ("I’m a Founder" / "I’m an Investor" / skip).
 *
 * Per-device only: lives in `localStorage`, never on the server, so marketing
 * pages stay cacheable and no consent banner is needed (functional preference).
 * Every storage access is wrapped — private mode or blocked storage simply
 * means "no stored choice" and the site keeps working.
 */

export const AUDIENCE_STORAGE_KEY = "asip_audience";

/** Bump to re-ask every visitor (e.g. when the modal's options change). */
export const AUDIENCE_VERSION = 1;

const DAY_MS = 24 * 60 * 60 * 1000;

/** A founder / investor choice is remembered for 90 days. */
export const AUDIENCE_ROLE_TTL_MS = 90 * DAY_MS;

/** "Just browsing" (or closing the modal) is remembered for 7 days. */
export const AUDIENCE_SKIP_TTL_MS = 7 * DAY_MS;

/** Tolerate small clock drift; anything further in the future is corrupt. */
const MAX_FUTURE_SKEW_MS = 5 * 60 * 1000;

/** Fired on `window` after this tab writes or clears the choice. */
export const AUDIENCE_CHANGE_EVENT = "asip:audience-change";

export const AUDIENCE_ROLES = ["founder", "investor"] as const;
export type AudienceRole = (typeof AUDIENCE_ROLES)[number];
export type AudienceChoice = AudienceRole | "skip";

export type StoredAudience = {
  role: AudienceChoice;
  /** Epoch ms when the choice was made. */
  at: number;
  v: number;
};

export function isAudienceRole(value: unknown): value is AudienceRole {
  return value === "founder" || value === "investor";
}

function isAudienceChoice(value: unknown): value is AudienceChoice {
  return isAudienceRole(value) || value === "skip";
}

export function audienceTtlMs(choice: AudienceChoice): number {
  return choice === "skip" ? AUDIENCE_SKIP_TTL_MS : AUDIENCE_ROLE_TTL_MS;
}

/**
 * Parse and validate a raw stored value. Returns null when missing, corrupt,
 * from another version, or expired — all of which mean "ask again".
 */
export function parseStoredAudience(
  raw: string | null | undefined,
  now: number = Date.now(),
): StoredAudience | null {
  if (!raw) return null;

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }

  if (!value || typeof value !== "object") return null;
  const { role, at, v } = value as Record<string, unknown>;

  if (!isAudienceChoice(role)) return null;
  if (typeof at !== "number" || !Number.isFinite(at) || at <= 0) return null;
  if (v !== AUDIENCE_VERSION) return null;
  if (at > now + MAX_FUTURE_SKEW_MS) return null;
  if (now - at >= audienceTtlMs(role)) return null;

  return { role, at, v };
}

/** `window.localStorage`, or null when unavailable (SSR, blocked, private mode). */
export function getBrowserStorage(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

export function readAudience(
  storage: Pick<Storage, "getItem" | "removeItem"> | null,
  now: number = Date.now(),
): StoredAudience | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(AUDIENCE_STORAGE_KEY);
    const parsed = parseStoredAudience(raw, now);
    if (raw && !parsed) {
      // Expired / corrupt / old version — drop it so it is not re-parsed.
      storage.removeItem(AUDIENCE_STORAGE_KEY);
    }
    return parsed;
  } catch {
    return null;
  }
}

/** @returns the stored value, or null when the write failed. */
export function writeAudience(
  storage: Pick<Storage, "setItem"> | null,
  role: AudienceChoice,
  now: number = Date.now(),
): StoredAudience | null {
  const value: StoredAudience = { role, at: now, v: AUDIENCE_VERSION };
  if (!storage) return null;
  try {
    storage.setItem(AUDIENCE_STORAGE_KEY, JSON.stringify(value));
    return value;
  } catch {
    return null;
  }
}

export function clearAudience(
  storage: Pick<Storage, "removeItem"> | null,
): void {
  if (!storage) return;
  try {
    storage.removeItem(AUDIENCE_STORAGE_KEY);
  } catch {
    // Blocked storage — nothing to clear.
  }
}

/**
 * Automated browsers (crawlers, screenshot services, Playwright) report
 * `navigator.webdriver`. They get the plain page — no arrival modal.
 */
export function isAutomatedBrowser(): boolean {
  try {
    return typeof navigator !== "undefined" && navigator.webdriver === true;
  } catch {
    return false;
  }
}

/**
 * Pages where the arrival modal must never interrupt: staff sign-in and
 * shells, legal pages, and the intake forms themselves (someone who came to
 * fill in the form should not be stopped first).
 */
const MODAL_EXCLUDED_LOCALIZED_SLUGS = new Set([
  "login",
  "signup",
  "privacy",
  "terms",
  "register-interest",
  "apply",
]);

const MODAL_EXCLUDED_ROOTS = ["/admin", "/dashboard", "/login", "/auth"];

export function isAudienceModalExcludedPath(pathname: string): boolean {
  const path = pathname.split(/[?#]/)[0] ?? "";

  if (
    MODAL_EXCLUDED_ROOTS.some(
      (root) => path === root || path.startsWith(`${root}/`),
    )
  ) {
    return true;
  }

  const segments = path.split("/").filter(Boolean);
  // `/:locale/:slug` — locale is always the first segment on marketing pages.
  const slug = segments[1];
  return Boolean(slug && MODAL_EXCLUDED_LOCALIZED_SLUGS.has(slug));
}
