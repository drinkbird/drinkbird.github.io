---
chapter_id: 4
chapter_slug: custom-domain-and-dns
chapter_title: "Buying and pointing a custom domain: DNS records, apex vs `www`, and where the domain lives"
chapter_summary: "Walks through registrar choice, verifying the domain on your GitHub account, and the DNS records Pages needs - four `A` + four `AAAA` (or an ALIAS) for the apex and a `CNAME` for `www`, copied only from GitHub's docs. Explains that the custom domain lives in Settings → Pages and that Actions deploys ignore a `CNAME` file, then covers canonical hostname choice, short TTLs, and `dig +short` verification."
---

{% raw %}
## What you'll learn
- Which registrars are sane choices for a personal domain, and what to ignore at sign-up.
- The DNS records GitHub Pages requires for apex (`example.com`) vs subdomain (`www.example.com`).
- Why apex domains need `A`/`AAAA` records and what GitHub publishes as the canonical IP set.
- Where GitHub stores your custom domain (Settings → Pages), and when a `CNAME` file in the repo still matters.
- Why to verify the domain on your account before pointing DNS at GitHub.
- How to verify propagation with `dig`, and a reasonable TTL strategy.

## Concepts

A domain comes from a **registrar**. Three reasonable picks for a personal engineering blog: [Cloudflare Registrar](https://www.cloudflare.com/products/registrar/) (at-cost), [Porkbun](https://porkbun.com/), and [Namecheap](https://www.namecheap.com/). They differ in UI but for serving a static site are equivalent. Ignore the upsells - you don't need their email forwarding, CDN, SSL certificate (GitHub provides one), or site builder. You need the domain, DNS hosting, and ideally WHOIS privacy.

The official Pages documentation for custom domains is at [docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site). There are two scenarios depending on whether you want `example.com` (an **apex** domain, sometimes called the root or naked domain) or `www.example.com` (a subdomain). The DNS records differ because DNS itself treats them differently - apex records can't be `CNAME`s by the protocol, so GitHub publishes a set of IP addresses for `A` (IPv4) and `AAAA` (IPv6) records instead. Some DNS hosts offer an `ALIAS` or `ANAME` record (Cloudflare calls it CNAME flattening) that lets the apex point at `<username>.github.io` by name; GitHub accepts that as an alternative.

The canonical IP list is in the [managing-a-custom-domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) page - currently four IPv4 and four IPv6 addresses. **Do not copy these from a third-party blog post.** GitHub has rotated them before and the docs are the only source of truth. For a `www` subdomain, you use a single `CNAME` record pointing to `<username>.github.io` - DNS allows `CNAME` on subdomains, so the indirection saves you from tracking IPs at all.

The custom domain itself lives in **Settings → Pages → Custom domain**. A `CNAME` *file* (a separate thing despite the name overlap) only matters for branch deploys: saving the domain commits a one-line `CNAME` file to the publishing branch, and that file is how the branch remembers it. With **GitHub Actions** as the deploy source - this course's setup since 5.3 - GitHub's docs are blunt: "any CNAME file is ignored and is not required." Older tutorials that tell you to commit one, or to copy it into `_site/`, were written for branch deploys.

Before you point DNS at GitHub, **verify the domain** on your account: profile Settings → Pages → Add a domain, then publish the TXT record it shows (`_github-pages-challenge-<username>.example.com`). Verification means no other account's repository can claim the domain or its immediate subdomains, which matters if your site is ever unpublished while the DNS records still point at GitHub. For the same reason, never point a wildcard record (`*.example.com`) at GitHub Pages.

Choose one of `example.com` or `www.example.com` as your **canonical** hostname and enter *that* string as the custom domain. GitHub then 301-redirects the other one to it. Either choice is fine; apex is shorter, `www` historically simpler for DNS. Search engines need a single canonical URL, and split traffic across both hosts hurts caching and analytics.

TTLs control how long DNS resolvers cache your records. Set a short TTL (300 seconds) while you're configuring - a mistake corrects itself quickly. Once stable for a few days, raise it to 3600 or longer to reduce query load.

## Walkthrough

Suppose you've bought `example.com` and want it as your canonical hostname (apex), with `www.example.com` redirecting to it. At your registrar's DNS panel, create these records. The exact UI varies by registrar but the record types and targets do not:

```text
# Apex domain - A records (IPv4) and AAAA records (IPv6).
# Use the EXACT addresses currently published at:
# https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
# GitHub publishes 4 IPv4 and 4 IPv6 addresses. All four of each must be set.

Type   Name   Value                                  TTL
A      @      <first IPv4 from GitHub docs>          300
A      @      <second IPv4 from GitHub docs>         300
A      @      <third IPv4 from GitHub docs>          300
A      @      <fourth IPv4 from GitHub docs>         300
AAAA   @      <first IPv6 from GitHub docs>          300
AAAA   @      <second IPv6 from GitHub docs>         300
AAAA   @      <third IPv6 from GitHub docs>          300
AAAA   @      <fourth IPv6 from GitHub docs>         300

# www subdomain - CNAME pointing at your Pages user-site host.
CNAME  www    your-username.github.io.               300
```

The `@` in the Name column means "the apex itself" - most registrar UIs use this convention. Some use a blank field or the literal domain. The trailing dot on the `CNAME` value is the DNS-correct form (a "fully qualified domain name") - most UIs accept it with or without.

If you haven't verified the domain yet, add the verification record alongside them:

```text
Type   Name                                     Value                    TTL
TXT    _github-pages-challenge-your-username    <code GitHub shows you>  300
```

Then tell the repository about the domain:

```text
Settings → Pages → Custom domain
  example.com
  Save
```

GitHub runs a DNS check next to the field and starts treating `example.com` as the canonical hostname. With the Actions deploy source there's nothing to commit. On a branch deploy, the same save commits a `CNAME` file to the publishing branch; leave it there, and don't edit it by hand.

Verify propagation with `dig`. The `+short` flag strips the ceremony and prints just the answers:

```bash
# Apex A records should match GitHub's published IPv4 set.
dig +short A example.com

# Apex AAAA records should match GitHub's published IPv6 set.
dig +short AAAA example.com

# www should resolve via CNAME to your-username.github.io and then to the same IPs.
dig +short CNAME www.example.com
dig +short A www.example.com
```

If `dig` returns nothing or returns stale values, your local resolver is caching. Try `dig @1.1.1.1 ...` or `dig @8.8.8.8 ...` to query a public resolver directly - both bypass your ISP's cache and your `nsswitch.conf`. Propagation is usually minutes, occasionally hours; GitHub's docs allow up to 24 hours.

## How it fits together

```mermaid
flowchart LR
  browser[browser] -->|example.com| dns[DNS resolver]
  dns -->|A/AAAA records| ghip[GitHub Pages IPs]
  ghip --> pages[GitHub Pages edge]
  pages -->|custom domain from Pages settings| match{hostname matches?}
  match -->|yes| serve[serve site]
  match -->|no, canonical differs| redirect[301 to canonical]
```

DNS gets the browser to GitHub's edge; the custom domain in your Pages settings tells the edge which hostname is canonical and which to redirect.

## Common pitfalls

| Pitfall | Why it happens | Fix |
|---|---|---|
| Setting only one or two of the four `A` records | The IP list is a round-robin set; missing entries reduce availability and may slow failover. | Add all four IPv4 records, and all four IPv6 records if you want IPv6 reachability. |
| Copying GitHub's IPs from a blog post and not the docs | The list changes occasionally; old posts go stale. | Always copy from the live [docs page](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). |
| Using a `CNAME` record on the apex (`@`) | Most DNS providers reject this; some accept it via "CNAME flattening" extensions, but it's non-standard. | Use `A`/`AAAA` for the apex; reserve `CNAME` for `www`. |
| Committing a `CNAME` file and expecting it to set the domain | With GitHub Actions as the deploy source, GitHub ignores the file. | Set the domain in Settings → Pages → Custom domain. |
| Someone else's site appears on one of your subdomains | A wildcard or leftover DNS record points at GitHub Pages, and the domain isn't verified to your account. | Verify the domain, delete records you no longer use, and never use wildcard records for Pages. |
| Long TTLs on day one, then waiting hours to see a fix | TTLs persist in caches for their full duration regardless of when you change the record. | Set TTL 300 while configuring; raise to 3600+ only after the records are stable. |

## Exercises

1. Buy a domain (or use one you own). At your registrar, create the four apex `A` records, four `AAAA` records, and the `www` `CNAME` exactly as the GitHub docs prescribe. Set TTLs to 300 during configuration.
2. Verify the domain in your profile's Pages settings, then enter your canonical hostname under Settings → Pages → Custom domain in the repo. Confirm the DNS check next to the field passes.
3. Run the four `dig +short` queries from the walkthrough. Verify each answer matches what you configured. Re-run them against `@1.1.1.1` to bypass your local resolver and compare.

## Recap & next
- Cloudflare Registrar, Porkbun, and Namecheap are all reasonable; ignore the upsells.
- Apex needs `A` and `AAAA` records - four of each - pointing to GitHub's currently-published IP set. Always copy IPs from GitHub's docs, never a third-party copy.
- `www` (or any subdomain) uses a single `CNAME` to `<username>.github.io`.
- The custom domain lives in Settings → Pages; with an Actions deploy any `CNAME` file is ignored. Verify the domain on your account first, and never use wildcard records.
- Pick apex or `www` as canonical; GitHub auto-redirects the other. Use short TTLs while configuring, raise them once stable. Verify with `dig +short`.

Next, **HTTPS, enforcing it, and verifying the live deploy** - the final lap: cert, redirect, and a polish-check across the production site.
{% endraw %}
