#!/usr/bin/env bash
# Claude Code Stop hook: run the site checks before the agent may finish.
# Exit 2 blocks the stop and hands stderr back to the agent as feedback.
input=$(cat)
cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/..}" || exit 0

# Second attempt in a row: let it stop, so a check the agent cannot fix
# ends in a report to me instead of a loop.
if [ "$(jq -r '.stop_hook_active // false' <<<"$input")" = "true" ]; then
  exit 0
fi

# Nothing changed, nothing to check.
if [ -z "$(git status --porcelain)" ]; then
  exit 0
fi

bash scripts/check.sh >/dev/null || exit 2
