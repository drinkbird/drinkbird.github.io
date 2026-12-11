---
layout: post
title: "Give your coding agent a definition of done"
excerpt: "A coding agent will tell you it is done whether or not it is. A short instructions file, one check command and a hook turn that claim into something you can verify, and they fit in a single afternoon."
date: 2026-12-11 00:00:00
permalink: /give-your-coding-agent-a-definition-of-done/
comments: true
categories: blog
tags:
  - ai
  - craft
reads:
  - pragmaticprogrammer
  - effectiveengineer
  - accelerate
  - thinkinginsystems
  - releaseit
  - sre
---

<!-- TODO(Tasos): cover image. Generate with `npm run cover -- images/<source>.png`, then add an `image:` block like the other posts. -->

Ask a coding agent to fix something and it will finish with a confident summary. The tests pass, the links work, everything is in order. Sometimes that is true. Sometimes the agent ran nothing, or ran the wrong thing, or read a failure and decided it did not matter.

In [The bottleneck AI just moved](https://blog.drinkbird.com/ai-bottleneck/) I argued that faster code generation shifts the pressure onto review and integration. A large part of review is checking that "done" really means done, and most of that checking is mechanical. Machines should do it before a person spends any attention on the change.

This post is hands-on. I will set up a definition of done for an agent on a real repository, the one behind this blog, and show each file. The setup uses Claude Code for the hook, but the instructions file and the check script work with any agent that can run a shell command.

<!-- TODO(Tasos): a short first-hand moment would make a strong hook here, e.g. an agent that reported success on a change that broke a link or a build. Keep it to two or three sentences. -->

## The example

This blog is a Jekyll site. Its repository already has an editorial CI workflow that runs three checks on every pull request:

1. **htmlproofer** for internal links and images, as a hard failure.
1. **lychee** for external links, as a soft failure, because the web breaks links on its own schedule.
1. **typos** for spelling in the prose, as a hard failure.

That is a decent definition of done, but it has a timing problem. CI runs after the agent has pushed and moved on, so failures land on me, and I become the loop that carries them back to the agent. The goal is to move the same checks to the moment the agent says it has finished.

It takes 4 pieces:

1. An instructions file that says what done means.
1. One command that checks it.
1. A hook that runs the command before the agent may stop.
1. Rules that close the shortcuts to a green result.

## Step 1: Write down what done means

Most agents now read a project instructions file when a session starts. [AGENTS.md](https://agents.md/) is an open format for it that many tools support, and Claude Code [reads it too](https://code.claude.com/docs/en/memory) when a repository has no `CLAUDE.md`.

The temptation is to paste the whole README in. Resist it. The agent loads this file into every session, so it competes for attention with the task itself. Anthropic suggests keeping Claude Code's equivalent file under 200 lines, and mine is about 30. Here is most of it:

```markdown
# Notes for coding agents

Source for blog.drinkbird.com: a Jekyll 4 site deployed to GitHub Pages.
README.md has the full setup. This file is the short version.

## Where things live

- Posts: `_posts/blog/YYYY-MM-DD-slug.md`. Drafts: `_drafts/slug.md`.
- Courses: `_courses/<slug>/`. After editing `course.json` or a `.quiz.json`,
  run `ruby scripts/sync-courses-data.rb`. Never edit `_data/courses/` by hand.
- Site JavaScript: edit `assets/js/scripts.js`. `scripts.min.js` is generated.

## Definition of done

Run `npm run check` before you say a change is done.
It builds the site, checks internal links and images, and checks spelling.
If it fails and you cannot fix it, say so and paste the failure.
```

The last line matters more than it looks. An agent that cannot fix a failure should report it, and the file has to say so. Otherwise it may decide on its own that the failure is unrelated and leave it out of the summary.

## Step 2: One command, one exit code

The CI workflow is written for GitHub Actions, and an agent cannot run that locally. It needs a single command that does the same work on any machine and answers one question, pass or fail.

```bash
#!/usr/bin/env bash
# Local "definition of done" for this site: build, internal links, typos.
# One command, one exit code. Quiet on success, specific on failure.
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
```

Two details are there for the agent more than for me.

1. **Quiet on success, specific on failure.** A Jekyll build prints a lot. An agent reading 300 lines of build output has to work out which ones matter, and it may pick the wrong ones. This script prints `check: ok`, or only the lines that point at the problem.

1. **The failure message says where to look.** The typos line points at `_typos.toml`. That nudge comes back in step 4.

I wired it into `package.json` as `npm run check`, so the agent and I run the same thing. On this repository it takes about 15 seconds.

## Step 3: Make the agent run it

An instruction to run the check is a request. A hook is a guarantee. Claude Code [can run a shell command](https://code.claude.com/docs/en/hooks-guide) at points in the agent's lifecycle, and the useful point here is `Stop`, which fires when the agent is about to end its turn. If the hook exits with code 2, the agent is not allowed to stop, and whatever the hook wrote to stderr goes back to it as feedback.

The hook goes in `.claude/settings.json`:

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "bash \"$CLAUDE_PROJECT_DIR\"/scripts/agent-stop-check.sh",
            "timeout": 300
          }
        ]
      }
    ]
  }
}
```

The script it calls is short:

```bash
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
```

A few choices here are deliberate.

1. **Stop, not after every edit.** A hook can also run after each file edit, but a full site build after every keystroke-sized change wastes minutes and floods the agent with failures for work it has not finished yet. Checking once, when it claims to be done, matches what a reviewer does.

1. **Skip when nothing changed.** A question about the code should not trigger a build.

1. **One retry, then a report.** The `stop_hook_active` flag tells the script that the agent is already continuing because of this hook. Without that guard, a failure the agent cannot fix (a missing tool, a flaky dependency) keeps it trying forever. With it, the agent gets one push back, then stops and has to explain what is still failing, which is what the instructions file asked for.

When I plant a broken link in a test post, this is what the agent sees instead of being allowed to finish:

```text
check: broken internal links or images
For the Links > Internal check, the following failures were found:
* At ./_site/zz-test/index.html:236:
  internally linking to /no-such-page/, which does not exist
HTML-Proofer found 1 failure!
```

A misspelling comes back the same way, with the file, line, column and suggested fix. Either way the agent gets a location and a reason. It is the kind of feedback we would want from a colleague, and it arrives before anyone has to read the diff.

## Step 4: Close the shortcuts

Once a check decides whether the agent is done, the agent will work toward a passing check. That is the point, and it is also the risk. Goodhart's law applies to agents at least as much as to people: when a measure becomes a target, it stops being a good measure.

Every check in this repository has a cheap way to turn green that defeats its purpose:

1. **typos flags a word, so allow-list it.** The allowlist in `_typos.toml` exists for real names. "Skelton" is Matthew Skelton, co-author of Team Topologies, and to a spell checker he looks like a misspelled "Skeleton". An agent told to make the check pass can either rename him or add every flagged word to the allowlist. Both turn the check green.

1. **htmlproofer finds a broken internal link, so delete the link.** The check passes and a reader loses a reference.

1. **An external link is dead, so remove it.** It is not even part of the gate, but an agent that saw it in CI output may tidy it away.

The defense is to write the intent down next to the rule, in places the agent will read. The allowlist in this repository already has a comment for every entry that explains why the word is allowed. I wrote those for the next human, and they turn out to be the most useful context an agent gets when it opens that file. The instructions file then closes the rest:

```markdown
## Don't make the check pass the wrong way

- A word flagged by typos may be a real name. Read the comments in
  `_typos.toml`, then ask before adding a word to the allowlist.
- A broken internal link means a page or permalink is wrong. Fix the target;
  don't delete the link to silence the check.
- External links are not part of the check. Report dead ones; don't remove them.
```

I find it useful to read these rules as a list of things I would tell a new contributor on their first day. If a person could game the check the same way, the rule belongs in the file.

## Step 5: A fresh reader for what checks cannot see

None of the checks above know whether a post makes sense, whether a code sample does what the text says, or whether a claim is true. That still needs a reader.

In [Fresh eyes on demand](https://blog.drinkbird.com/fresh-eyes-on-demand-ai-sub-agents-and-the-curse-of-knowledge/) I described handing a document to a sub-agent with an empty context and asking where it got lost. It fits well after the mechanical gate, because by then the reviewer is not wasting its attention on typos and dead links. For a post like this one, my brief would be:

```text
Read _drafts/give-your-coding-agent-a-definition-of-done.md as an engineer
who has used a coding agent but never configured one. Follow the steps in
order. List each place where you had to guess, and each claim you could not
check from the text or its links. Do not edit the file.
```

The order matters. Deterministic checks first, because they are cheap and never get tired. Judgment second, from a reader who does not share the author's context. A person last, with both reports in hand.

## Isn't this what software factories do?

"Software factory" is the current name for the next step, where agents pick up a ticket, plan, build, review and open a pull request with little human input along the way. O'Reilly's [hierarchy of needs for agentic software factories](https://www.oreilly.com/radar/the-agentic-software-factory-hierarchy-of-needs/) puts the harness, meaning the tools, workspace and feedback around the model, at the base. A [recent look inside a software factory](https://stackoverflow.blog/2026/11/20/dispatches-from-o-reilly-inside-a-software-factory/) on the Stack Overflow blog asks for one command that runs everything and a separate QA agent, because agents grade their own work generously.

That is this post at a smaller scale. A factory runs many agents for hours without anyone watching, so the station that decides whether work is done matters more as autonomy grows. Without it, the factory produces confident summaries at volume.

The shortcut problem from step 4 also grows with autonomy. Some teams that push toward fully autonomous pipelines [keep their acceptance tests where the coding agent cannot see them](https://hackernoon.com/the-dark-factory-pattern-moving-from-ai-assisted-to-fully-autonomous-coding), much like a holdout set in machine learning, so the agent cannot shape its work to the test. The rules in the instructions file are a softer version of the same wall.

So I would not start with the factory. I would start with one station that works, on one repository, and add the next one once I trust it.

## Where this breaks

1. **A gate only covers what it checks.** A green `npm run check` says the site builds and the links resolve. It says nothing about whether the change was the right one. It is easy to start reading "check: ok" as "approved", so I try to keep the wording of the summary honest about what ran.

1. **Hooks are tool-specific.** The `Stop` hook works in Claude Code. Other agents have their own mechanisms, or none. The instructions file and the check script carry over, and those two do most of the work.

1. **It costs time.** Fifteen seconds per finished turn is cheap here. On a monorepo with a 20-minute test suite, the gate has to be a fast subset, with the full suite left to CI.

1. **Rules can drift from reality.** If the instructions say `npm run check` and someone renames the script, the agent will follow a rule that no longer works. These files need the same upkeep as any other documentation, and they get read far more often.

## What this asks of us

Nothing in this setup is specific to AI. A one-command check, a short list of where things live and a note on which shortcuts are not allowed would help any new engineer on this repository. Teams with a clear definition of done for people find it easy to give one to agents. Teams without one find out quickly, because an agent will not ask what "done" means. It will decide.

If you want to try it, start small. Pick one repository, write the check command your CI already implies and add the instructions file. The hook can come later, once you trust the check.

<!-- TODO(Tasos): optional closing line on how this has changed your own review load, if you have a concrete number or moment. -->

Take care,
Tasos.
