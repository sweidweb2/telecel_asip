import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Text Pack v2 §03: British English in running copy. "Program" is allowed only
 * in the ASIP name ("Africa Startup Initiative Program") and the approved
 * lock-up ("A Telecel Group Program").
 */
const ROOT = process.cwd();

const PUBLIC_COPY_DIRS = [
  "constants",
  "components/marketing",
  "components/layout",
  "app/[locale]",
  "lib/seo",
  "lib/marketing",
];

/** Staff-only, stored-value or redirect files (not public running copy). */
const EXCLUDED = [
  /\.test\.tsx?$/,
  /editor-help\.ts$/,
  /admin/,
  /dashboard-nav/,
  /staff-nav/,
  /legacy-redirects\.ts$/,
  /blog-ui\.ts$/, // stored CMS category value "Program Updates"
];

const ALLOWED = [
  "Africa Startup Initiative Program",
  "A Telecel Group Program",
  "a Telecel Group Program",
];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory()
      ? walk(path)
      : /\.(ts|tsx)$/.test(name)
        ? [path]
        : [];
  });
}

function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
}

describe("British English in public copy", () => {
  it('uses "programme" everywhere except the ASIP name and lock-up', () => {
    const offenders: string[] = [];

    for (const dir of PUBLIC_COPY_DIRS) {
      for (const file of walk(join(ROOT, dir))) {
        const rel = relative(ROOT, file).replaceAll("\\", "/");
        if (EXCLUDED.some((pattern) => pattern.test(rel))) continue;

        let text = stripComments(readFileSync(file, "utf8"));
        for (const allowed of ALLOWED) text = text.replaceAll(allowed, "");

        // Only look inside string literals, not identifiers like `programme`.
        const strings = text.match(/"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g) ?? [];
        for (const literal of strings) {
          if (/\b[Pp]rograms?\b/.test(literal)) {
            offenders.push(`${rel}: ${literal.slice(0, 80)}`);
          }
        }
      }
    }

    expect(offenders).toEqual([]);
  });
});
