# Coding Standards

<!-- Managed by ClaudeOS: `claudeos.sh sync-standards` overwrites this file. Put repo-specific rules in CODING_STANDARDS.local.md. -->

Read by `/mattpocock-skills:code-review` (Standards axis), not during implementation. Judgement calls only: anything a tool can check belongs in a linter, hook or CI job (see "Enforce with tooling"). Rules in a repo's `CODING_STANDARDS.local.md` override this file.

Accessibility has its own file: `accessibility/ACCESSIBILITY_STANDARDS.md`. Review against both.

Evidence: `docs/research/coding-standards.md` (primary sources, accessed 2026-12-19). Out of scope here: design tokens, component API/versioning.

## TypeScript and JavaScript

Adopted from the Google TypeScript style guide (google.github.io/styleguide/tsguide.html). No preset here enforces these by default, so review them.

- Use named exports, not default exports. Astro pages, layouts and config files that require a default export are exempt.
- Use `const` by default, `let` only when reassigning, never `var`.
- Avoid `any`. Use a specific type, or `unknown` with narrowing.
- Avoid non-null assertions (`x!`) unless there's an obvious reason, and comment why it's safe.
- Do not use `@ts-ignore` or `@ts-nocheck`. Do not use `namespace`; use ES modules.
- Use `===` and `!==` (`== null` is allowed to cover null and undefined).
- Names: UpperCamelCase for types, classes and interfaces; lowerCamelCase for variables, functions and properties; CONSTANT_CASE for global constants. Treat acronyms as words (`loadHttpUrl`).
- Use `/** */` for documentation a reader needs and `//` for implementation notes. Don't restate names or types in `@param` text.
- Keep style-only changes out of unrelated changes.

## Astro

- Use `import type` for type-only imports.
- `astro dev` is not type checking. `astro check` must pass before a build.

## React

- Components and hooks are pure.
- React calls components and hooks. Never call a component function directly.
- Follow the Rules of Hooks. The lint rules cover only part of this, so keep it as a review criterion too.

## CSS naming

- Use BEM with a project prefix (`app-block__element--modifier`), one prefix per project.
- No `Block__Element__Element--Modifier`. Avoid multiple elements in a class name.
- Each class has a single purpose. Don't build element or modifier names by nesting with `&`. Nest no more than 3 levels.

## Design shape

Prefer deep modules: a small interface with a lot of behaviour behind it.

- A new module hides a decision or some work from its callers. Don't add a wrapper that only passes its arguments on.
- Callers don't need to know a module's internal order of steps or data layout to use it correctly.
- The same logic lives in one module, not repeated in each caller.
- Don't add options, parameters or layers for needs the spec doesn't have.

## Tests

- Every change to logic or behaviour ships with a test that fails without it. A bug fix ships a regression test.
- Copy, markup and styling changes don't need a test.
- Test through the module's interface, not its internals, so a refactor doesn't break the test.
- Each ticket says `Tests: required (behaviour)` or `Tests: none (reason)`. The change matches its ticket.

## Enforce with tooling, not prose

When `/retro` finds a mechanical mistake, build the check instead of adding a rule here. Accessibility tooling is listed in the accessibility file. Verified setup notes:

- **Type checking:** extend an Astro tsconfig preset (`strict` or `strictest`) and run `astro check`.
- **Linting:** `typescript-eslint` presets (`recommended`, `recommended-type-checked`; `strict-type-checked` only if the team is highly proficient). `eslint-plugin-astro` `recommended`, spreading the config arrays. `eslint-plugin-react-hooks` `recommended`.
- **Formatting:** Prettier with `prettier-plugin-astro`, run by a `PostToolUse` hook on `Edit|Write`. It misses files changed through shell commands such as `sed -i`.
- **CSS:** Stylelint with `stylelint-config-standard`, but override `selector-class-pattern`, because its kebab-case rule rejects BEM `__` and `--`.
- **Stop gate:** a `Stop` hook running the repo's `lint`, `typecheck`, `test`, `validate:html` and `test:a11y` scripts, where defined (exit code 2 blocks). Claude Code ends the turn anyway after eight blocked stops in a row.

## Keeping this file useful

- Each line is verifiable. Keep the file under 200 lines.
- Don't duplicate what lint enforces. Point to the command (`npm run lint`) instead.
- A recurring correction becomes a lint rule or hook, not a longer file.
