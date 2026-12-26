#!/bin/bash
# Runs the repo's checks. Does nothing until package.json defines the scripts.
# Used by the Stop hook (.claude/settings.json) and by CI.
cd "$(dirname "$0")/.." || exit 1
[ -f package.json ] || { echo "check.sh: no package.json, nothing to check."; exit 0; }
export CI=true   # stops test runners from starting in watch mode
fail=0
for s in lint typecheck test validate:html test:a11y; do
  # Skip npm's placeholder test script, which always fails.
  if [ "$s" = test ] && grep -q 'no test specified' package.json; then continue; fi
  npm run --if-present --silent "$s" || { echo "check.sh: '$s' failed"; fail=1; }
done
exit $fail
