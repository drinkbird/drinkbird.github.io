---
chapter_id: 3
chapter_slug: building-with-github-actions
chapter_title: "Building with GitHub Actions for full plugin support"
chapter_summary: "Provides a complete `.github/workflows/pages.yml` with the current majors of `actions/configure-pages`, `actions/upload-pages-artifact`, and `actions/deploy-pages`, plus `ruby/setup-ruby` reading `.ruby-version`. Explains permissions, the `github-pages` environment, queued rather than cancelled deploys, a daily `schedule:` rebuild for future-dated posts, dotfiles in the artifact, and pinning third-party actions by SHA or workflow lockfile."
---

{% raw %}
## What you'll learn
- The three official actions that make up a Pages deploy from Actions: `configure-pages`, `upload-pages-artifact`, `deploy-pages`.
- How to set up Ruby and cache Bundler so re-runs take seconds, not minutes.
- The permissions and environment the deploy job needs, and why both are required.
- A complete, copy-pasteable workflow that builds Jekyll with arbitrary gems and deploys to Pages.
- How a scheduled rebuild publishes future-dated posts on their date.
- How to pin third-party actions so a moved tag can't change what runs in your deploy.
- Where preview builds for pull requests fit, and the trade-off of adding them.

## Concepts

When you set the deploy source in Settings → Pages to "GitHub Actions", GitHub stops running its built-in Jekyll build entirely. Your repository is now expected to produce a static site artifact and call the official deploy action to publish it. Three actions, all maintained by GitHub, do this work. [`actions/configure-pages`](https://github.com/actions/configure-pages) configures the runner for Pages (it can also export the resolved site URL, useful when `_config.yml`'s `url` should track the Pages settings). [`actions/upload-pages-artifact`](https://github.com/actions/upload-pages-artifact) packages a directory - typically `_site/` - into the specific artifact format Pages expects. [`actions/deploy-pages`](https://github.com/actions/deploy-pages) takes that artifact and publishes it. The reference docs are at [docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

For Ruby, use [`ruby/setup-ruby`](https://github.com/ruby/setup-ruby). It installs the requested Ruby version, and with `bundler-cache: true` it runs `bundle install` and caches the resulting `vendor/bundle` keyed off `Gemfile.lock`. The first run takes a couple of minutes; subsequent runs with an unchanged lockfile are seconds. Always commit `Gemfile.lock`; without it the cache key changes and every push reinstalls every gem.

The deploy job needs two permissions you have to declare explicitly because the workflow defaults won't grant them: `pages: write` (to publish) and `id-token: write` (for the OIDC token the deploy action exchanges for short-lived credentials). It also needs to target a specific deployment environment, conventionally called `github-pages`. The environment exists implicitly - you don't need to create it in the UI - and it's what enforces concurrency and the "only deploy from the default branch" guardrail you can configure in Settings → Environments.

Split the workflow into two jobs. **Build** does the Jekyll work and uploads the artifact. **Deploy** depends on build and calls `deploy-pages`. The deploy job needs more permissions than the build job, so isolating it keeps the blast radius small. It also lets PR previews reuse the build without deploying.

Preview builds for pull requests are a second workflow on `pull_request` that runs only the build job and uploads `_site/` as a regular artifact for reviewers to download. Pages publishes one production deployment per repo, so a real preview URL needs another host.

## Walkthrough

Create `.github/workflows/pages.yml`. This is the full workflow; it works unchanged for a typical Jekyll blog with any gems:

```yaml
# .github/workflows/pages.yml
name: Build and deploy Jekyll to Pages

on:
  push:
    branches: [main]
  # Rebuild daily so posts dated in the future go live on their date.
  schedule:
    - cron: "15 6 * * *"   # 06:15 UTC
  # Allow manual reruns from the Actions tab, useful when DNS or domain settings change.
  workflow_dispatch:

# Pages requires these two; nothing else needs write access.
permissions:
  contents: read
  pages: write
  id-token: write

# One deploy at a time. A newer run waits (replacing any older waiting run)
# instead of cancelling a deploy halfway through.
concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v7
        with:
          # Needed by jekyll-last-modified-at and similar plugins that read git history.
          fetch-depth: 0

      - name: Set up Ruby
        uses: ruby/setup-ruby@v1
        with:
          # No ruby-version: the action reads .ruby-version, so CI and
          # your laptop run the same Ruby.
          bundler-cache: true  # runs `bundle install` and caches gems

      - name: Configure Pages
        id: pages
        # Exports the site's base path ("" on a custom domain, /repo on a project site).
        uses: actions/configure-pages@v6

      - name: Build site
        # JEKYLL_ENV=production enables analytics and similar prod-only includes.
        env:
          JEKYLL_ENV: production
        run: bundle exec jekyll build --trace --baseurl "${{ steps.pages.outputs.base_path }}"

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v5
        with:
          path: _site
          # Only needed if you publish dotfiles such as .well-known/
          # include-hidden-files: true

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v5
```

A few lines are worth reading slowly. `fetch-depth: 0` matters if a plugin reads git history: the default shallow clone has only the latest commit, so plugins like `jekyll-last-modified-at` report wrong timestamps. `JEKYLL_ENV: production` is what activates the production paths in your templates (analytics snippets, minification toggles, the `if jekyll.environment == "production"` guards you wrote in Module 4). The `concurrency` block keeps deploys from overlapping: a running deploy always finishes, and of the runs waiting behind it only the newest survives, so the latest commit is always the last one published. The `schedule` trigger rebuilds once a day, which is what makes a post dated next Tuesday appear on Tuesday - Jekyll skips future-dated posts, and without a rebuild nothing would publish it. In a public repository, GitHub disables scheduled workflows after 60 days without repository activity, so a quiet blog needs a push (or a click on "Enable workflow") now and then. `--baseurl` takes the path from `configure-pages`, so the same workflow works for a project site under `/repo-name`.

The version tags matter too. The majors above (`checkout@v7`, `configure-pages@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`) are current as of December 2026; older majors were built for Node 20, which GitHub has retired from its runners. Since `upload-pages-artifact` v4, files and folders starting with a dot are left out of the artifact unless you set `include-hidden-files: true`, which matters if you serve `.well-known/` (Jekyll also needs it under `include:` in `_config.yml`).

A tag like `@v1` is a pointer the action's owner can move. The actions under `actions/` are GitHub's own; for third-party ones such as `ruby/setup-ruby`, consider pinning a full commit SHA (`uses: ruby/setup-ruby@<40-char sha>  # v1.349.0`) and letting Dependabot propose updates. GitHub's [workflow lockfiles](https://github.blog/changelog/2026-10-28-github-actions-workflow-lockfiles-are-generally-available), generally available since October 2026, do the same job while keeping readable tags in the workflow: `gh actions-lock` writes `.github/workflows/actions.lock`, and the runner uses the commits recorded there. The `environment` block on the deploy job is what associates this deploy with the `github-pages` environment, which is required by `deploy-pages` and surfaces the deployment in the repo's Environments view.

Flip the deploy source in the UI before the first push:

```text
Settings → Pages → Build and deployment
  Source: GitHub Actions
  Save
```

Push to `main`. The Actions tab shows two job nodes - `build` then `deploy`. When both go green, the live URL is in the deploy job's output and on the environment page. Subsequent pushes with no `Gemfile.lock` change should complete in roughly a minute.

## How it fits together

```mermaid
flowchart LR
  push[git push to main] --> build[build job]
  build -->|checkout + setup-ruby + jekyll build| artifact[Pages artifact]
  artifact --> upload[upload-pages-artifact]
  upload --> deploy[deploy job]
  deploy --> deploy_pages[deploy-pages] --> live[live Pages site]
```

Build produces the artifact; deploy publishes it. The split is what lets the build job stay low-privilege.

## Common pitfalls

| Pitfall | Why it happens | Fix |
|---|---|---|
| `deploy-pages` fails with "Resource not accessible by integration" | Missing `id-token: write` (and/or `pages: write`) in the workflow's `permissions:` block. | Add both permissions at workflow level as shown above. |
| Build runs but the live site doesn't update | Deploy source is still set to "Deploy from a branch" - Actions ran but Pages is ignoring its artifact. | Settings → Pages → Source: GitHub Actions. |
| First deploy works, every subsequent push reinstalls all gems | `Gemfile.lock` isn't committed, so the Bundler cache key changes each run. | Commit `Gemfile.lock`. |
| `jekyll.environment` is `"development"` on the live site | The `build` step is missing `env: JEKYLL_ENV: production`. | Add it on the step that runs `jekyll build`. |
| Two pushes land within a minute; the older one wins the race | No `concurrency` group, so deploys run in parallel and the slower one finishes second. | Add `concurrency: { group: pages, cancel-in-progress: false }`: deploys queue, and the newest runs last. |
| A post dated for today still isn't live | Nothing rebuilt the site after the date passed; Jekyll skips future-dated posts at build time. | Add the `schedule:` trigger, and check it hasn't been disabled after 60 quiet days. |
| `/.well-known/...` returns 404 after upgrading the upload action | `upload-pages-artifact` v4 and later leave out dotfiles by default. | Set `include-hidden-files: true`, and list the folder under `include:` in `_config.yml`. |

## Exercises

1. Drop the workflow above into your repo, switch the deploy source to GitHub Actions, and push. Confirm both jobs go green and the live URL appears in the deploy job output.
2. Re-add `jekyll_picture_tag` (or any non-safelist plugin) to your `Gemfile`, push, and verify the rendered `<picture>` elements are now in the production HTML - the thing that was silently broken in Chapter 5.1 should now work.
3. Add a `pull_request` trigger to a second workflow that runs only the `build` job and uploads `_site/` as a regular artifact (use `actions/upload-artifact`, not the Pages variant). Confirm you can download the HTML from a PR.

## Recap & next
- `configure-pages`, `upload-pages-artifact`, and `deploy-pages` are the three official actions; you almost never need anything else.
- `ruby/setup-ruby` with `bundler-cache: true` handles install and caching; commit `Gemfile.lock` so the cache key is stable.
- `pages: write` and `id-token: write` are required permissions; the `github-pages` environment is required on the deploy job.
- Split build and deploy into separate jobs to keep deploy permissions minimal.
- Concurrency groups prevent overlapping deploys; `JEKYLL_ENV=production` is what activates Module 4's production-only template paths.
- A daily `schedule:` trigger publishes future-dated posts on their date; pin third-party actions to a SHA or a lockfile.

Next, **Buying and pointing a custom domain: DNS records, apex vs `www`, and where the domain lives** - point a real domain at your live site.
{% endraw %}
