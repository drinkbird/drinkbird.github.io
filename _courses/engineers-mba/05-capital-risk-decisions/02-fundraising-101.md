---
chapter_id: 2
chapter_slug: fundraising-101
chapter_title: "Fundraising 101"
chapter_summary: "Walks through the standard funding round structure, pre/post-money math, dilution mechanics, and preferred vs common stock. Shows how 409A determines option strike price and includes worked exit-scenario analysis."
---

{% raw %}
## What you'll learn
- The standard funding round structure from seed through IPO, and what each round is *for*.
- Pre-money vs. post-money valuations, dilution math, and the cap table.
- Preferred vs. common stock and why the distinction matters at exit.
- 409A valuations, option strike prices, and what they mean for your equity.

## Concepts

Software companies are unusual: they require lots of capital upfront to build product and acquire customers, but produce relatively little cash for years. The bridge between *capital needed* and *cash generated* is fundraising. Most engineers at startups encounter fundraising as a series of confusing emails and dilutive moments without understanding the structure.

The structure matters. Your equity, your understanding of company runway, and your ability to read board-level signals all depend on knowing how the money flows.

### The standard round structure

Companies raise in a sequence of rounds. Each round has a typical purpose, size, and valuation pattern.

| Round | Typical size | Purpose | Typical valuation |
|---|---|---|---|
| Pre-seed / friends-and-family | $100k-$1M | Build prototype | $3-10M |
| Seed | $1-5M | Reach product-market fit | $10-30M |
| Series A | $5-15M | Scale early traction; build sales motion | $30-100M |
| Series B | $20-50M | Scale GTM; expand product | $100-500M |
| Series C | $50-100M | Scale further; consider international | $500M-$2B |
| Series D+ / growth | $100M+ | Capital for acquisitions, public-market prep | $2B+ |
| IPO | varies | Liquidity for founders/investors; growth capital | varies |

The numbers shifted dramatically in different eras. 2020-2021 saw inflated rounds at any stage; 2022-2024 saw many of the same companies struggle to raise at flat or down valuations, and since 2025 capital has concentrated heavily in AI companies. The structure is consistent; the multiples are not.

The pattern within software:

```text
Seed: prove the product
Series A: prove the GTM
Series B: prove the scaling
Series C: prove the durability
Growth/IPO: prove the cash flow
```

Companies that try to raise rounds without proving the corresponding milestone struggle. The rule of thumb: each round should validate the next.

### Pre-money vs. post-money

The arithmetic that confuses everyone the first time.

**Pre-money valuation**: the company's worth *before* the new capital enters. If a Series A is "$50M pre" and the round is $10M, the company is valued at $50M just before the round and $60M just after.

**Post-money valuation**: pre-money + new capital. The valuation *after* the round closes.

The investor's ownership is: (round size) / (post-money valuation).

```text
Round: $10M
Pre-money: $50M
Post-money: $50M + $10M = $60M
Investor ownership: $10M / $60M = 16.67%
```

Founders prefer to negotiate on pre-money (the company is worth $50M before you put money in). Investors prefer post-money (the company is worth $60M after). Same arithmetic, different anchoring.

### Dilution

Every funding round dilutes existing shareholders. A 20% round means existing shareholders' ownership shrinks to 80% of what it was.

```text
Before Series A:
  Founders: 70%
  Seed investors: 20%
  Option pool: 10%

After Series A (20% round):
  Founders: 70% × 0.80 = 56%
  Seed investors: 20% × 0.80 = 16%
  Option pool: 10% × 0.80 = 8%
  Series A investors: 20%
  Total: 100%
```

Notice the option pool got diluted too. In practice, Series A investors usually require the option pool to be *expanded back* to a target percentage (often 10-15%) before they invest - which means the dilution comes out of the founders' and existing investors' shares, not the new investors'.

Over the full lifecycle, founders typically end with 15-30% of the company by IPO. The rest is investors, employees, and management hires.

### Preferred vs. common stock

**Common stock** is what employees get (via options) and what founders typically hold. Standard ordinary shares.

**Preferred stock** is what investors get. Preferred carries protections that common doesn't:

- **Liquidation preference.** At exit, preferred holders get their money back *first* before common holders get anything. The standard is a 1x *non-participating* preference: each preferred holder gets the greater of its money back or what it would receive by converting to common. 2x or 3x preferences, and *participating* preferred (money back *and* a pro-rata share), existed historically but are rare now.
- **Anti-dilution protection.** If a future round happens at a lower price, preferred shares get re-priced to limit dilution.
- **Pro-rata rights.** The right to maintain ownership percentage in future rounds.
- **Governance and information rights.** Board seats, regular financial reporting, etc.
- **Veto rights.** Approval over major decisions (acquisition, new fundraising, executive hires).

The implication: at exit, the *split* of proceeds depends heavily on the preference stack. A company that "sold for $100M" after raising $80M might pay $80M to preferred holders (recovering their investment) and only $20M to common. Founders and employees with common-only get the residual.

Worst-case: a "down exit" where the company sells for less than the total preference stack. Founders and employees can get $0 even from a $50M sale if preferred holders absorb the whole amount.

### 409A and option strike price

The 409A is an independent valuation of common stock for tax purposes. To get the IRS's safe-harbour treatment, companies use an independent valuation firm and refresh the valuation at least every 12 months, or sooner after material events such as a new funding round.

The 409A sets the *strike price* for new option grants. When you join a company and get options at "$2/share strike," the 409A determined that $2.

Why this matters to you:
- A *low* 409A is good for new option grants (lower strike = more upside).
- A *high* 409A means a smaller spread between strike and current value.
- The 409A is often 20-50% of the latest preferred share price. So if a Series B priced at $10/share, the 409A might be $2-5/share.

When a company raises a new round at a higher preferred price, the 409A usually rises too (but with a lag). Employees joining *before* the 409A re-priced get the old strike - sometimes a significant arbitrage.

If you ever join an early-stage company and get options, your real upside depends on the spread between strike and eventual exit price. A $0.50 strike on options that exit at $20 is a 40x return. A $15 strike on options that exit at $20 is barely worth exercising.

### Reading the cap table

The cap table (capitalization table) is the list of all shareholders, their share counts, their share class, and their percentages. Every company has one; many employees never see theirs.

The relevant lines for an employee:

- **Total shares outstanding** - denominator for ownership calculations.
- **Your option grant size** - numerator. Plus your vesting schedule.
- **Outstanding preferred stack** - affects exit math.
- **Available option pool** - informs whether future grants are likely.

You usually have legal rights to information about your own grant. Many companies provide a self-service portal (Carta, Pulley) showing your equity status.

### Why this matters to engineers

Several practical reasons:

1. **Compensation negotiation.** Equity is part of the offer. Understanding the offer requires understanding what stage the company is at, what the dilution path looks like, and what the strike/valuation implies.
2. **Company-stage signals.** "We raised a large $20M Series A at $80M pre" tells you a lot: the company is at growth-acceleration stage; it plans to spend that money over roughly 18-24 months, so burn is likely heading toward $10M/year; the next round will need significant revenue scaling.
3. **Strategic context.** A company that just raised a big round will spend; a company that hasn't raised in 18 months is either profitable or running out of runway. The fundraising state is a strong signal about company behaviour.
4. **Personal financial planning.** Your equity is potentially a major asset; treating it as "lottery tickets" without understanding the math is leaving money on the table.

## Walkthrough

A worked example. You're being offered a Series B startup with these terms:

```text
Offer:
  Base: $200k
  Equity: 0.10% of the company (20,000 options out of 20,000,000 fully diluted shares)
  Strike price: $2.50 per option
  Vesting: 4 years, 1-year cliff, monthly thereafter

Company context:
  Series B raised 6 months ago: $30M at $200M pre, $230M post
  Preferred Series B price: $11.50/share ($230M / 20M shares)
  409A: $2.50/share (consistent with strike)
  Series B ownership: $30M / $230M ≈ 13%

  Total preferred stack across rounds: ~$50M cumulative invested,
  all 1x non-participating
```

What this offer looks like in different scenarios:

```text
Scenario: Company sells for $1B
  Every preferred holder converts to common: its pro-rata share beats
  getting its money back (Series B: 13% × $1B = $130M vs $30M)
  Your 0.10% × $1B = $1M
  Less strike cost: 20,000 × $2.50 = $50k
  Less taxes (~30-40%)
  Net: ~$570-665k

Scenario: Company sells for $300M
  Still above the Series B post-money ($230M), so preferred still converts
  Your 0.10% × $300M = $300k
  Less strike ($50k) and taxes
  Net: ~$150-175k

Scenario: Company sells for $150M
  Below $230M, Series B does better taking its $30M preference
  (13% × $150M ≈ $20M), so $30M comes off the top
  Everyone else splits the remaining $120M pro rata:
  your share ≈ 0.10% / 87% × $120M ≈ $138k
  Less strike ($50k) and taxes
  Net: ~$53-62k

Scenario: Company sells for $50M (down exit)
  The $50M preference stack absorbs essentially everything
  Common gets roughly $0
  Your options: worth $0
  Net loss: time-opportunity cost
```

Notice where the preference starts to bite: not at the headline $50M stack, but at the exit value where the *last* round would rather take its money back than convert - here, anything below the Series B post-money. With participating preferred, investors would take their money back *and* their pro-rata share at every exit value, which is why that one term matters so much.

A senior engineer should be able to do this math before signing the offer. The "good" outcome scenarios anchor expectations; the "bad" scenarios reveal the downside risk that equity represents. A reasonable offer evaluation includes some probability-weighting across these scenarios.

## How it fits together

```mermaid
flowchart LR
  founders[Founders + seed] -->|raise| roundA[Series A]
  roundA -->|raise| roundB[Series B]
  roundB -->|raise| roundC[Series C / growth]
  roundC --> ipo[IPO or M&A exit]
  each_round[Each round dilutes existing holders] -.-> founders
  pref[Preferred stack] --> exit_math[Exit proceeds split]
  ipo --> exit_math
  exit_math --> common[Common holders: residual]
```

## Common pitfalls

| Pitfall | Why it happens | Fix |
|---|---|---|
| Treating equity as fixed | Forgetting future dilution | Model dilution through all expected future rounds. |
| Ignoring liquidation preference | Optimistic equity math | Check the preference stack; it can absorb the entire exit. |
| Counting option grants as 'free' | Strike cost is real | Include strike × shares in the cost calculation. |
| Misreading 'fully diluted' | Different ownership numbers depending on definition | Ask: "what's my percentage on a fully-diluted basis assuming the announced future grants?" |
| Skipping 409A timing | Joining right after a re-price means high strike | Joining before the 409A update can yield a better strike. |

## Exercises

1. For your own company (if private), find out the current valuation, the total preferred stack, and the size of the option pool. If you have options, compute the breakeven exit price (the price at which your options become worth exercising).
2. Read a Form S-1 from a well-known tech IPO ([Snowflake](https://www.sec.gov/Archives/edgar/data/1640147/000162828020013010/snowflakes-1.htm), [HashiCorp](https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001720671&type=S-1), etc). Find the cap table section. Note the dilution pattern from seed to IPO, and the founder vs. employee vs. investor splits.
3. Pretend you've been offered a job at three companies - pre-PMF startup, Series B, and pre-IPO. For each, write down what you'd want to know before signing. The list is longer than most engineers realise.

## Recap & next

- Funding rounds follow a standard pattern (seed → A → B → C → growth → IPO), each validating a specific milestone.
- Pre-money + investment = post-money; ownership = investment / post-money.
- Preferred stock has liquidation preference; common holders get the residual at exit.
- 409A sets option strike prices; the spread between strike and exit price is your real upside.

Next, **The investment case** - how to write a memo asking for resources that gets read, taken seriously, and approved.
{% endraw %}
