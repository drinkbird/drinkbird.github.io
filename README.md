# DrinkBird Blog

Source for [blog.drinkbird.com](https://blog.drinkbird.com), a Jekyll site deployed to GitHub Pages via GitHub Actions.

## Local development

The local toolchain matches CI: Ruby 3.3, Bundler, Node.js 24 and npm. Run
`npm run doctor` (`npm.cmd run doctor` on Windows) at any time to check the
environment and installed dependencies.

### macOS setup

First-time setup on a fresh Mac:

```sh
brew bundle                 # installs ruby@3.3 + node
echo 'export PATH="/opt/homebrew/opt/ruby@3.3/bin:$PATH"' >> ~/.zshrc
exec zsh
bundle install
npm install                 # also runs `npm run uglify` via postinstall
npm run doctor
```

### Windows setup

Install [RubyInstaller with Devkit](https://rubyinstaller.org/) Ruby 3.3 and
[Node.js](https://nodejs.org/) 24 LTS first. The Ruby Devkit is required
because the pinned `sassc` gem contains native code.

Then run from PowerShell in the repository root:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/setup-windows.ps1
npm.cmd run doctor
```

The setup script initializes RubyInstaller's MSYS2/MinGW toolchain when needed,
installs the Bundler and npm dependencies and verifies the result. It does not
install Ruby or Node itself.

Use `npm.cmd`, `bundle.bat` and `ridk.cmd` in PowerShell if the machine's
execution policy blocks unsigned `npm.ps1`, `bundle.ps1` or `ridk.ps1` command
shims. This does not require changing the system execution policy.

Run the site locally:

```sh
npm run serve               # uglify → jekyll build → pagefind → jekyll serve
```

Then open <http://localhost:4000>.

`npm run serve` does the full pipeline so local previews match production: uglify the JS, build the site, build the Pagefind search index against `_site/`, then start `jekyll serve --skip-initial-build`. The workflow automatically uses `npm.cmd` and `bundle.bat` on Windows, and `npm` and `bundle` elsewhere. The Pagefind index survives jekyll's watch-mode rebuilds because `_site/pagefind/` is in `keep_files`, so search keeps working as you edit content. If you make a structural change and want a fresh index, restart with `npm run serve` (or just run `npm run pagefind` in another terminal).

If you don't care about local search and want a faster loop, `bundle exec jekyll serve --livereload` still works on its own (use `bundle.bat exec jekyll serve --livereload` in PowerShell, assuming `scripts.min.js` is already built).

## Editing site JavaScript

Edit `assets/js/scripts.js`, then run any of:

- `npm run serve` — uglifies and starts the local server
- `npm run uglify` — regenerates `scripts.min.js` only
- `npm install` — also runs uglify (via `postinstall`)

`assets/js/scripts.min.js` is gitignored and not committed. CI regenerates it from source on every deploy, so the only file in the repo is `scripts.js`.

## Generating cover images

Posts and courses use ~1.97:1 JPGs as feature/cover images (the size `_includes/image-feature-list.html` and the course card both expect). To convert any source image (PNG / JPG / WebP / AVIF / GIF / TIFF) into that format:

```sh
npm install                              # first time only - installs sharp
npm run cover -- images/source.png       # → images/source-1x.jpg + source-2x.jpg
```

The script writes a pair next to the input:

- `<basename>-1x.jpg` at 710×360 (standard-density displays)
- `<basename>-2x.jpg` at 1420×720 (retina / hi-DPI)

`_includes/image-feature-post.html` and `_includes/image-feature-list.html` detect the `-1x.` infix on the `feature:` filename and emit `<img srcset="...-1x.jpg 1x, ...-2x.jpg 2x">`. To opt a post in, set `feature: source-1x.jpg` in front matter. Bare filenames (no `-1x` suffix) keep rendering as a single `<img src>`, so existing posts are unchanged until you re-run the script and switch the front-matter reference.

Only use `-1x.jpg` in front matter when both files exist on disk. The include unconditionally derives `-2x.jpg` from the filename, so if you ran the script with `--no-2x` the browser will 404 on the missing retina file. For single-resolution images keep the bare filename and let the include fall back to single-src.

Retrofit warning: srcset only pays off when the source has more pixels than the 1x slot. If the source is already 710 wide, the script just upscales it to make the `-2x.jpg`, which means retina visitors download ~2.5× the bytes for the same visual quality. Only retrofit posts where you have a high-res original on hand.

If the source aspect ratio matches the target it's just resized; otherwise sharp crops to fill using its `attention` strategy (picks the most salient region so faces/focal points survive).

Flags:

- `--quality 1-100` (default `88`) - drop to `82` to squeeze tighter for photos; raise to `92`+ for maximum fidelity.
- `--position center|top|bottom|left|right|entropy|attention` - override the crop strategy when sharp's smart crop guesses wrong.
- `--size WxH` - override the **2x** dimensions, e.g. `--size 1200x627` (LinkedIn's exact ratio). The 1x is half each axis.
- `--no-2x` - skip the retina file when the source is already small enough that upscaling would just bloat bytes without adding detail.

For courses, set the resulting filename as the `image:` value in `_courses/<slug>/index.md`.

### WebP copies

After adding or replacing a feature image, run `npm run webp` and commit the new `.webp` files. It writes a WebP copy next to each feature image in `images/` (quality 82, usually 70 to 90% smaller), skipping copies that are up to date and any that wouldn't be smaller. The post lists and the post and page headers then serve the copy in a `<picture>` (`_plugins/webp_version.rb`), and fall back to the JPG or PNG, which also stays the social preview image. A feature image without a copy renders as before.

## Diagrams

Write diagrams as ```` ```mermaid ```` fences in posts and course chapters (old posts also use `<div class="mermaid">`). Each one is rendered ahead of time to an SVG in `assets/mermaid/`, and `_plugins/mermaid_svg.rb` puts it inline, so readers don't download the 2.6 MB `mermaid.min.js`. After adding or editing a diagram:

```bash
npm run build && npm run mermaid && npm run build
```

`npm run mermaid` finds the diagrams in `_site/` that have no SVG yet, renders them with the site's own `mermaid.min.js` in Edge or Chrome (set `MERMAID_BROWSER` to another Chromium-based browser), and writes `assets/mermaid/<key>.svg`, where the key is a hash of the diagram's source. Commit the new SVGs. Until then the page loads Mermaid in the browser, as every page used to, so a diagram never goes missing. Labels use Nunito Sans, the site font, so the script needs to reach Google Fonts. After editing or removing a diagram, `npm run mermaid -- --prune` deletes the SVGs no page uses any more.

## Writing posts

- Posts live in `_posts/blog/` and are named `YYYY-MM-DD-slug.md`.
- Drafts live in `_drafts/` (no date prefix). Scaffold one with `npm run new-post -- "My Title"`; preview drafts locally with `npm run serve:drafts` (passes `--drafts --future` to Jekyll). When the draft is ready, move it into `_posts/blog/` and prefix the filename with the publish date.
- Book metadata (title, URL, cover) is defined once in `_config.yml` under `reads:` and reused everywhere.

### Linking to a book in body copy

Use the `link.html` include with just the book key - title and URL come from `_config.yml`:

```liquid
{% include link.html tag="thefearlessorg" %}
```

Override the display text by passing `title="…"`. For non-book links, use `url="…"` and `title="…"` directly.

Link printed books as `https://www.amazon.com/dp/<ISBN-10>` (any Amazon store works). In the browser, `assets/js/scripts.js` points every such link at the reader's own Amazon store, picked from their time zone. Kindle and other product links have ids that can differ by store, so they stay as written, except a book page's `stores` entry with `amazon_local: true`: our own KDP books keep one ASIN in every store. Use `amazon_local: kindle` for a Kindle edition: it moves only to stores that sell Kindle books, and readers elsewhere, such as Ireland, keep amazon.com.

### Featuring a book in the sidebar or as a card

- Sidebar list: add the key to the post's `reads:` front-matter array. The sidebar shows the first 3 books, so put the ones that shaped the post first. The rest of the list is not shown.
- In-article card: `{% include book_inarticle.html %}` (set `book` first via Liquid).

In-article cards and the cards on the books pages end with an "Also: Google Books · Find in a library" line from `_includes/book-stores.html`. It builds both links from the book's `isbn` (ISBN-10 or ISBN-13), or from the ISBN-10 in its Amazon link when `isbn` is missing. The library link opens WorldCat, which lists libraries that hold the book. Books without an ISBN, such as Kindle editions, get no line.

## Writing courses

The master copy of each course lives in the courses repo, in the authoring
format: `course.json`, then
`<NN-module>/<NN-chapter>.md` and `<NN-chapter>.quiz.json` per chapter. The
blog is a published copy. Edit and refresh a course there, then publish it
here; changes only flow in that direction.

In the blog a course is:

- `_courses/<course-slug>/index.md` - the landing page (`layout: course-index`, `permalink: /courses/<slug>/`) with course metadata and the `modules:` list
- `_courses/<course-slug>/<NN-module>/<NN-chapter>.md` - one page per chapter, with lean front matter and the body wrapped in `{% raw %}` (chapters that teach Liquid carry their own raw tags instead)
- `_data/quizzes/<course-slug>/<NN-module>/<NN-chapter>.json` - the chapter quiz

The `/courses/` page lists every `index.md` in the collection, sorted by `course_order`.

Publish a course from its source folder:

```sh
# first import: writes chapters, quizzes and a placeholder index.md
npm run import-course -- /absolute/path/to/courses/<slug>

# later updates: preview, then overwrite changed chapters and quizzes,
# rewrite the course keys and modules: list in index.md, and remove
# chapters the source no longer has
npm run import-course -- --update --prune --dry-run /absolute/path/to/courses/<slug>
npm run import-course -- --update --prune /absolute/path/to/courses/<slug>
```

`--update` leaves the blog-only parts of `index.md` alone: `course_order`,
`image`, `description`, the permalink and the intro text. `last_updated` comes
from `updated_at` in `course.json`.

To move a course that only exists in the blog into the courses repo, export it
once:

```sh
npm run export-course -- <slug> /absolute/path/to/courses
```

## Cheat sheets

Free printable cheat sheets live at `/cheatsheets/`. Each one has a page in
`_cheatsheets/<slug>.md` (layout `cheatsheet`) and PDFs, page previews and a
card image built from `cheatsheets-src/<slug>/sheet.html`:

```sh
npm run cheatsheets -- claude-desktop   # or no argument for every sheet
```

The build uses an installed Edge or Chrome through `playwright-core`. Commit the
PDFs and images it writes; CI doesn't rebuild them. See
[`cheatsheets-src/README.md`](cheatsheets-src/README.md) for the template and
how to add a sheet.

## llms.txt

`llms.txt` at the repo root builds [`/llms.txt`](https://blog.drinkbird.com/llms.txt),
a Markdown index of the site for language models and coding agents (format:
[llmstxt.org](https://llmstxt.org/)). It is generated on every build from the
essays, courses, `_data/play.yml`, books, cheat sheets and projects, in the
order of the top navigation, followed by every course chapter, so new content
shows up without editing it. Archived posts are left out, as on `/posts/`, and
posts tagged `books` are listed under Books instead of Essays.

## Books (`/kit/`)

Each DrinkBird Field Guide has a page under `/kit/<name>/`; the address is
printed in the book, so it has to work before the book is out. While a book is
in progress its page sets `book:` (subtitle, description, optional
`course_url`) and includes `book-upcoming.html`, which takes sign-ups. Once the
book is out, the companion page from the book build replaces it
(`companion:` front matter and `companion.html`): copy `companion/companion.json`
to `_data/companions/<slug>.json` and the cover and files to
`assets/kit/<kit>/`. Keep `book.course_url` on the page when that happens.

A companion page can also list `downloads` (the free PDF and EPUB, kept in
`assets/kit/<kit>/`) and `stores` (a name and URL for each store edition, such
as the paperback on Amazon, with `amazon_local: true` on our KDP books' Amazon
links, or `amazon_local: kindle` on a Kindle edition). See `kit/jekyll-blog.md`. A book with a store named "Paperback ..." gets
"· Paperback" on its cards.

The pages show up in four places without further edits:

- `/books/` lists them at the top in `series_order` (`_includes/field-guides.html`).
- A course page whose URL matches a book's `book.course_url` gets a card for
  that book under its cheat sheets.
- A cheat sheet whose `course` is that course gets a card for the book under
  its course card, and the book's companion page gets a "Cheat sheet" section
  with a card for each such sheet.
- `llms.txt` lists them under Books.

## Deployment

Pushes to `master` trigger `.github/workflows/jekyll.yml`, which:

1. Checks out the repo
2. Sets up Ruby (3.3) + Node (24) with Bundler and npm caches
3. `npm ci` (which also re-runs `npm run uglify` via the `postinstall` hook)
4. `bundle exec jekyll build` with `JEKYLL_ENV=production`
5. Uploads `_site/` as a Pages artifact and deploys via `actions/deploy-pages`

Production is served at <https://blog.drinkbird.com>. The whole pipeline takes ~1.5 minutes end to end.

The `Gemfile` pins Jekyll 4 directly (no `github-pages` gem). Deployment goes through `actions/upload-pages-artifact` + `deploy-pages` so the github-pages safelist no longer applies and we can use any plugin we want. The pinned plugins are declared explicitly: `jekyll-sitemap`, `jekyll-redirect-from`, `jekyll-feed`. `jekyll-sass-converter` is pinned to `~> 2.2` (libsass / sassc) because the bundled Bootstrap 3 Sass uses legacy syntax that dart-sass 3.x rejects.

### Force-running a deploy

From the [Actions tab](https://github.com/drinkbird/drinkbird.github.io/actions/workflows/jekyll.yml), use **Run workflow** (the `workflow_dispatch` trigger). Useful for redeploying after fixing something external, e.g. flipping a feature flag in `_config.yml`.

## Editorial CI

`.github/workflows/editorial.yml` runs three checks on every PR and on push to `master`, in parallel with (not gating) the deploy:

| Check        | Tool                                         | Behavior                    |
| ------------ | -------------------------------------------- | ---------------------------- |
| Internal links + image refs | [htmlproofer](https://github.com/gjtorikian/html-proofer) | Hard fail |
| External URLs | [lychee](https://github.com/lycheeverse/lychee) | Soft fail (`continue-on-error`) |
| Prose typos  | [typos](https://github.com/crate-ci/typos)   | Hard fail                    |

htmlproofer is run with `--disable-external` so it stays in its lane and leaves external URLs to lychee. `--ignore-urls '/^mailto:\?/'` skips share-by-email links (valid mailto URIs that htmlproofer's overly-strict mailto validator rejects).

### Running the checks locally

macOS:

```sh
gem install html-proofer                 # one-time
brew install typos-cli lychee            # one-time

bundle exec jekyll build                 # always re-build first
htmlproofer ./_site --disable-external --allow-hash-href \
  --ignore-empty-alt --no-enforce-https --ignore-urls '/^mailto:\?/'
typos                                    # respects _typos.toml at the repo root
lychee './_site/**/*.html' --max-concurrency 8 --accept 200,206,429
```

Windows PowerShell:

```powershell
gem install html-proofer                 # one-time
# Install typos and lychee from their release pages, then ensure both are on PATH.

bundle.bat exec jekyll build
htmlproofer ./_site --disable-external --allow-hash-href `
  --ignore-empty-alt --no-enforce-https --ignore-urls '/^mailto:\?/'
typos
lychee './_site/**/*.html' --max-concurrency 8 --accept 200,206,429
```

### `_typos.toml`

Bootstrap 3 Sass, minified JS bundles (`*.min.js`, `mermaid.min.js`, `glightbox.min.js`), the pre-rendered diagram SVGs in `assets/mermaid/`, the synced `_data/courses/` mirror, and lockfiles are excluded so we don't fight false positives in code we don't maintain. The `[default.extend-words]` block whitelists intentional words that look like typos: `Packt` (publisher), `Skelton` (Matthew Skelton, Team Topologies co-author), `Ceaser` (the CSS easing tool at matthewlein.com/ceaser/), and `teh` (used as a literal typo example in the editorial-CI course chapter).
