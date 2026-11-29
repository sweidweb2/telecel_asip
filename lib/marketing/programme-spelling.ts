/**
 * Text Pack v2 §03: British "programme" in running copy. "Program" stays only
 * in the ASIP name ("Africa Startup Initiative Program") and the Telecel
 * lock-up ("A Telecel Group Program").
 *
 * Applied when CMS text is shown publicly, so older stored posts read
 * correctly without depending on a database clean-up.
 */
const PROGRAM_WORD = /(?<!Initiative |Group )\b([Pp])rogram\b(?!me)/g;
/** Pack British form "towards" (About copy uses it); US "toward" in stored text. */
const TOWARD_WORD = /\b([Tt])oward\b/g;
/** A straight apostrophe between two letters, never one that quotes an HTML attribute. */
const APOSTROPHE_IN_WORD = /([A-Za-zÀ-ÿ])'([A-Za-zÀ-ÿ])/g;

export function toProgrammeSpelling(text: string): string;
export function toProgrammeSpelling(text: string | null): string | null;
export function toProgrammeSpelling(text: string | null): string | null {
  if (!text) return text;
  return text
    .replace(PROGRAM_WORD, (_, p: string) => `${p}rogramme`)
    .replace(TOWARD_WORD, (_, t: string) => `${t}owards`)
    // Pack typography: curly apostrophe inside words (ASIP’s, Africa’s).
    .replace(APOSTROPHE_IN_WORD, "$1’$2");
}

/**
 * Public "Sources" list: only real web links. Internal working paths
 * (e.g. "Docs/…/Report.pdf") are editorial notes, not reader-facing sources.
 */
export function publicSources(sources: readonly string[] | null): string[] {
  return (sources ?? []).filter((source) => /^https?:\/\/\S+$/i.test(source.trim()));
}
