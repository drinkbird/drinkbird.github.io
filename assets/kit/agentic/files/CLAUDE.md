# orders-service

Java 25, Maven, PostgreSQL. Plain JDK HTTP server, no framework.

## Checks
- `./check quick` after every edit. `./check full` before saying you are done.
- Full logs are in `target/check.log`. Read it only if the summary isn't enough.

## Rules
- Money is `Money` (BigDecimal, scale 2, HALF_EVEN). Never `double`.
- Time comes from an injected `Clock`. Never call `Instant.now()` directly.
- Bug fixes start with a failing test. Don't edit existing assertions to make a build pass:
  stop and explain instead.

## Traps
- Table `legacy_orders` is written by the billing system. Read only.

## Where to look
- Pricing and discounts: docs/pricing.md
- Order states and transitions: docs/order-states.md

<!-- Maintainers: every line must prevent a real mistake. Review monthly. -->
