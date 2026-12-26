# Accessibility Standards

<!-- Managed by ClaudeOS: `claudeos.sh sync-standards` overwrites this folder. Put repo-specific rules in CODING_STANDARDS.local.md. -->

Read by `/mattpocock-skills:code-review` (Standards axis) together with `CODING_STANDARDS.md`. Judgement calls only: anything a tool can check belongs in a linter, hook or CI job (see "Enforce with tooling"). Rules in a repo's `CODING_STANDARDS.local.md` override this file.

Evidence: `docs/research/accessibility-standards.md` in ClaudeOS (primary sources, accessed 2026-12-19).

## Target

WCAG 2.2 AA. EN 301 549 V4.1.1 (2026-09) aligns with WCAG 2.2 AA, but V3.2.1 (WCAG 2.1 AA) stays the legal reference until the EU cites the new version. Building to 2.2 AA satisfies both. Don't map checks to 4.1.1 Parsing; it is removed in 2.2.

## Judgement calls

- Every interactive element works with the keyboard alone (2.1.1). Focus order follows meaning (2.4.3).
- Focus is always visible (2.4.7) and never fully hidden by sticky UI (2.4.11). Don't remove focus styles.
- Interactive targets are at least 24×24 CSS px, or have enough spacing (2.5.8).
- Visible label text is contained in the accessible name (2.5.3).
- Content reflows at 320 CSS px without two-dimensional scrolling (1.4.10). Component boundaries and state indicators reach 3:1 contrast (1.4.11).
- Alt text states the image's purpose. Decorative images use `alt=""`. If unsure, ask; never invent a description (1.1.1).
- Status messages are announced without moving focus (4.1.3).
- Custom widgets follow the matching ARIA Authoring Practices pattern and its keyboard model (w3.org/WAI/ARIA/apg/patterns/). Use a native element where one exists. (Native-first is common practice but was not confirmed on a W3C page in the research.)
- Page-level checks are reviewed on the rendered page: language, landmarks, headings, skip link (3.1.1, 2.4.1).
- A passing automated check is the floor. Interactive changes need a manual keyboard and screen-reader check, noted in the PR. Deque's own figure is that axe finds up to 57% of issues by volume.

## References (copies from the local a11y-wcag-assessment skill)

Use these to look up criteria, axe rules and test ideas. They are reference data, not rules.

- `references/wcag-criteria-by-type.md`: which WCAG criteria apply to which component types. Levels agree with W3C for the criteria the research spot-checked.
- `references/axe-rules.json`: axe 4.11 rule index (100 rules, snapshot 2026-03-29) with WCAG and EN 301 549 mappings. Spot-checked against Deque's rule descriptions; the rest is unverified.
- `references/criteria-web.json`: Atomica11y's per-component web test checklists (keyboard, screen reader, expected output). Third-party, not a primary standards owner; not verified. Use for test-procedure ideas only.
- `references/atomica11y.md`: index and notes for the Atomica11y data above. Same caveat.

## Enforce with tooling

- **Lint:** `eslint-plugin-astro` `jsx-a11y-strict`. The configs are arrays: spread them, never `.rules`. Prove a rule is active with a deliberate failing `<img>` without `alt`. `eslint-plugin-astro` 3.2.x needs ESLint 10 or later, while `eslint-plugin-jsx-a11y` 6.10.2 supports only up to ESLint 9, so use the `eslint-plugin-jsx-a11y-x` fork.
- **Built HTML:** `html-validate` with `standard`, `document` and `a11y` presets together.
- **Rendered pages:** axe with `runOnly` tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`. Tags are not cumulative, so list each. `target-size` is off by default and must be enabled explicitly.
- Pa11y's default runner (HTML_CodeSniffer) isn't confirmed to cover WCAG 2.2. Prefer the axe runner.
