---
chapter_id: 5
chapter_slug: https-and-verifying-the-deploy
chapter_title: "HTTPS, enforcing it, and verifying the live deploy"
chapter_summary: "Closes the module with Let's Encrypt certificate provisioning, the 'Enforce HTTPS' checkbox, why not to assume HSTS on a custom domain, and the canonical 301 redirect. Provides four `curl` verification commands and a seven-step pre-launch checklist covering cert, redirects, meta tags, social previews, RSS, sitemap, and analytics."
---

{% raw %}
## What you'll learn
- How GitHub provisions a Let's Encrypt certificate for your custom domain, and what can delay it.
- What the "Enforce HTTPS" checkbox actually does, and when to enable it.
- What HSTS would add, and why you shouldn't assume Pages sends it on a custom domain.
- The canonical-redirect behavior: which hostname becomes the 301 source and which the target.
- A final, runnable checklist that catches the small things that would otherwise embarrass you in week one.

## Concepts

Once DNS resolves to GitHub's edge and the custom domain is saved in Settings → Pages, GitHub asks [Let's Encrypt](https://letsencrypt.org/) to issue a TLS certificate. GitHub's docs say HTTPS can take up to an hour to become available after you configure the domain (DNS changes themselves can take up to 24 hours to propagate). The status surfaces under Settings → Pages. If it hangs much longer, the cause is almost always a DNS record GitHub can't validate against - a missing `A` record, a wrong IP from a stale blog post, or a `CAA` record that doesn't list `letsencrypt.org`. Removing the custom domain and adding it again restarts provisioning.

The "**Enforce HTTPS**" checkbox appears on the same page once the certificate exists. With it off, GitHub serves both HTTP and HTTPS. With it on, requests to `http://...` get a 301 to `https://...` before they reach your content. Enable it once the cert is live. The only reason to defer is active DNS debugging - turning on enforcement before the cert exists locks visitors out.

Don't assume HSTS comes with it. [HSTS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security) is a `Strict-Transport-Security` response header that tells the browser to refuse plain HTTP for your domain for a while, so even a typed `http://` never leaves the machine. `*.github.io` addresses are on the browsers' built-in HSTS list, but a custom domain on Pages may come back without the header, and Pages has no setting for response headers. Check what you actually get (the walkthrough shows how) and treat HSTS as a bonus, not a guarantee. The Enforce HTTPS redirect is what protects your visitors either way.

Whichever hostname you entered as the custom domain becomes canonical; the other gets a 301, as long as its DNS also points at GitHub. With HTTPS enforced, the redirect is HTTPS-to-HTTPS. Confirm it with `curl -I` after enforcement is on.

## Walkthrough

After the DNS records and the custom domain are in place, watch the certificate status:

```text
Settings → Pages
  Your site is live at https://example.com
  TLS certificate: ✓ active
  [✓] Enforce HTTPS
```

Tick the box. Then verify from a terminal - four commands cover the load-bearing checks:

```bash
# 1. Cert valid? Look at the issuer, dates, and subject.
#    The output shows the chain; the leaf cert should be issued by "Let's Encrypt".
curl -vI https://example.com 2>&1 | grep -E "subject:|issuer:|expire date:"

# 2. HTTP → HTTPS redirect working?
#    Expect HTTP/1.1 301 Moved Permanently and a Location: https://...
curl -sI http://example.com | head -5

# 3. Non-canonical → canonical redirect working?
#    If example.com is canonical, www should 301 to it (and vice versa).
curl -sI https://www.example.com | head -5

# 4. Any HSTS header? Empty output means none.
curl -sI https://example.com | grep -i strict-transport-security
```

Read the responses. The first should show `Let's Encrypt` as the issuer and an expiry at most 90 days out (Let's Encrypt is shortening that to 64 days from February 2027 and 45 days in 2028; GitHub renews automatically). The second should be a 301 with `Location: https://example.com/`. The third should be a 301 with `Location: https://example.com/` as well - that's the canonical redirect working.

Now run a seven-step checklist across the whole site. Treat it as a gate before you tell anyone the blog exists:

```text
1. Open https://<canonical>/ in a clean browser profile. Site loads, no mixed-content warnings.
2. Open https://<non-canonical>/some-post/. It 301s to https://<canonical>/some-post/.
3. View source, check <meta name="description"> is present and post-specific (Module 4.1).
4. Run the URL through the Facebook Sharing Debugger and LinkedIn Post Inspector (Module 4.2).
5. Hit /feed.xml directly - RSS XML loads (Module 4.3).
6. Open /sitemap.xml - sitemap loads (Module 4.1 / jekyll-sitemap).
7. Trigger a pageview in the analytics dashboard from a new device (Module 4.4).
```

If any item fails, fix it before sharing the URL. The most common single failure at this stage is item 4, usually "image not appearing" in the debugger. Check the built page's `og:image`: if it's missing, the fallback image was set as a top-level `image:` in `_config.yml` instead of under `defaults:`; if it starts with `http://localhost`, you're looking at a `jekyll serve` build rather than production (both covered in Module 4.2). After fixing, force a re-scrape - the debuggers cache aggressively.

For the cert renewal itself, you do nothing. GitHub renews the certificate automatically as long as DNS keeps pointing where it should, however short Let's Encrypt makes its lifetime. If you change registrars or migrate DNS to a different provider, the renewal will fail if the new records aren't in place before the old cert expires - keep the `A`/`AAAA` records consistent across the cutover.

## How it fits together

```mermaid
flowchart LR
  visitor[visitor] -->|http://example.com| edge[GitHub Pages edge]
  edge -->|enforce HTTPS = on| r1[301 to https]
  r1 --> https_edge[edge, HTTPS]
  visitor -.->|https://www.example.com| https_edge
  https_edge -->|custom domain says apex is canonical| r2[301 to https://example.com]
  r2 --> serve[serve canonical content]
```

Two 301s funnel every visitor onto a single canonical HTTPS URL.

## Common pitfalls

| Pitfall | Why it happens | Fix |
|---|---|---|
| "Enforce HTTPS" is grayed out | Certificate hasn't provisioned yet; DNS records may be wrong. | Re-check `A`/`AAAA` records match GitHub's published IPs; wait. If still stuck after a few hours, remove and re-add the custom domain. |
| Cert provisioning hangs for hours | A `CAA` record doesn't list Let's Encrypt, or one of the apex IPs is wrong. | Remove the `CAA` record (or add `letsencrypt.org` to the allowlist); reverify all four `A` records. |
| Social previews show no image after going live | No `og:image` on the page (fallback set outside `defaults:`), or a cached scrape from before the fix. | Fix the fallback as in Module 4.2, then force a re-scrape in the Facebook debugger or LinkedIn Post Inspector. |
| `www` doesn't redirect, or doesn't resolve at all | The `www` `CNAME` record is missing; GitHub can only redirect a hostname whose DNS points at Pages. | Add `CNAME www → <username>.github.io` and recheck Settings → Pages → Custom domain. |
| Planning around HSTS that isn't there | Enforce HTTPS adds a redirect, not necessarily a `Strict-Transport-Security` header, and Pages can't be configured to send one. | Check with `curl`; rely on the redirect. If you need custom headers, put a CDN in front or host elsewhere. |

## Exercises

1. With your custom domain live, enable "Enforce HTTPS" and run the four `curl` commands from the walkthrough. Save the outputs - they are your "first deploy verified" artifact.
2. Run the seven-step checklist top to bottom on your live site. Note any failure, fix it, re-run that step until clean.
3. Open your site in a private/incognito window and on a mobile data connection (off your home Wi-Fi). Confirm it loads from a fresh DNS resolver and that analytics records the pageview within a few minutes.

## Recap & next
- HTTPS certificates are Let's Encrypt, provisioned automatically once DNS and the custom domain are correct; GitHub's docs say up to an hour.
- Enable "Enforce HTTPS" as soon as the cert is live. Check for HSTS rather than assuming it.
- The custom domain in Settings → Pages decides which hostname is canonical; GitHub 301s the other one. Verify with `curl -I`.
- Run the seven-step checklist before announcing the site - cert, redirects, meta tags, social previews, feed, sitemap, analytics.
- Cert renewal is automatic; the only thing that breaks it is broken DNS, so leave records alone unless you mean to change them.

The blog is live. Module 5 deployed it; Module 6 is about living with it.

Next, **Writing workflow - drafts, scheduled posts, and an editor setup that doesn't fight you** - the day-to-day mechanics of actually putting words on the site you just shipped.
{% endraw %}
