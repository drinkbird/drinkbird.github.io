---
chapter_id: 5
chapter_slug: build-vs-buy-economics
chapter_title: "Vendor economics & build-vs-buy at scale"
chapter_summary: "Uses 3-year TCO comparisons to show why build typically loses for commoditised or regulated capabilities. Covers switching costs, integration debt, and vendor concentration risk with worked Stripe vs build-payments example."
---

{% raw %}
## What you'll learn
- Total Cost of Ownership (TCO) - what to include and what's commonly missed.
- Switching costs, integration debt, and the lock-in math that makes vendor choices semi-permanent.
- Vendor concentration risk and how to manage it.
- The narrow cases where "build it ourselves" actually wins.

## Concepts

The engineering "build vs. buy" question gets revisited about once a year per major tool. The naive version compares "annual SaaS subscription" to "engineering cost to build." The strategic version is much harder - and almost always weighted further toward "buy" than the naive comparison suggests.

### Total Cost of Ownership (TCO)

TCO is the *complete* cost of a tool over its useful life, including hidden costs. The textbook breakdown:

| Cost type | Captures | Often missed |
|---|---|---|
| Licence / subscription | Direct vendor invoice | - |
| Implementation | Setup, customisation, integration work | Cross-functional time, change management |
| Operation | Ongoing administration, monitoring | Manager time, sprawl across teams |
| Training | Onboarding to the tool | Repeat training as the tool evolves |
| Support contracts | Premium support / dedicated CSM | Internal "support of the support" |
| Compliance / audit | Security and audit overhead | Renewal-cycle reviews, SOC2 questionnaires |
| Switching costs | When you eventually leave | Almost always omitted from initial analysis |

For SaaS tools, the rule of thumb: the 3-year TCO is 1.5-2x the visible subscription cost. For complex tools that need heavy configuration (CRMs, ERPs), 3-year TCO can be 3-5x. The auth example below counts only integration and upkeep, so it comes in lower (about 1.3x); add admin, compliance and eventual switching costs from the table and it moves into the usual range. For "build it ourselves," the multiplier is much higher because operational and switching costs are dramatic.

### Build vs. buy: the real math

The build case is almost always understated. Here's the typical TCO comparison for a hypothetical "internal auth system":

```text
Option A: Use Auth0 / Okta-style identity provider
  Year 1: $50k subscription + $40k integration work = $90k
  Year 2: $60k subscription + $10k upkeep = $70k
  Year 3: $70k subscription + $10k upkeep = $80k
  3-year TCO: $240k

Option B: Build internal auth
  Year 1: 2 engineers × 9 months @ $425k loaded = $638k
  Year 2: 1 engineer × full-year for ongoing dev/support = $425k
  Year 3: 1 engineer × full-year (security patches, OIDC updates,
          MFA, audit log, etc) = $425k
  3-year TCO: ~$1.49M

  Plus: opportunity cost of those engineers not building product.
  Plus: ongoing maintenance burden ~$200k/year past Year 3.
  Plus: switching cost if we ever want to migrate later.
```

Build is about 6x the TCO of buy in this example. The naive comparison ("$50k subscription vs. building it") gets the magnitude wrong by an order of magnitude.

Engineers reflexively underestimate build because:
- Ongoing maintenance gets compressed into "we'll keep it up to date" without sizing.
- Edge cases (compliance, audit, MFA, federation) aren't anticipated.
- The "we'll build a quick MVP" path leaves out the long tail of features the vendor already has.
- Opportunity cost (these engineers not building product) isn't priced in.

### When build does win

Build occasionally is the right answer. The cases:

1. **The capability is core to the product's strategic value.** If "great authentication" is what differentiates the product, building it is justified.
2. **The unit economics demand it.** At very high volumes, the marginal cost of a vendor's pricing becomes prohibitive vs. amortising a build. Dropbox is the canonical example: around 2016 it moved most user data off Amazon S3 onto its own storage system, Magic Pocket, once its scale made the economics flip.
3. **The vendor can't meet a specific requirement.** Compliance, latency, geographic, integration depth that no vendor offers.
4. **The vendor is unreliable or will go away.** Vendor risk is real; if the only vendor in a category is a 10-person startup, build the critical path internally.
5. **Switching from a vendor we have to leave.** This is a forced build, not a choice.

The pattern: build for things that are core differentiators or where vendor economics genuinely don't work at scale. Buy for everything else.

### Integration debt

When a SaaS vendor is integrated into your product, the integration accumulates as debt over time:

- API contracts may change
- The vendor may deprecate features you use
- Auth and rate-limit assumptions get baked in
- Custom logic written around vendor quirks accumulates
- The "thin wrapper" you wrote becomes the "thick wrapper" no one wants to touch

Integration debt usually surfaces during:
- Vendor pricing changes (you're trapped)
- Vendor outages (you have no fallback)
- Vendor acquisition (terms change)
- Vendor end-of-life (you must migrate)

Mitigation: thin abstractions over each external vendor, with the abstraction matching your domain rather than the vendor's API. This is more work upfront but pays dividends when you need to change vendors.

### Switching costs

The cost of moving from vendor X to vendor Y. The components:

- **Data migration.** Moving accumulated state. Can be huge for stateful systems (CRM, observability, code hosting).
- **Integration re-work.** Every integration written to X must be re-written to Y.
- **Training re-cost.** Users learn the new tool.
- **Operational delta.** Two vendors run in parallel during the cutover.
- **Risk premium.** The new vendor may turn out to be worse; switching back is also costly.

Switching costs are why vendor decisions are semi-permanent. The de facto "we'll switch when we need to" assumption is rarely accurate - most "we'll switch" plans never execute because the switching cost outweighs any annual savings. Note where the cost accrues: *trialling* a vendor is cheap to reverse, but every integration you write deepens the commitment. The decision that deserves the scrutiny is the one to integrate deeply.

### Vendor concentration risk

Relying on a single vendor for critical functionality creates concentration risk:

- The vendor can change pricing, or pass on someone else's change. US carriers' business-messaging fees flow straight through providers like Twilio: T-Mobile's per-SMS carrier fee [rose 1.5x in January 2026](https://support.twilio.com/hc/en-us/articles/44609260499995-T-Mobile-Messaging-Carrier-Fee-Changes-January-2026).
- The vendor can be acquired, and the acquirer's priorities win eventually: Salesforce bought Heroku in 2010 and removed Heroku's free tier in 2022.
- The vendor can go down (every cloud outage tells this story).
- The vendor can change strategic direction (Meta deprecating APIs; Atlassian ending support for its self-hosted Server products in 2024).

Mitigation strategies:
- **Multi-vendor by design** for critical path. Multi-cloud is the macro version; multi-CDN is the micro version.
- **Active second-source** - even if you don't use it daily, maintain a tested path.
- **Contractual protections** - price-cap clauses, deprecation notice clauses, data-portability clauses.

The 2022-2024 era taught many companies that "single vendor is fine" was an unhedged risk. Multi-vendor was suddenly important when vendors raised prices and customers were locked in.

### Build / buy / partner - revisited from the engineering side

[Build / Buy / Partner - the strategic version](/courses/engineers-mba/02-strategy/04-build-buy-partner/) covered build/buy/partner at the strategic level (acquisitions, market entry). The engineering-level version is the same question for individual capabilities. The framework:

| Capability type | Default choice |
|---|---|
| Core to product differentiation | Build |
| Commodity infrastructure | Buy or use cloud |
| Industry-standard (SSO, payments, email) | Buy |
| Specific regulatory or compliance need | Build only if no compliant vendor exists |
| Internal developer tooling | Buy first, build only if no vendor fits |
| Emerging tech (AI, etc.) | Partner first, build later |

The pattern: build the moat-relevant work; buy or partner everything else. Engineering teams that build everything end up with an internal ecosystem of half-built infrastructure that's worse than the vendor versions and can consume a large share of engineering capacity.

## Walkthrough

A worked decision. A SaaS company is choosing between using Stripe and building an internal payment processor.

```text
Option A: Use Stripe
  Stripe fees: 2.9% + $0.30 per transaction
  At $50M ARR: ~$1.5M/year in Stripe fees
  Engineering: 1 engineer × 3 months to integrate = ~$106k
  Ongoing: 0.25 engineer for maintenance = ~$106k/year

  3-year TCO: ~$4.5M fees + ~$425k engineering ($106k + 3 × $106k) ≈ $4.9M

Option B: Build internal payment processor
  Engineering: 8 engineers × 18 months = $5.1M
  Compliance: PCI DSS Level 1 certification = $200k initial, $100k/year
  Banking relationships: Setup $500k, maintenance complex
  Ongoing: 4 engineers full-time = $1.7M/year
  Card-network agreements (Visa, Mastercard): not feasible at this scale
  Fraud detection, dispute resolution, settlement: $1M+ to build

  Build cost (18 months): ~$7-8M
  Annual operating cost once live: $2-3M
  Stripe fees still paid during the 18-month build: ~$2.25M
  Interchange and card-network fees still paid once live: ~$1M/year
  3-year TCO: ~$14-16M

  Result: roughly 3x more expensive than Stripe over three years,
  with significant operational risk.
```

The build case is wildly unfavourable. Reasons:
- Payments are not the company's differentiator.
- Compliance overhead (PCI DSS) is structural and expensive.
- Card-network agreements are gated at scale most companies don't reach.
- Fraud, disputes, settlement are entire engineering disciplines.

The case for buy is overwhelming. The pattern is general: deeply commoditised, deeply regulated, and operationally complex categories should almost always be bought. Payments (Stripe), identity (Auth0/Okta), email (SendGrid/Postmark), error tracking (Sentry) and feature flags (LaunchDarkly) are the classics.

The build winners: companies where the capability *is* the product (Stripe building its own infrastructure for payments).

## How it fits together

```mermaid
flowchart LR
  capability[Capability needed] --> classify{Core differentiator?}
  classify -->|Yes| build[Build]
  classify -->|No| commodity{Commodity / regulated?}
  commodity -->|Yes| buy[Buy SaaS]
  commodity -->|No| evaluate{Vendor fit?}
  evaluate -->|Yes| buy
  evaluate -->|No| build
  buy --> tco[3-year TCO + switching cost]
  build --> opp[Ongoing cost + opportunity cost]
```

## Common pitfalls

| Pitfall | Why it happens | Fix |
|---|---|---|
| Comparing subscription to engineering build cost | Naive math | Use 3-year TCO with maintenance, switching, opportunity cost. |
| Underestimating ongoing maintenance | "We'll keep it up to date" | A built system requires 0.5-1 FTE/year in steady state per substantial component. |
| Ignoring switching costs in vendor choice | "We can switch later" | Switching costs make decisions semi-permanent. Choose carefully. |
| Single-vendor for critical path | Speed/ease | Critical-path systems should have a second-source plan, even if not actively used. |
| Build to learn (vs. build because we should) | "Engineering wants to" | Learning is a legitimate goal but not for production systems. |

## Exercises

1. Pick three SaaS tools your company uses. For each, estimate the 3-year TCO including hidden costs. Compare to the visible subscription. The factor is usually 1.5-2x for simple tools and higher for complex ones.
2. Identify one capability your team built that, in retrospect, should have been bought. What was the rationale at the time? What's the cumulative cost of the build decision so far?
3. For your tier of SaaS vendors, identify which are *concentration risks* - vendors where a price change, outage, or acquisition would seriously damage you. Map the second-source options for the top 3.

## Recap & next

- 3-year TCO is 1.5-2x the visible subscription for typical SaaS and 3-5x for complex tools; building usually costs several times more than buying.
- Build is rarely the right answer for commoditised or regulated capabilities; buy for those, build for differentiators.
- Switching costs make deep vendor integrations semi-permanent; choose with the next 5 years in mind.
- Vendor concentration is a structural risk worth actively managing for critical-path systems.

Next, kicking off **Module 5 - Capital, Risk & Decisions Under Uncertainty**, starting with **Capital allocation: how exec teams actually choose**.
{% endraw %}
