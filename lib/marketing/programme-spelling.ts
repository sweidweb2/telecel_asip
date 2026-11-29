/**
 * Text Pack v2 §03: British "programme" in running copy. "Program" stays only
 * in the ASIP name ("Africa Startup Initiative Program") and the Telecel
 * lock-up ("A Telecel Group Program").
 *
 * Applied when CMS text is shown publicly, so older stored posts read
 * correctly without depending on a database clean-up.
 */
const PROGRAM_WORD = /(?<!Initiative |Group )\b([Pp])rogram\b(?!me)/g;

export function toProgrammeSpelling(text: string): string;
export function toProgrammeSpelling(text: string | null): string | null;
export function toProgrammeSpelling(text: string | null): string | null {
  if (!text) return text;
  return text.replace(PROGRAM_WORD, (_, p: string) => `${p}rogramme`);
}

/**
 * Public "Sources" list: only real web links. Internal working paths
 * (e.g. "Docs/…/Report.pdf") are editorial notes, not reader-facing sources.
 */
export function publicSources(sources: readonly string[] | null): string[] {
  return (sources ?? []).filter((source) => /^https?:\/\/\S+$/i.test(source.trim()));
}
