---
chapter_id: 2
chapter_slug: open-graph-and-social-previews
chapter_title: "Open Graph and Twitter cards - making shared links look great"
chapter_summary: "Shows the Open Graph and Twitter card meta `jekyll-seo-tag` emits, sets a site-wide fallback image through front-matter `defaults:` (the plugin ignores a top-level `image:`), and explains how the card type follows the image. Covers the debuggers that still work, X's removed card preview, and Mastodon's `fediverse:creator` author attribution."
---

## What you'll learn
- The required Open Graph tags that make a shared link render as a card.
- How `jekyll-seo-tag` already emits most of them, and what's left for you to add.
- The Twitter card types and when `summary_large_image` is the right pick.
- A per-post `image:` front-matter pattern with a sensible site-wide fallback.
- How to validate previews on Facebook, LinkedIn, Mastodon, Bluesky, and X, and how to claim authorship of shared links on Mastodon.

## Concepts

When someone pastes your URL into Slack, Mastodon, LinkedIn, or X, the platform fetches the page and looks for **Open Graph** (`og:*`) and **Twitter card** (`twitter:*`) meta tags. With nothing set, the platform shows a bare URL or, at best, the first sentence of your page. With them set, you get a card: title, description, and a hero image at a controlled size. The cost is five meta tags and a 1200×630 image per post. The payoff is that every share is an ad for the post.

Open Graph is a [Facebook-originated standard](https://ogp.me/) that everyone else adopted. The five tags worth caring about are `og:title`, `og:description`, `og:image`, `og:url`, and `og:type`. `og:type` is `article` for posts and `website` for everything else; the difference influences how cards display on some platforms. `og:image` should be at least 1200×630 with the most important content centered - many platforms crop the edges, and small images render either tiny or pixelated.

Twitter cards live alongside OG and override it when X renders a card. Most pages should set `twitter:card` to `summary_large_image` - the variant with the big hero image - and let everything else fall through to the OG equivalents (X reads `og:title` and `og:description` when the `twitter:*` versions are absent). The smaller `summary` card uses a square thumbnail and looks unloved on engineering posts where you want the image to do work. The `twitter:site` and `twitter:creator` tags attribute the post to an X handle, and X still reads the `twitter:*` names.

`jekyll-seo-tag` writes most of this for you. It emits `og:title`, `og:description`, `og:url`, `og:type`, `twitter:card`, `twitter:title`, `twitter:description`, `twitter:site`, and `twitter:creator` based on front matter and `_config.yml`. The image is where people trip. The plugin reads `image` **only from the page** - a top-level `image:` in `_config.yml` is ignored - so a site-wide fallback has to arrive through front-matter defaults. The path can be root-relative (`/assets/img/x.png`): the plugin prefixes `site.url`. And `twitter:card` follows the image: `summary_large_image` when the page has one, the small `summary` card when it doesn't.

The validators are how you confirm the tags resolve. The [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) is the most useful - it shows the parsed tags and lets you force a re-scrape, which matters because every platform caches aggressively. [LinkedIn's Post Inspector](https://www.linkedin.com/post-inspector/) is similarly useful. X removed the preview from its Card Validator in 2022; to check a card there, paste the link into a new post without sending it, and expect X to cache what it sees for about a week. Mastodon, Bluesky, and Slack read OG directly, so a passing Facebook debugger usually means they will render correctly too. Mastodon adds one extra: a `fediverse:creator` meta tag puts your profile under every shared link to your posts, once you list your domain under **Author attribution** in your Mastodon profile settings.

## Walkthrough

Set the site-wide social defaults in `_config.yml`. These are what every page that doesn't override will use:

```yaml
# _config.yml
title: "Notes on systems"
description: "Long-form notes on distributed systems and observability."
url: "https://yourdomain.example"
twitter:
  username: janeengineer            # used for twitter:site
  card: summary_large_image         # default card type site-wide
social:
  name: "Jane Engineer"
  links:
    - https://github.com/janeengineer
    - https://mastodon.social/@janeengineer

# jekyll-seo-tag reads `image` only from the page, so the fallback
# image is a front-matter default applied to every page and post.
defaults:
  - scope:
      path: ""
    values:
      image: /assets/img/social-default.png
```

Then add the Mastodon tag by hand in your `<head>`, next to the `{% raw %}{% seo %}{% endraw %}` tag:

```html
<meta name="fediverse:creator" content="@janeengineer@mastodon.social">
```

For a per-post image, add `image:` to front matter. Either a string path or a hash with extra metadata works; the hash form lets you set width and height (some platforms render faster when those are present):

```yaml
---
# _posts/2026-01-15-on-rate-limiting.md
layout: post
title: "On rate limiting"
description: "Token bucket vs. leaky bucket, and how to choose."
date: 2026-01-15
image:
  path: /assets/img/posts/2026-01-15-rate-limiting.png
  width: 1200
  height: 630
---
```

If you want to see what `{% raw %}{% seo %}{% endraw %}` actually emits, view source on a built post. You will see something like:

```html
<title>On rate limiting | Notes on systems</title>
<meta name="description" content="Token bucket vs. leaky bucket, and how to choose.">
<meta property="og:title" content="On rate limiting">
<meta property="og:description" content="Token bucket vs. leaky bucket, and how to choose.">
<meta property="og:url" content="https://yourdomain.example/2026/01/15/on-rate-limiting/">
<meta property="og:type" content="article">
<meta property="og:image" content="https://yourdomain.example/assets/img/posts/2026-01-15-rate-limiting.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@janeengineer">
```

Because the fallback is a front-matter default, a post that sets its own `image:` simply overrides it, and the plugin still writes one `og:image` and the matching `twitter:card`. Resist writing extra `og:image` tags by hand in a layout (say, scraped from the first `<img>` in the post): the plugin doesn't know about them, so the page ends up with two `og:image` tags, and with no `page.image` the card drops to the small `summary` type anyway.

## How it fits together

```mermaid
flowchart LR
  fm[Post front matter] --> seo[jekyll-seo-tag]
  cfg[_config.yml defaults] --> seo
  seo --> og["og:* + twitter:* in HTML head"]
  og --> fb[Facebook debugger]
  og --> li[LinkedIn inspector]
  og --> x[X post composer]
  og --> bsky[Bluesky]
  og --> mast[Mastodon / Slack auto-fetch]
```

A single set of tags is read by every platform - there is no per-platform integration to maintain. The validators are diagnostic tools, not configuration.

## Common pitfalls

| Pitfall | Why it happens | Fix |
|---|---|---|
| Card shows the old image after you've changed it. | Every platform caches its scrape, X for about a week. | Force a re-scrape in the [Facebook debugger](https://developers.facebook.com/tools/debug/) or LinkedIn Post Inspector; on X, a link with a query string (`?v=2`) counts as a new URL. |
| `og:image` points at `http://localhost:4000/...`. | You checked a page built by `jekyll serve`, which swaps `site.url` for the local address. | Check the production build (`JEKYLL_ENV=production bundle exec jekyll build`), and make sure `url:` is set in `_config.yml`. |
| No image on pages without their own `image:`, despite `image:` in `_config.yml`. | jekyll-seo-tag only reads `image` from the page. | Set the fallback under `defaults:` as shown above. |
| Image renders as a small thumbnail instead of a hero. | The page has no image, so the plugin falls back to the `summary` card. | Give every page an image, through the `defaults:` fallback or per post. |
| Card title is the site title for every post. | `<title>` was hardcoded above `{% raw %}{% seo %}{% endraw %}` and `og:title` is being scraped from there. | Remove the hardcoded `<title>`; `{% raw %}{% seo %}{% endraw %}` emits its own. |
| The validator shows "Hmm, something went wrong" for a 200 page. | Often a redirect chain (http → https → trailing slash) that the scraper followed too many times. | Ensure one canonical URL with one redirect at most; the chapter on HTTPS covers this. |

## Exercises
1. Pick three existing posts and create a 1200×630 social image for each. The image should be readable when cropped to a 1.91:1 aspect ratio; center the headline. Add the `image:` front-matter key to each post.
2. Run a post URL through the [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) and [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/). Confirm both render the expected card. Note any warnings.
3. Add a site-wide fallback image at `/assets/img/social-default.png` through `defaults:` and verify that a post without an `image:` key gets it, with `twitter:card` set to `summary_large_image` (view source on the built page).

## Recap & next
- Open Graph plus Twitter card meta is the contract every social platform reads - set it once and every share benefits.
- `jekyll-seo-tag` writes most of the tags from front matter and `_config.yml` defaults; you supply the images and the defaults.
- `summary_large_image` is the right Twitter card for an engineering blog with hero images.
- jekyll-seo-tag reads `image` only from the page: set the site-wide fallback with front-matter `defaults:`, and let the plugin make the URL absolute.
- Re-scrape via the debuggers when you change a post's image, because every platform caches.

Next, **RSS feeds via `jekyll-feed` and giving readers a way to subscribe** - let readers follow new posts without depending on an algorithmic feed.
