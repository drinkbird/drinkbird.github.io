# Expire unpaid orders

## Goal
Release reserved stock when a customer abandons checkout, so other
customers can buy it.

## Current behaviour
- Orders start as PENDING and reserve stock (domain/Order, persistence/StockRepository).
- Nothing ever releases that stock unless the order is cancelled by hand.

## Acceptance criteria
1. An order unpaid for 30 minutes or more becomes EXPIRED on the next run.
   At 29m59s it is still PENDING.
2. Expiring an order returns its reserved stock in the same transaction.
3. An order paid while the job is running is never expired.
4. Running the job twice in a row changes nothing the second time.
5. Each run logs one line: number expired and duration.

## Constraints
- Expiry rules live in `domain` and never read the system clock. The time comes from an injected `java.time.Clock`, so tests control it.
- Batches of at most 500 orders per transaction.
- No new runtime dependencies.

## Non-goals
- Notifying customers.
- Changing manual cancellation.
- Making the 30 minutes configurable per customer.

## Open questions
- Should GET /orders include EXPIRED orders by default?
