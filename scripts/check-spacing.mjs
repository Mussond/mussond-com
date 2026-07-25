// check-spacing — enforces the spacing invariant recorded in
// docs/adr/0004-spacing-scale.md: every padding/margin/gap value in src/
// resolves to a --space-* token, never a literal. That includes control
// padding: buttons, tags, nav pills and chips take spacing steps like
// everything else, rather than a padding family of their own.
//
// Run with `npm run check:spacing`. Exits non-zero on a violation, so it
// can gate CI.
//
// Allowed literals, and why:
//   0 / 0px  — an explicit zero or a floor inside max(); no scale step
//              means "nothing", and inventing one would be worse.
//   1px      — border-width compensation. A control that thickens its
//              border on hover shaves 1px off its padding to keep its
//              outer box still (see .btn--utility in button.css). That's
//              arithmetic against the border, not a spacing choice.
//
// Anything else is a magic number: add it to the scale or round it onto
// an existing step.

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
const LENGTH = /(?<![\w.-])(\d*\.?\d+)(px|rem|em)(?![\w-])/g;
const ALLOWED = new Set(['0px', '1px']);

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
        if (ALLOWED.has(literal)) continue;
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
console.error('See docs/adr/0004-spacing-scale.md.');
process.exit(1);
