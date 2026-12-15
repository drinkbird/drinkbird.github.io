# Notes for coding agents

Source for blog.drinkbird.com: a Jekyll 4 site deployed to GitHub Pages.
README.md has the full setup. This file is the short version.

## Where things live

- Posts: `_posts/blog/YYYY-MM-DD-slug.md`. Drafts: `_drafts/slug.md`.
- Courses: `_courses/<slug>/`. After editing `course.json` or a `.quiz.json`,
  run `ruby scripts/sync-courses-data.rb`. Never edit `_data/courses/` by hand.
- Site JavaScript: edit `assets/js/scripts.js`. `scripts.min.js` is generated.
- Book links come from `reads:` in `_config.yml`. Use the `link.html` include.

## Definition of done

Run `npm run check` (on Windows, from Git Bash) before you say a change is done.
It builds the site, checks internal links and images, and checks spelling.
If it fails and you cannot fix it, say so and paste the failure.

## Don't make the check pass the wrong way

- US English spelling across the site.
- A word flagged by typos may be a real name. Read the comments in
  `_typos.toml`, then ask before adding a word to the allowlist.
- A broken internal link means a page or permalink is wrong. Fix the target;
  don't delete the link to silence the check.
- External links are not part of the check. Report dead ones; don't remove them.
- Don't change a published post's `permalink`. If you must, add a `redirect_from`.
