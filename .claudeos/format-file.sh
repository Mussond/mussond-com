#!/bin/bash
# PostToolUse hook: format the edited file with Prettier, if the repo has it installed.
cd "$(dirname "$0")/.." || exit 0
f=$(jq -r '.tool_input.file_path // empty')
[ -n "$f" ] && [ -f "$f" ] && [ -x node_modules/.bin/prettier ] && node_modules/.bin/prettier --write --ignore-unknown "$f" >/dev/null 2>&1
exit 0
