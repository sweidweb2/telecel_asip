/**
 * Light, invisible bot checks for public intake forms (no CAPTCHA):
 * - honeypot: a visually hidden field humans never see or fill
 * - minimum fill time: real people take more than ~2 seconds
 *
 * Failing either is answered with a normal-looking success so bots get no
 * signal to adapt to; nothing is stored. Email uniqueness and the loose IP
 * rate limit remain the real duplicate controls.
 */

/** Name of the hidden field. Plausible to bots, meaningless to the app. */
export const HONEYPOT_FIELD = "fax_number";

export const MIN_FILL_MS = 2000;

export type IntakeBotSignals = {
  /** Honeypot value — must be empty. */
  hp?: unknown;
  /** Milliseconds between the form rendering and submit. */
  elapsedMs?: unknown;
};

export type BotVerdict =
  | { bot: false }
  | { bot: true; reason: "honeypot" | "too_fast" | "missing_timing" };

export function checkIntakeBotSignals(
  signals: IntakeBotSignals | null | undefined,
): BotVerdict {
  const hp = signals?.hp;
  if (typeof hp === "string" ? hp.trim().length > 0 : hp != null) {
    return { bot: true, reason: "honeypot" };
  }

  const elapsed = signals?.elapsedMs;
  if (typeof elapsed !== "number" || !Number.isFinite(elapsed)) {
    return { bot: true, reason: "missing_timing" };
  }
  if (elapsed < MIN_FILL_MS) {
    return { bot: true, reason: "too_fast" };
  }

  return { bot: false };
}
