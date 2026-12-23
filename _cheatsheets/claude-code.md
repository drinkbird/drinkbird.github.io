---
title: "Claude Code cheat sheet"
sheet_title: "Claude Code"
subtitle: "The terminal agent: the keys, commands and flags worth knowing"
excerpt: "A free two-page cheat sheet for Claude Code in the terminal: keys, commands, flags, CLAUDE.md, settings and extensions. Print-ready PDF for macOS or Windows and Linux."
series_order: 2
last_updated: 2026-12-23
pages: 2
notice: "This cheat sheet is independent. It isn't affiliated with, sponsored by or endorsed by Anthropic. Claude and Claude Code are trademarks of Anthropic, PBC."
companions: [claude-desktop, coding-agents]
image:
  feature: cheatsheet-claude-code-1x.jpg
  alt: "DrinkBird cheat sheet: Claude Code, the terminal agent"
downloads:
  - edition: "macOS"
    note: "Ctrl and Option keys"
    files:
      - label: "A4"
        file: drinkbird-claude-code-cheat-sheet-macos-a4.pdf
      - label: "US Letter"
        file: drinkbird-claude-code-cheat-sheet-macos-letter.pdf
  - edition: "Windows & Linux"
    note: "Ctrl and Alt keys"
    files:
      - label: "A4"
        file: drinkbird-claude-code-cheat-sheet-windows-a4.pdf
      - label: "US Letter"
        file: drinkbird-claude-code-cheat-sheet-windows-letter.pdf
previews:
  - file: page-1.jpg
    alt: "Page 1 of the Claude Code cheat sheet: keys, prompts, permission modes and sessions"
  - file: page-2.jpg
    alt: "Page 2 of the Claude Code cheat sheet: CLAUDE.md, settings, extensions and flags"
contents:
  - "**Getting started:** install, sign in and `/init` on macOS, Windows or Linux"
  - "**Keys:** the shortcuts you'll use all day, new lines, prompt editing, and what `/`, `!` and `@` do"
  - "**Permission modes:** all six, what each one runs without asking, and how to switch"
  - "**Sessions and context:** `/clear`, `/compact`, `/rewind`, `/resume`, background work, model and effort"
  - "**CLAUDE.md:** where each file lives, how to write rules Claude follows, and a starter file"
  - "**Settings and permissions:** which file wins, and allow and deny rules"
  - "**Extensions:** skills, subagents, hooks, MCP servers and plugins, with a skill and a hook you can copy"
  - "**Flags and scripting:** the flags worth knowing, `claude -p` in pipes and CI, and handing a session to the desktop app, the cloud or your phone"
sources:
  - title: "Interactive mode"
    url: "https://code.claude.com/docs/en/interactive-mode"
  - title: "Commands"
    url: "https://code.claude.com/docs/en/commands"
  - title: "CLI reference"
    url: "https://code.claude.com/docs/en/cli-reference"
  - title: "How Claude remembers your project"
    url: "https://code.claude.com/docs/en/memory"
  - title: "Settings files and precedence"
    url: "https://code.claude.com/docs/en/settings"
  - title: "Permission modes"
    url: "https://code.claude.com/docs/en/permission-modes"
  - title: "Hooks"
    url: "https://code.claude.com/docs/en/hooks"
  - title: "Skills"
    url: "https://code.claude.com/docs/en/skills"
  - title: "Subagents"
    url: "https://code.claude.com/docs/en/sub-agents"
  - title: "MCP"
    url: "https://code.claude.com/docs/en/mcp"
  - title: "Advanced setup"
    url: "https://code.claude.com/docs/en/setup"
updates:
  - date: 2026-12-23
    text: "`AGENTS.md` is read only when there's no `CLAUDE.md`. Accept edits also runs `sed` and `rm` in your project without asking. In Plan, file edits wait for your approval, but shell commands can still change files. A message you queue reaches Claude after its current step. In hooks, exit code 2 blocks the call in `PreToolUse`, not in `PostToolUse`. Homebrew installs update with `brew upgrade`."
---
Claude Code works in your terminal, and most of what makes it fast is a key, a slash command or a line in a settings file. This sheet puts them on one double-sided page: working in a session on the front, memory, settings and extensions on the back.

Pick the edition for your keyboard. The macOS edition spells out Ctrl and Option; the Windows & Linux edition shows Ctrl and Alt. Both print on A4 or US Letter without scaling.
