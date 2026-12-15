---
title: "Incidents and postmortems cheat sheet"
sheet_title: "Incidents and postmortems"
subtitle: "Run the response calmly, and learn from it without blame"
excerpt: "A free two-page cheat sheet for on-call engineers and leads: when to declare, severity levels, roles, the first 15 minutes, status updates, blameless postmortems and action items that get done. Print-ready PDF on A4 or US Letter."
series_order: 7
last_updated: 2026-12-15
pages: 2
companions: [engineering-metrics]
image:
  feature: cheatsheet-incidents-1x.jpg
  alt: "DrinkBird cheat sheet: Incidents and postmortems, run the response calmly and learn from it without blame"
downloads:
  - edition: "Print-ready PDF"
    files:
      - label: "A4"
        file: drinkbird-incidents-cheat-sheet-a4.pdf
      - label: "US Letter"
        file: drinkbird-incidents-cheat-sheet-letter.pdf
previews:
  - file: page-1.jpg
    alt: "Page 1 of the incidents cheat sheet: when to declare, severity levels, roles, the first 15 minutes, mitigations, status updates and on-call"
  - file: page-2.jpg
    alt: "Page 2 of the incidents cheat sheet: when to write a postmortem, what blameless means, an outline, review questions, action items and what to measure"
contents:
  - "**Declaring:** Google SRE's three questions, pages worth waking for, and four severity levels with the response each one gets"
  - "**Roles:** incident commander, ops lead, comms lead, scribe and experts"
  - "**The response:** the first 15 minutes, mitigations to reach for first, the incident doc and running the call"
  - "**Communication:** a status update to copy, and how to hand off and close"
  - "**On-call and security:** what a sustainable rotation looks like, and what changes in a security incident"
  - "**Blameless postmortems:** when to write one, what blameless means, the second story, words that blame, and AI-written changes"
  - "**The write-up and review:** an outline, questions that open things up, where to look, traps to avoid, and the review meeting"
  - "**After the review:** action items that get done, sharing what you learn, near misses, and what to measure instead of MTTR"
sources:
  - title: "Managing incidents (Google SRE book)"
    url: "https://sre.google/sre-book/managing-incidents/"
  - title: "Incident response (Google SRE workbook)"
    url: "https://sre.google/workbook/incident-response/"
  - title: "Postmortem culture: learning from failure (Google SRE book)"
    url: "https://sre.google/sre-book/postmortem-culture/"
  - title: "Example postmortem (Google SRE book)"
    url: "https://sre.google/sre-book/example-postmortem/"
  - title: "Being on-call (Google SRE book)"
    url: "https://sre.google/sre-book/being-on-call/"
  - title: "Monitoring distributed systems (Google SRE book)"
    url: "https://sre.google/sre-book/monitoring-distributed-systems/"
  - title: "Severity levels (PagerDuty incident response guide)"
    url: "https://docs.pagerduty.com/ops-guides/incident-response-guide/severity-levels"
  - title: "Blameless postmortems and a just culture (John Allspaw, Etsy)"
    url: "https://www.etsy.com/codeascraft/blameless-postmortems"
  - title: "Moving past simple incident metrics: Courtney Nash on the VOID (InfoQ)"
    url: "https://www.infoq.com/articles/incident-metrics-void/"
  - title: "General Data Protection Regulation, Article 33 (EUR-Lex)"
    url: "https://eur-lex.europa.eu/eli/reg/2016/679/oj"
  - title: "You can't threaten your way to effective engineering"
    url: "/psychological-safety/"
  - title: "Why AI speed won't save your system"
    url: "/ai-speed/"
  - title: "The $2M bug that wasn't in the code"
    url: "/organizational-behavior/"
updates: []
---
Incidents test a team twice: once while the system is down, and again when it's time to learn from what happened. This sheet covers both on one double-sided page: running the response on the front, and blameless postmortems on the back.

The habits come from Google's SRE books, PagerDuty's incident guide and John Allspaw's work at Etsy. Why blame makes incidents repeat is in [You can't threaten your way to effective engineering]({{ site.baseurl }}/psychological-safety/), and why AI-written changes belong in the review is in [Why AI speed won't save your system]({{ site.baseurl }}/ai-speed/).
