#!/usr/bin/env bash
# Local "definition of done" for this site: build, internal links, typos.
# One command, one exit code. Quiet on success, specific on failure.
# External links (lychee) stay in CI as a soft check: the web breaks links
# on its own schedule, and that should not block a change.
set -uo pipefail
cd "$(dirname "$0")/.."

log=$(mktemp)
trap 'rm -f "$log"' EXIT
fail=0

if ! bundle exec jekyll build --quiet >"$log" 2>&1; then
  echo "check: jekyll build failed" >&2
  tail -n 20 "$log" >&2
  exit 1
fi

npm run --silent pagefind >"$log" 2>&1 || {
  echo "check: pagefind index failed" >&2; tail -n 20 "$log" >&2; exit 1; }

if ! htmlproofer ./_site --disable-external --allow-hash-href \
     --ignore-empty-alt --no-enforce-https --ignore-urls '/^mailto:\?/' \
     >"$log" 2>&1; then
  echo "check: broken internal links or images" >&2
  sed -n '/failures were found/,$p' "$log" | grep -v '^$' | head -n 40 >&2
  fail=1
fi

if ! typos --format brief >&2; then
  echo "check: typos found (see _typos.toml before adding a word to the allowlist)" >&2
  fail=1
fi

[ "$fail" -eq 0 ] && echo "check: ok"
exit "$fail"
