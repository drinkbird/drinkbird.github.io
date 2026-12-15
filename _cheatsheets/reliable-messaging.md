---
title: "Reliable messaging cheat sheet"
sheet_title: "Reliable messaging"
subtitle: "Publish events without losing them, and handle them without doing things twice"
excerpt: "A free two-page cheat sheet for backend engineers: the double write problem, delivery guarantees, the transactional outbox, idempotent consumers and ordering, then retries, dead letters, schema changes, Kafka, RabbitMQ, Service Bus and SQS, sagas, monitoring and tests. Print-ready PDF on A4 or US Letter."
series_order: 9
last_updated: 2026-12-15
pages: 2
image:
  feature: cheatsheet-reliable-messaging-1x.jpg
  alt: "DrinkBird cheat sheet: Reliable messaging, publish events without losing them and handle them without doing things twice"
downloads:
  - edition: "Print-ready PDF"
    files:
      - label: "A4"
        file: drinkbird-reliable-messaging-cheat-sheet-a4.pdf
      - label: "US Letter"
        file: drinkbird-reliable-messaging-cheat-sheet-letter.pdf
previews:
  - file: page-1.jpg
    alt: "Page 1 of the reliable messaging cheat sheet: the double write, delivery guarantees, ways to publish safely, the transactional outbox and its relay, the message envelope, idempotent consumers, acks, ordering and big payloads"
  - file: page-2.jpg
    alt: "Page 2 of the reliable messaging cheat sheet: retries, a retry ladder, poison messages, schema changes, events and commands, Kafka, RabbitMQ, Service Bus and SQS, sagas, monitoring, tracing, scaling consumers and tests"
contents:
  - "**Publishing:** the double write problem, delivery guarantees, and three ways to publish safely: the transactional outbox, log tailing and event sourcing"
  - "**The outbox:** the transaction, the table, the relay with its SQL, and the message envelope"
  - "**Consuming:** idempotent consumers with a processed-messages table, when to ack, ordering by key, and big payloads"
  - "**Failures:** retries with backoff and jitter, a retry ladder, poison messages and dead letters"
  - "**Design:** changing schemas safely, events versus commands, and thin versus fat events"
  - "**Brokers:** ordering, acks, redelivery limits, dead letters and retention on Kafka, RabbitMQ, Azure Service Bus and Amazon SQS"
  - "**Sagas:** steps and compensations, choreography or orchestration, and the rules that keep them safe"
  - "**Running it:** the numbers to watch, tracing a message, scaling consumers, and the unhappy paths to test"
sources:
  - title: "Microservices communications: Publishing messages to a bus in a reliable way"
    url: "/reliable-microservices-messaging/"
  - title: "The Complete Collection of Microservices Books"
    url: "/microservices-books-complete-collection/"
  - title: "Pattern: Transactional outbox (microservices.io)"
    url: "https://microservices.io/patterns/data/transactional-outbox.html"
  - title: "Pattern: Idempotent Consumer (microservices.io)"
    url: "https://microservices.io/patterns/communication-style/idempotent-consumer.html"
  - title: "Pattern: Saga (microservices.io)"
    url: "https://microservices.io/patterns/data/saga.html"
  - title: "CloudEvents specification"
    url: "https://github.com/cloudevents/spec/blob/main/cloudevents/spec.md"
  - title: "Outbox Event Router (Debezium docs)"
    url: "https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html"
  - title: "Timeouts, retries and backoff with jitter (Amazon Builders' Library)"
    url: "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
  - title: "Exponential backoff and jitter (AWS Architecture Blog)"
    url: "https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/"
  - title: "Schema evolution and compatibility (Confluent docs)"
    url: "https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html"
  - title: "KIP-679: Producer will enable the strongest delivery guarantee by default (Apache Kafka)"
    url: "https://cwiki.apache.org/confluence/spaces/KAFKA/pages/165221843/KIP-679+Producer+will+enable+the+strongest+delivery+guarantee+by+default"
  - title: "Quorum queues (RabbitMQ docs)"
    url: "https://www.rabbitmq.com/docs/quorum-queues"
  - title: "Broker semantics (RabbitMQ docs)"
    url: "https://www.rabbitmq.com/docs/semantics"
  - title: "Service Bus dead-letter queues (Microsoft Learn)"
    url: "https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-dead-letter-queues"
  - title: "Duplicate detection in Service Bus (Microsoft Learn)"
    url: "https://learn.microsoft.com/en-us/azure/service-bus-messaging/duplicate-detection"
  - title: "Message sessions in Service Bus (Microsoft Learn)"
    url: "https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-sessions"
  - title: "Service Bus quotas and limits (Microsoft Learn)"
    url: "https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-quotas"
  - title: "Amazon SQS message quotas (AWS docs)"
    url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html"
  - title: "Exactly-once processing in Amazon SQS (AWS docs)"
    url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues-exactly-once-processing.html"
updates: []
---
Messaging sits at the heart of most microservice systems, and it fails in quiet ways: an event that never went out, a payment handled twice, a dead-letter queue nobody reads. This sheet puts the fixes on one double-sided page: publishing and consuming safely on the front, and what to do when things go wrong on the back.

The publishing patterns come from [Microservices communications: Publishing messages to a bus in a reliable way]({{ site.baseurl }}/reliable-microservices-messaging/), and the broker details were checked against each vendor's docs in December 2026. For the full picture, read {% include link.html title="Chris Richardson's Microservices Patterns" tag="microservicespatterns" %} and {% include link.html title="Martin Kleppmann's Designing Data-Intensive Applications" tag="dataintensive" %}, or browse [the complete collection of microservices books]({{ site.baseurl }}/microservices-books-complete-collection/).
