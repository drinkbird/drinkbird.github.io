# add to ~/.zshrc or ~/.bashrc
# usage: new-post "On rate limiting"
#    or: new-post promote _drafts/half-formed-thought-about-queues.md
new-post() {
  local cmd="${1:-}"
  if [[ "$cmd" == "promote" && -f "$2" ]]; then
    # promote a draft: rename with today's date, move into _posts/
    local base
    base="$(basename "$2")"
    local dated="_posts/$(date +%Y-%m-%d)-${base}"
    git mv "$2" "$dated"
    echo "Promoted to $dated"
    return
  fi
  # otherwise create a new draft-shaped post
  local title="$1"
  local slug
  slug="$(echo "$title" | tr '[:upper:]' '[:lower:]' \
    | sed -E 's/[^a-z0-9]+/-/g; s/^-+|-+$//g')"
  local file="_posts/$(date +%Y-%m-%d)-${slug}.md"
  cat > "$file" <<EOF
---
layout: post
title: "${title}"
description: ""
date: $(date +%Y-%m-%d)
tags: []
---

EOF
  echo "Created $file"
  ${EDITOR:-vi} "$file"
}
