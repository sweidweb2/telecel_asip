import { describe, expect, it } from "vitest";

import {
  checkIntakeBotSignals,
  HONEYPOT_FIELD,
  MIN_FILL_MS,
} from "@/lib/intake/bot-guard";

describe("checkIntakeBotSignals", () => {
  it("passes a human: empty honeypot and enough time", () => {
    expect(checkIntakeBotSignals({ hp: "", elapsedMs: 15_000 })).toEqual({
      bot: false,
    });
    expect(
      checkIntakeBotSignals({ hp: "   ", elapsedMs: MIN_FILL_MS }),
    ).toEqual({ bot: false });
  });

  it("flags a filled honeypot", () => {
    expect(
      checkIntakeBotSignals({ hp: "+1 555 0100", elapsedMs: 15_000 }),
    ).toEqual({ bot: true, reason: "honeypot" });
    // Non-string junk in the honeypot is also a bot.
    expect(checkIntakeBotSignals({ hp: 42, elapsedMs: 15_000 })).toEqual({
      bot: true,
      reason: "honeypot",
    });
  });

  it("flags submissions faster than about 2 seconds", () => {
    expect(checkIntakeBotSignals({ hp: "", elapsedMs: 400 })).toEqual({
      bot: true,
      reason: "too_fast",
    });
    expect(
      checkIntakeBotSignals({ hp: "", elapsedMs: MIN_FILL_MS - 1 }),
    ).toEqual({ bot: true, reason: "too_fast" });
  });

  it("flags missing or forged timing", () => {
    for (const elapsedMs of [undefined, null, "5000", Number.NaN, Infinity]) {
      expect(checkIntakeBotSignals({ hp: "", elapsedMs })).toEqual({
        bot: true,
        reason: "missing_timing",
      });
    }
    expect(checkIntakeBotSignals(undefined)).toEqual({
      bot: true,
      reason: "missing_timing",
    });
  });

  it("uses a plausible honeypot name that is not a real form field", () => {
    expect(HONEYPOT_FIELD).toBe("fax_number");
    expect(MIN_FILL_MS).toBe(2000);
  });
});
