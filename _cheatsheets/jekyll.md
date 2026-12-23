---
title: "Jekyll and GitHub Pages cheat sheet"
sheet_title: "Jekyll and GitHub Pages"
subtitle: "Build a blog with Jekyll, and ship it to GitHub Pages on your own domain"
excerpt: "A free two-page cheat sheet for engineers who blog: Jekyll commands, project layout, front matter, Liquid, filters, permalinks and collections, then GitHub Pages deploys with Actions, url and baseurl, DNS for a custom domain, HTTPS and a launch checklist. Print-ready PDF on A4 or US Letter."
series_order: 8
last_updated: 2026-12-15
pages: 2
course: jekyll-engineering-blog-github-pages
image:
  feature: cheatsheet-jekyll-1x.jpg
  alt: "DrinkBird cheat sheet: Jekyll, build a blog and ship it to GitHub Pages on your own domain"
downloads:
  - edition: "Print-ready PDF"
    files:
      - label: "A4"
        file: drinkbird-jekyll-cheat-sheet-a4.pdf
      - label: "US Letter"
        file: drinkbird-jekyll-cheat-sheet-letter.pdf
previews:
  - file: page-1.jpg
    alt: "Page 1 of the Jekyll and GitHub Pages cheat sheet: commands, project layout, defaults, front matter, Liquid, filters, variables, permalinks, collections and posts that won't show up"
  - file: page-2.jpg
    alt: "Page 2 of the Jekyll and GitHub Pages cheat sheet: branch or Actions deploys, workflow settings, url and baseurl, a custom domain and its DNS records, HTTPS, terminal checks, a launch checklist and fixes"
contents:
  - "**Commands:** `jekyll new`, the `serve` and `build` flags worth knowing, production builds and `jekyll doctor`"
  - "**Project layout:** what each folder is for, what never reaches the output, and front matter defaults"
  - "**Templates:** front matter, Liquid in seven lines, its gotchas, and the filters and variables you'll reach for"
  - "**Content:** permalink styles, collections and data files, and why a post won't show up"
  - "**Deploying:** branch builds or GitHub Actions, the workflow step by step, and the lines people forget"
  - "**Your own domain:** url and baseurl, the order to set it up in, DNS records, HTTPS, and checks from a terminal"
  - "**Launch and after:** a launch checklist, CI that keeps the blog healthy, and fixes for sites that work locally but break live"
sources:
  - title: "Configuration options (Jekyll docs)"
    url: "https://jekyllrb.com/docs/configuration/options/"
  - title: "Front matter defaults (Jekyll docs)"
    url: "https://jekyllrb.com/docs/configuration/front-matter-defaults/"
  - title: "Liquid filters (Jekyll docs)"
    url: "https://jekyllrb.com/docs/liquid/filters/"
  - title: "Variables (Jekyll docs)"
    url: "https://jekyllrb.com/docs/variables/"
  - title: "Permalinks (Jekyll docs)"
    url: "https://jekyllrb.com/docs/permalinks/"
  - title: "Collections (Jekyll docs)"
    url: "https://jekyllrb.com/docs/collections/"
  - title: "Truthy and falsy (Liquid docs)"
    url: "https://shopify.github.io/liquid/basics/truthy-and-falsy/"
  - title: "About GitHub Pages and Jekyll (GitHub Docs)"
    url: "https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/about-github-pages-and-jekyll"
  - title: "Dependency versions (GitHub Pages)"
    url: "https://pages.github.com/versions/"
  - title: "Configuring a publishing source for your GitHub Pages site (GitHub Docs)"
    url: "https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site"
  - title: "Using custom workflows with GitHub Pages (GitHub Docs)"
    url: "https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages"
  - title: "Jekyll starter workflow (GitHub)"
    url: "https://github.com/actions/starter-workflows/blob/main/pages/jekyll.yml"
  - title: "upload-pages-artifact releases (GitHub)"
    url: "https://github.com/actions/upload-pages-artifact/releases"
  - title: "Managing a custom domain for your GitHub Pages site (GitHub Docs)"
    url: "https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site"
  - title: "Verifying your custom domain for GitHub Pages (GitHub Docs)"
    url: "https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages"
  - title: "Securing your GitHub Pages site with HTTPS (GitHub Docs)"
    url: "https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https"
  - title: "How to create an engineering blog with Jekyll and host it on GitHub Pages on a custom domain"
    url: "/courses/jekyll-engineering-blog-github-pages/"
  - title: "How to start a blog"
    url: "/start-a-blog/"
updates: []
---
Jekyll turns a folder of Markdown files into a fast static site, and GitHub Pages hosts it for free. This blog runs on exactly that setup. The sheet puts what you look up most on one double-sided page: Jekyll itself on the front, and shipping to GitHub Pages on your own domain on the back.

It follows the free course [How to create an engineering blog with Jekyll and host it on GitHub Pages on a custom domain]({{ site.baseurl }}/courses/jekyll-engineering-blog-github-pages/), and every fact was checked against the Jekyll and GitHub docs in December 2026. If you're still deciding whether to start, [How to start a blog]({{ site.baseurl }}/start-a-blog/) has ideas for your first steps.
