// check-spacing — enforces the spacing invariant recorded in
// docs/adr/0004-spacing-scale.md: every padding/margin/gap value in src/
// resolves to a --space-* token, never a literal. That includes control
// padding: buttons, tags, nav pills and chips take spacing steps like
// everything else, rather than a padding family of their own.
//
// Run with `npm run check:spacing`. Exits non-zero on a violation, so it
// can gate CI.
//
// There is no allow-list. Every length in a spacing declaration must be a
// token, including zero — --space-p0 exists so that "no spacing here" is
// a choice made from the scale rather than a literal the checker forgives.
// Border-width compensation reads --stroke-1 rather than a bare 1px,
// which is also more honest: it's compensating a border, so it should
// reference the border token.
//
// Relational units (%, ch, fr, vw) are not values and aren't checked;
// nor is anything inside a comment, so a comment quoting a board spec
// verbatim is safe.
//
// Anything else is a magic number: add it to the scale or round it onto
// an existing step. See ADR 0006.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

// fileURLToPath, not url.pathname — the repo path contains a space, which
// pathname leaves percent-encoded.
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(ROOT, 'src');
const EXTENSIONS = ['.css', '.astro'];

const SPACING_DECL =
  /(?:padding|margin|gap|row-gap|column-gap)(?:-(?:block|inline|top|right|bottom|left))?(?:-(?:start|end))?\s*:\s*([^;{}]*)/g;
// Two things count as a hard-coded length: a number carrying a length
// unit, and a bare `0`. Bare non-zero numbers are deliberately ignored —
// they're multipliers and divisors inside calc(), like the `2` in
// `calc(100% - (2 * var(--space-p3)))`, not lengths.
const LENGTH = /(?<![\w.-])(?:\d*\.?\d+(?:px|rem|em)|0(?![\w.%-]))(?![\w-])/g;

function walk(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return walk(full);
    return EXTENSIONS.some((e) => entry.endsWith(e)) ? [full] : [];
  });
}

// Blank out comments while preserving line numbers, so a comment quoting
// a board spec verbatim (`padding: 28px 64px 0`) isn't a violation.
function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (m) => '\n'.repeat((m.match(/\n/g) ?? []).length))
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, (m) => '\n'.repeat((m.match(/\n/g) ?? []).length));
}

const violations = [];

for (const file of walk(SRC)) {
  const lines = stripComments(readFileSync(file, 'utf8')).split('\n');

  lines.forEach((line, index) => {
    for (const [, value] of line.matchAll(SPACING_DECL)) {
      for (const [literal] of value.matchAll(LENGTH)) {
        violations.push({
          file: relative(ROOT, file),
          line: index + 1,
          literal,
          text: line.trim(),
        });
      }
    }
  });
}

if (violations.length === 0) {
  console.log('✓ spacing: every padding/margin/gap in src/ resolves to a token');
  process.exit(0);
}

console.error(`✗ spacing: ${violations.length} hard-coded value(s)\n`);
for (const v of violations) {
  console.error(`  ${v.file}:${v.line}  ${v.literal}`);
  console.error(`    ${v.text}\n`);
}
console.error('Use a --space-* step. If none fits, round onto the nearest one.');
console.error('See docs/adr/0006-no-untokenised-values.md.');
process.exit(1);
