import type { Locale } from "@/constants/locales";

type CuratableRow = {
  name: string | null;
  org: string | null;
  link: string | null;
};

/**
 * Not partners on ASIP's own page: ASIP itself and its parent Telecel Group.
 * Startupbootcamp is held back until its status / permission is cleared.
 */
const NOT_PUBLIC_PARTNER = /^(asip|telecel( group)?)$|startupbootcamp/i;

function normaliseLink(link: string | null): string | null {
  if (!link?.trim()) return null;
  try {
    const url = new URL(link.trim());
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    const path = url.pathname.replace(/\/+$/, "");
    return `${host}${path}`;
  } catch {
    return link.trim().toLowerCase();
  }
}

/**
 * Text Pack v2 §10 / §16: show only partners that read as complete and
 * credible. Drops self-references and hidden partners, and keeps a shared
 * website on the first partner only, so two entries never point to the
 * same site (e.g. a hub run by the same organisation).
 */
export function curatePublicPartners<T extends CuratableRow>(rows: T[]): T[] {
  const seenLinks = new Set<string>();
  const result: T[] = [];

  for (const row of rows) {
    const name = row.name?.trim() ?? "";
    if (!name || NOT_PUBLIC_PARTNER.test(name)) continue;

    const key = normaliseLink(row.link);
    if (key && seenLinks.has(key)) {
      result.push({ ...row, link: null });
      continue;
    }
    if (key) seenLinks.add(key);
    result.push(row);
  }

  return result;
}

/**
 * Ecosystem partners named in the pack's "Partner proof" line, in pack order.
 * Each matches a partner's name or organisation.
 */
const PACK_PROOF_PARTNERS: ReadonlyArray<{
  match: RegExp;
  label: Record<Locale, string>;
}> = [
  { match: /startupbootcamp/i, label: { en: "Startupbootcamp AfriTech", fr: "Startupbootcamp AfriTech" } },
  { match: /\baws\b|amazon web services/i, label: { en: "AWS", fr: "AWS" } },
  { match: /\bgoogle\b/i, label: { en: "Google", fr: "Google" } },
  { match: /\bmicrosoft\b/i, label: { en: "Microsoft", fr: "Microsoft" } },
  { match: /\bibm\b/i, label: { en: "IBM", fr: "IBM" } },
  { match: /\bfmo\b/i, label: { en: "FMO", fr: "FMO" } },
  { match: /united nations|\bundp\b|\bun\b/i, label: { en: "the United Nations", fr: "les Nations unies" } },
  { match: /\bvc4a\b/i, label: { en: "VC4A", fr: "VC4A" } },
];

function joinList(items: string[], locale: Locale): string {
  if (items.length <= 1) return items.join("");
  const last = items[items.length - 1];
  const and = locale === "fr" ? " et " : " and ";
  return `${items.slice(0, -1).join(", ")}${and}${last}`;
}

/**
 * "ASIP has worked with ecosystem partners including …" naming only partners
 * that actually appear on the page. Empty string when none are shown.
 */
export function ecosystemPartnersSentence(
  locale: Locale,
  visible: ReadonlyArray<Pick<CuratableRow, "name" | "org">>,
): string {
  const named = PACK_PROOF_PARTNERS.filter(({ match }) =>
    visible.some((p) => match.test(p.name ?? "") || match.test(p.org ?? "")),
  ).map(({ label }) => label[locale]);

  if (named.length === 0) return "";
  const list = joinList(named, locale);
  return locale === "fr"
    ? `ASIP a travaillé avec des partenaires de l’écosystème, dont ${list}.`
    : `ASIP has worked with ecosystem partners including ${list}.`;
}
