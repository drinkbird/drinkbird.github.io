---
chapter_id: 1
chapter_slug: seo-basics
chapter_title: "SEO basics with `jekyll-seo-tag` - titles, descriptions, sitemap, robots"
chapter_summary: "Installs `jekyll-seo-tag` and `jekyll-sitemap`, explains the title and description fallback chain, canonical URLs, and what `robots.txt` does and doesn't control. Adds an optional `robots.txt` opt-out from AI training that keeps AI search and user fetches, and notes the 2.9 additions such as `last_modified_at`."
---

## What you'll learn
- What `jekyll-seo-tag` writes into your `<head>` and what it leaves to you.
- The three layers of title/description fallback: page front matter, site defaults, theme guesses.
- How `jekyll-sitemap` generates `sitemap.xml` and what to do with it.
- What `robots.txt` actually controls (and the very common things it does not), including how to opt out of AI training without leaving AI search.
- Where to set the canonical URL - and why this matters once you have any duplicate pages.

## Concepts

`jekyll-seo-tag` is a small plugin that emits the `<head>` boilerplate every blog needs: `<title>`, `<meta name="description">`, canonical link, Open Graph tags, Twitter card tags, and JSON-LD for search engines. You wire it in once and let each post override the bits it cares about through front matter. The [plugin README](https://github.com/jekyll/jekyll-seo-tag) is short and worth reading top to bottom - it documents every front-matter key it consults.

Titles and descriptions resolve through a chain. The plugin first looks at the page's front matter (`title:` and `description:`). If `description` is missing, it falls back to `excerpt`, then to the site-wide `description` from `_config.yml`, and since version 2.9 it cuts whatever it uses at 100 words. The site-wide values matter more than people think - they are what show up on your homepage, your tag pages, and any page where you forgot to write a description. Set them once, write them well, and you stop leaking placeholder text into Google.

The **canonical URL** is the URL you tell search engines to treat as the original. `jekyll-seo-tag` defaults to `page.url` joined with `site.url`, which is correct for most posts. You override it with `canonical_url:` in front matter when the same content is reachable at more than one URL - say, a post syndicated to Dev.to or a tag page that overlaps with the post list. Without an explicit canonical, two URLs with identical content can split each other's ranking signals; with one, search engines know which to index.

`jekyll-sitemap` is even smaller. It walks every page and post and writes `sitemap.xml` at the root. You then submit that URL once to [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters); they re-fetch it on a schedule. Submission is not required - sitemaps help crawlers discover new pages faster and confirm canonical URLs, but Google will find your site through links anyway. See the [plugin README](https://github.com/jekyll/jekyll-sitemap) for what it includes and how to exclude pages.

`robots.txt` is the file most often misunderstood. It is **advisory** - well-behaved crawlers honor it; badly-behaved ones do not. It tells search engines which paths to *crawl*, not which to *index*; a page can still be indexed if linked from elsewhere, even with `Disallow:` set. It is **not** a security mechanism - listing a path in `robots.txt` advertises that the path exists. For an engineering blog, you almost always want the same minimal file: allow everything and point at the sitemap.

`robots.txt` is also where you decide what AI companies may do with your posts, and the big ones now split their crawlers by purpose. OpenAI's `GPTBot` and Anthropic's `ClaudeBot` collect training data. `OAI-SearchBot` and `Claude-SearchBot` index pages for their assistants' search answers. `ChatGPT-User` and `Claude-User` fetch a page when a person asks the assistant to, more like a browser than a crawler; OpenAI notes that `robots.txt` may not apply to those requests. Google uses one token, `Google-Extended`, for training and for grounding its AI products outside Search; Google says it "doesn't impact a site's inclusion in Google Search nor is it used as a ranking signal". So you can opt out of training and stay visible in AI search. The names change, so check the [OpenAI](https://developers.openai.com/api/docs/bots), [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) and [Google](https://developers.google.com/crawling/docs/google-extended) pages before copying a list.

## Walkthrough

Add both plugins to your `Gemfile`:

```ruby
# Gemfile
group :jekyll_plugins do
  gem "jekyll-seo-tag", "~> 2.9"   # 2.9.1 or later has a security fix
  gem "jekyll-sitemap"
end
```

Then declare them in `_config.yml` and set the site-wide defaults the plugin will fall back to:

```yaml
# _config.yml
url: "https://yourdomain.example"   # absolute; canonical URLs are built from this
title: "Notes on systems"
description: >-
  Long-form notes on distributed systems, observability, and the boring
  parts of software that turn out to matter.
author:
  name: "Jane Engineer"
  twitter: "janeengineer"           # used for twitter:creator meta tag

plugins:
  - jekyll-seo-tag
  - jekyll-sitemap
```

Drop the SEO tag into your `default.html` layout - once, inside `<head>`:

```liquid
{% raw %}<!-- _layouts/default.html -->
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <!-- The next tag emits title, description, canonical, Open Graph, Twitter and JSON-LD. -->
    {% seo %}
    <link rel="stylesheet" href="{{ '/assets/css/main.css' | relative_url }}">
  </head>
  <body>{{ content }}</body>
</html>{% endraw %}
```

Per-post overrides go in front matter. Write a description for every post - the auto-generated excerpt is rarely the sentence you would have chosen:

```yaml
---
# _posts/2026-01-15-on-rate-limiting.md
layout: post
title: "On rate limiting"
description: >-
  Token bucket vs. leaky bucket, why GCRA is worth knowing, and how to
  choose between them when your traffic is bursty.
date: 2026-01-15
---
```

A minimal `robots.txt` lives at the site root (`/robots.txt`, not under `_includes/`). Use Jekyll's front-matter to render it through Liquid so the sitemap URL stays correct if `site.url` changes:

```liquid
{% raw %}---
# /robots.txt (front matter forces Jekyll to process the file)
---
User-agent: *
Allow: /

# Optional: opt out of AI training, keep AI search and user fetches.
User-agent: GPTBot
Disallow: /

User-agent: ClaudeBot
Disallow: /

User-agent: Google-Extended
Disallow: /

Sitemap: {{ site.url }}/sitemap.xml{% endraw %}
```

A crawler follows the most specific `User-agent` group that names it, so the three named bots get `Disallow: /` and everyone else keeps `Allow: /`. Leave the optional groups out if you're happy for your posts to be used for training.

Build and inspect the output. In a built post, `view-source:` should show one `<title>`, one canonical link, and a `<script type="application/ld+json">` block. When you substantially revise a post, add `last_modified_at: 2026-03-02` to its front matter; jekyll-seo-tag 2.9 emits it as `article:modified_time` and as `dateModified` in the JSON-LD. In `_site/sitemap.xml`, every public page should appear with a `<loc>` and a `<lastmod>`.

## How it fits together

```mermaid
flowchart LR
  fm[Post front matter] --> seo[jekyll-seo-tag]
  cfg[_config.yml defaults] --> seo
  seo --> head["title, description, canonical, OG, JSON-LD"]
  pages[Pages & posts] --> sm[jekyll-sitemap]
  sm --> xml[sitemap.xml]
  robots[robots.txt] --> xml
  head --> crawler[Search engines]
  xml --> crawler
```

Plugins write into `<head>` and into a single sitemap file; the `robots.txt` line points crawlers at that sitemap. Everything else is fallback behavior you do not have to think about.

## Common pitfalls

| Pitfall | Why it happens | Fix |
|---|---|---|
| Every page has the same `<title>` and `<meta description>`. | `{% raw %}{% seo %}{% endraw %}` is missing from the layout, so the browser falls back to the static `<title>` you hardcoded. | Replace the hardcoded `<title>` with `{% raw %}{% seo %}{% endraw %}` inside `<head>`. |
| `url:` in `_config.yml` is blank or `http://localhost`. | The starter template never had it filled in. | Set `url:` to the production origin; the plugin uses it for canonical and `og:url`. |
| `Disallow:` lines in `robots.txt` don't hide a page from Google. | `robots.txt` blocks *crawling*, not *indexing*. A blocked page linked from elsewhere can still appear in search. | Use `<meta name="robots" content="noindex">` or HTTP auth for pages you don't want indexed. |
| Blocking `GPTBot` or `ClaudeBot` didn't remove your posts from AI answers. | Those tokens cover training. Search indexing and user-requested fetches use other agents (`OAI-SearchBot`, `Claude-SearchBot`, `ChatGPT-User`, `Claude-User`). | Decide per purpose, and add a group for each agent you mean to block. |
| Sitemap lists draft or hidden pages. | The plugin includes everything not marked otherwise. | Add `sitemap: false` to that page's front matter; the plugin will skip it. |
| Two URLs for the same post split ranking. | A trailing-slash redirect, an `?utm=` link, or a syndicated copy creates duplicates. | Set `canonical_url:` explicitly on the post, or rely on the plugin's default if the site's own URL is the canonical one. |

## Exercises
1. Add `jekyll-seo-tag` and `jekyll-sitemap` to your `Gemfile` and `_config.yml`, then verify `_site/sitemap.xml` lists every post and every page. View source on the homepage and one post and confirm each has a distinct `<title>` and `<meta name="description">`.
2. Pick one existing post and write a 130–160 character `description` for it. Compare what Google's [Rich Results Test](https://search.google.com/test/rich-results) shows before and after.
3. Write a `robots.txt` that points at your sitemap. After deploying, open the [robots.txt report](https://support.google.com/webmasters/answer/6062598) in Search Console and confirm Google fetched and parsed it. Then decide whether you want the AI training opt-out, and write down why.

## Recap & next
- `jekyll-seo-tag` and `jekyll-sitemap` are two-line wins: install, declare, drop `{% raw %}{% seo %}{% endraw %}` into your layout.
- Site-wide `title`, `description`, and `url` in `_config.yml` are the fallback that catches every page you didn't customize.
- `canonical_url` matters once you have any duplicate URLs - set it explicitly when you syndicate.
- `robots.txt` controls crawling, not indexing, and is not a security tool.
- Submission to Search Console is optional but useful - at minimum it shows you which pages Google sees.

Next, **Open Graph and Twitter cards - making shared links look great** - the meta tags that decide whether your link is a flat URL or a card with a title, description, and hero image.
