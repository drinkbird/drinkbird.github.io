---
title: "Coding agents cheat sheet"
sheet_title: "Coding agents"
subtitle: "Brief, steer, check and review any coding agent"
excerpt: "A free two-page cheat sheet for working with coding agents such as Claude Code, Codex, Copilot and Cursor: briefs, context files, steering, a review checklist for agent-written code, sub-agents and security. Print-ready PDF on A4 or US Letter."
series_order: 4
last_updated: 2026-12-23
pages: 2
notice: "Product names on the sheet are trademarks of their owners. The sheet isn't affiliated with or endorsed by any of them."
companions: [claude-code]
image:
  feature: cheatsheet-coding-agents-1x.jpg
  alt: "DrinkBird cheat sheet: Coding agents, how to brief, steer, check and review any coding agent"
downloads:
  - edition: "Print-ready PDF"
    files:
      - label: "A4"
        file: drinkbird-coding-agents-cheat-sheet-a4.pdf
      - label: "US Letter"
        file: drinkbird-coding-agents-cheat-sheet-letter.pdf
previews:
  - file: page-1.jpg
    alt: "Page 1 of the coding agents cheat sheet: the loop, the brief, context files, steering a session and prompts worth reusing"
  - file: page-2.jpg
    alt: "Page 2 of the coding agents cheat sheet: checks, a review checklist, sub-agents, security and what to hand off"
contents:
  - "**The loop:** explore, plan, build, check and review, and when to skip the plan"
  - "**The brief:** goal, context, constraints and done when, with a before-and-after prompt"
  - "**Context files:** which tools read `AGENTS.md`, `CLAUDE.md` or `GEMINI.md`, what goes in, what stays out, and a starter file"
  - "**Steering:** when to interrupt, when to start over, save points, parallel worktrees, and the rules to enforce instead of asking"
  - "**Checks and review:** pass-or-fail checks, the signs that call for a closer look, and a ten-point checklist for agent-written code"
  - "**Sub-agents:** when fresh eyes are worth the tokens, four fresh-eyes checks, and how to brief one"
  - "**Security:** approvals, the lethal trifecta, instructions hidden in what the agent reads, secrets, and unattended runs"
  - "**What to hand off** and what to keep, plus the habits that make agents pay off"
sources:
  - title: "Best practices for Claude Code"
    url: "https://code.claude.com/docs/en/best-practices"
  - title: "Codex best practices"
    url: "https://developers.openai.com/codex/learn/best-practices"
  - title: "Best practices for using GitHub Copilot to work on tasks"
    url: "https://docs.github.com/en/copilot/tutorials/cloud-agent/get-the-best-results"
  - title: "AGENTS.md"
    url: "https://agents.md/"
  - title: "How Claude remembers your project: CLAUDE.md and AGENTS.md"
    url: "https://code.claude.com/docs/en/memory"
  - title: "Provide context with GEMINI.md files"
    url: "https://geminicli.com/docs/cli/gemini-md/"
  - title: "How we built our multi-agent research system (Anthropic)"
    url: "https://www.anthropic.com/engineering/built-multi-agent-research-system"
  - title: "The lethal trifecta for AI agents (Simon Willison)"
    url: "https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/"
  - title: "2025 GenAI Code Security Report (Veracode)"
    url: "https://www.veracode.com/press-release/ai-generated-code-poses-major-security-risks-in-nearly-half-of-all-development-tasks-veracode-research-reveals/"
  - title: "We Have a Package for You! Package hallucinations by code-generating LLMs (USENIX Security 2025)"
    url: "https://www.usenix.org/conference/usenixsecurity25/presentation/spracklen"
  - title: "Early-2025 AI and experienced open-source developer productivity (METR)"
    url: "https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/"
  - title: "We are changing our developer productivity experiment design (METR, 2026)"
    url: "https://metr.org/blog/2026-02-24-uplift-update/"
  - title: "2025 State of AI-assisted Software Development (DORA)"
    url: "https://dora.dev/dora-report-2025/"
  - title: "The bottleneck AI just moved"
    url: "/ai-bottleneck/"
  - title: "Why AI speed won't save your system"
    url: "/ai-speed/"
  - title: "Fresh eyes on demand: AI sub-agents and the curse of knowledge"
    url: "/fresh-eyes-on-demand-ai-sub-agents-and-the-curse-of-knowledge/"
updates:
  - date: 2026-12-23
    text: "METR now calls its 2025 slowdown result out of date and thinks a speedup is likely. In some tools, sub-agents also load the repo's context file."
---
What you get from a coding agent depends on the brief it gets, the checks it can run and the review that follows. This sheet puts those habits on one double-sided page: getting good work out of an agent on the front, and checking that work and staying in control on the back.

It works with any agent. Where tools differ, such as which context file they read, the sheet says so. The thinking behind it is in two posts on this blog: [The bottleneck AI just moved]({{ site.baseurl }}/ai-bottleneck/) and [Fresh eyes on demand]({{ site.baseurl }}/fresh-eyes-on-demand-ai-sub-agents-and-the-curse-of-knowledge/).
