---
chapter_id: 2
chapter_slug: reading-a-pnl
chapter_title: "Reading a P&L without panic"
chapter_summary: "Walks through the standard software P&L line by line - revenue, COGS, gross margin, R&D/S&M/G&A - and shows what 'good' looks like for SaaS. Explains why where engineering costs are classified materially shifts the ratios investors and execs benchmark."
---

{% raw %}
## What you'll learn
- The shape of a software company's income statement, line by line - revenue down to net income.
- What each line tells you about the business, and what "good" numbers look like for SaaS.
- Why R&D, S&M, and G&A are usually broken out separately, and how to read the ratios.
- Where engineering costs land on the P&L and why that placement matters.

## Concepts

The Profit and Loss statement - P&L, or income statement - is the single document executives stare at most. Public companies publish theirs quarterly in their [10-Q filings](https://www.sec.gov/edgar/search/); private ones produce a version every month for the board. Once you can read one fluently, you can follow most exec conversations about company health.

It always has the same skeleton:

```text
                                    Q3'25       % of revenue
Revenue                           $100.0M           100%
  Cost of Revenue (COGS)          $(25.0)M         (25)%
                                  ────────
Gross Profit                       $75.0M            75%   ← gross margin
                                  ────────
Operating Expenses
  R&D                            $(30.0)M          (30)%
  Sales & Marketing              $(40.0)M          (40)%
  General & Admin                $(10.0)M          (10)%
                                  ────────
Operating Income (Loss)           $(5.0)M           (5)%
  Other income / expense           $1.0M             1%
  Taxes                            $0.0M             0%
                                  ────────
Net Income (Loss)                 $(4.0)M           (4)%
```

You read top-to-bottom. Each section answers one question.

### Revenue: what did customers pay us this period?

For SaaS, this is almost always recognised *ratably* - a $120k annual contract becomes $10k of revenue each month, not a $120k spike at signing. The cash hit the bank account upfront; the *revenue* line on the P&L doesn't. This is why "ARR" (annual recurring revenue) and "revenue" can diverge sharply when a company is growing fast or signing long deals - more on that in [Cash, profit, accruals: what each actually means](/courses/engineers-mba/01-foundations-business-os/03-cash-profit-accruals/).

Read the year-over-year growth rate (typically shown alongside the absolute number). For B2B SaaS, the rough bar is: 100%+ is hypergrowth, 40–60% is solid growth-stage, 20–30% is late-stage but healthy, sub-20% with profitability is mature, sub-20% without profitability is a problem.

### COGS: what did it cost to *deliver* the revenue we recognised?

For a SaaS company, COGS is mostly *cloud infrastructure, customer support, third-party service costs*, and *the salaries of people who run the production service* (SREs, support engineers, sometimes a fraction of platform engineering). It does *not* include the salaries of engineers building *new* features - that's R&D.

Gross margin = (Revenue − COGS) / Revenue. This is the most diagnostic number on the entire statement. It tells you how much money is left over after you've delivered what the customer paid for, before you've paid for anything else.

| Industry | Typical gross margin |
|---|---|
| SaaS | 70–85% |
| Marketplaces | 60–80% (depending on take rate) |
| Hardware | 30–50% |
| Retail | 20–40% |
| Cloud infrastructure providers | 50–65% |

A SaaS company with 50% gross margin is usually doing something wrong, or isn't really pure software. A SaaS company at 85% has a beautiful business - they have huge surplus to spend on R&D and S&M.

The modern exception is AI-heavy products. Every call to a large model costs inference compute, and that compute is COGS, so a product built on model calls often runs a gross margin well below the 70-85% band even when it is "just software". That is one reason AI features tend to be priced on usage or credits rather than flat seats ([Pricing & packaging in B2B SaaS](/courses/engineers-mba/03-markets-customers-gtm/03-pricing-and-packaging/) covers the pricing side).

### Operating expenses: R&D, S&M, G&A

These are the costs of *growing* the business, not delivering what the customer already paid for. Public companies break them into three buckets:

- **R&D (Research & Development)** - the salaries of engineers building new features, plus a slice of management, plus product/design. For most SaaS companies, R&D is 15–30% of revenue. Under-investing here is a slow death; over-investing without a clear product strategy burns cash.
- **S&M (Sales & Marketing)** - sales team comp, ad spend, marketing programs, demand gen, partner programs. For SaaS, this is often the largest single line item - 30–50% of revenue is common at growth stage, and the line on which "is this company efficient?" is most often litigated. It encodes [CAC](/courses/engineers-mba/01-foundations-business-os/04-unit-economics/): every dollar of S&M is buying some amount of new ARR.
- **G&A (General & Administrative)** - finance, HR, legal, the CEO's office, real estate. The "boring overhead." Typically 8–15% of revenue; if it's bigger than that, something is structurally off.

### Operating income, net income

**Operating income** = Gross profit − Opex. This is the profitability of the actual *operations* of the business, before you account for taxes, interest, or one-time events. For SaaS, this is the line investors care most about, often expressed as "operating margin" or "non-GAAP operating margin" (the latter strips out stock-based compensation, which is enormous in software).

**Net income** = Operating income + Other income/expense − Taxes. This is what hits retained earnings. For software companies, the gap between operating and net income is usually small unless they have significant interest income (large cash piles) or one-time items.

### Where engineering lands

A senior engineer's loaded cost (~$425k all-in including comp, benefits, equity, infrastructure) is on the P&L *somewhere*. The placement depends on what they do:

| Role | Where on the P&L | Why |
|---|---|---|
| SRE running production | COGS | Cost of delivering current revenue |
| Customer support engineer | COGS | Same |
| Product engineer (new features) | R&D | Investment in future revenue |
| Platform engineer (internal tools) | R&D | Investment, even if internal |
| Sales engineer (pre-sales) | S&M | Helps close deals |
| IT engineer | G&A | Overhead, not customer-facing |

The same person doing the same work can land in two different buckets depending on framing. This matters: shifting headcount from R&D to COGS can hurt gross margin while improving R&D efficiency, and vice-versa. Finance teams care about which bucket because the ratios drive valuation multiples.

One more wrinkle surprises most engineers: not every engineering salary dollar hits the P&L when it's paid. Under US GAAP's rules for internal-use software (ASC 350-40, which covers most SaaS platforms), part of the cost of engineers building new functionality can be *capitalised* - recorded as an asset on the balance sheet - and then *amortised* over the software's useful life, often three to five years. Two consequences follow. Capitalising more engineering raises operating income today and lowers it in later years, as the amortisation arrives. And because EBITDA adds amortisation back, EBITDA and operating income can tell quite different stories about the same engineering spend. If finance asks you to tag time against "capitalisable" projects, this is why. The FASB [rewrote the capitalisation trigger in 2025](https://dart.deloitte.com/USDART/home/news/all-news/2025/sep/fasb-amends-guidance-on-software-costs) (ASU 2025-06, effective for annual periods beginning after 15 December 2027), dropping the old project-stage model; exactly what qualifies is your finance team's call.

## Walkthrough

Pull a real one. Here's Atlassian's FY24 GAAP P&L (fiscal year ended June 2024; [results release](https://investors.atlassian.com/news/news-details/2024/Atlassian-Announces-Fourth-Quarter-and-Fiscal-Year-2024-Results/default.aspx)) presented in the same structure:

```text
Revenue                          $4,359M         100%
Gross profit                     $3,555M          81.6%
  R&D                           $(2,184)M        (50.1)%
  Marketing & sales               $(878)M        (20.1)%
  G&A                             $(611)M        (14.0)%
Operating loss                    $(117)M         (2.7)%
```

(Lines are rounded to the nearest million, so they sum to within $1M of the reported operating loss.)

Four things to notice:

1. Gross margin of ~82% is excellent - pure-software SaaS at scale.
2. R&D at 50% of revenue is enormous. Atlassian invests heavily in product breadth (Jira, Confluence, Bitbucket, Compass, Loom…). That's a strategic choice - they're betting product breadth is the moat.
3. S&M at only 20% is unusually low for SaaS. Atlassian famously runs a low-touch, self-service motion - most customers buy without ever talking to a salesperson. The low S&M ratio is the visible footprint of that strategy.
4. Stock-based compensation (roughly $1.1B in FY24) more than accounts for the GAAP operating loss. On a non-GAAP basis, which strips SBC out, Atlassian is solidly profitable - exactly the GAAP/non-GAAP gap the pitfalls table below warns about.

Compare with a sales-led peer: Salesforce's R&D is ~14% and S&M is ~37% of revenue (FY24). Same industry, completely different P&L shape, because the *strategy* is different.

## How it fits together

```mermaid
flowchart TD
  rev[Revenue from contracts] --> gp[Gross profit]
  cogs[COGS: infra, support, SREs] --> gp
  gp --> oi[Operating income]
  rnd[R&D: product engineering] --> oi
  sm[S&M: sales team, marketing] --> oi
  ga[G&A: finance, HR, legal] --> oi
  oi --> ni[Net income]
  tax[Taxes, other] --> ni
```

## Common pitfalls

| Pitfall | Why it happens | Fix |
|---|---|---|
| Conflating revenue with cash | Revenue is recognised ratably; cash arrives in lumps | Look at the cash flow statement alongside the P&L. We cover this next chapter. |
| Treating gross margin as just a finance metric | It encodes "how scalable is this business?" | Low gross margin caps how much you can invest in R&D and S&M - it's a strategy constraint, not a finance trivia. |
| Ignoring stock-based compensation | SaaS companies report "non-GAAP" numbers that hide SBC | SBC is real dilution; read both GAAP and non-GAAP. |
| Misreading R&D as "engineering" | R&D includes product, design, eng management, and engineering benefits | When you see "20% of revenue going to R&D", remember it's not all engineers' base salaries. |
| Assuming bigger R&D = better company | Spend without strategy burns cash | Compare R&D-as-%-of-revenue across years - is it scaling efficiently or growing as fast as headcount? |

## Exercises

1. Pull the latest 10-Q from any public SaaS company you use. Identify revenue, gross margin, R&D %, S&M %, and operating margin. Compare the structure to Atlassian's above. Write one sentence per number explaining what it implies about the company's strategy.
2. For your own team, estimate which P&L bucket your salary lands in. If you're not sure, ask your finance partner - the answer often surprises engineers and reveals how your work is "framed" upstream.
3. Find a software company whose gross margin is below 60%. Look at the 10-K footnotes to find out *why* (usually: significant professional services revenue, hosted hardware costs, or significant infrastructure pass-through). The reason almost always reveals the business model.

## Recap & next

- The P&L is the same five-section skeleton everywhere: revenue, COGS, opex (R&D/S&M/G&A), operating income, net income.
- Gross margin is the most diagnostic single number - it caps how much you can invest in everything else.
- The split of opex into R&D/S&M/G&A encodes the company's strategy: a heavy S&M ratio signals sales-led; a heavy R&D ratio signals product-led.
- Where engineering costs land (COGS vs R&D) depends on what the engineer does, and the placement materially affects which ratios look healthy.

Next, **Cash, profit, accruals: what each actually means** - why a profitable company can still run out of money.
{% endraw %}
