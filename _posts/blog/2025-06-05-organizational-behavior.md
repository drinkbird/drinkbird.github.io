---
layout: post
title: "The $2M bug that wasn't in the code"
excerpt: "A $2M failure no code review would catch. Organizational Behavior is the science of why so many projects fail in the human system before the technical one."
permalink: /organizational-behavior/
comments: true
categories: blog
updated: 2026-12-23
tags:
  - leadership
featured: true
mermaid: true
image:
  feature: ob.jpg
reads:
  - accelerate
  - peopleware
  - communicationforengineers
  - habit
  - softskills
  - remote
  - thecleancoder
  - codecomplete
  - pragmaticprogrammer
  - agiledev
---

Some years ago, I watched a company invest three years of collective ambition in breaking a monolith into microservices. The vision was bold: give teams more autonomy and let them move faster. Everyone wanted to be part of something transformative, and no one wanted to be the one who played it safe.

Somewhere between the whiteboard dreams and the daily grind, we underestimated the gaps forming beneath us. The initiative drifted from finding the best way forward to proving that we could build every part ourselves. We held buy-versus-build debates, but always with a bias toward building. After all, what's more satisfying for an ambitious engineer than [leaving your own architectural fingerprint on the company]({{ site.baseurl }}/not-invented-here)? And while we were at it, why not overengineer a few components in the hope of turning them into patents or conference talks?

As the months dragged on, the sunk cost fallacy took hold. We had already invested so much time, energy and even reputation that pulling back felt unthinkable. Every new challenge was met with *We've come this far, we can't turn back now.* The original goals, team autonomy and velocity, got lost in integration headaches, duplicated effort and communication breakdowns. Along with the technical debt, we piled up organizational debt. The project wasted $2M of effort, and the system ended up with many of the tradeoffs that microservices bring and none of the intended benefits. The costliest bugs were in our decision-making, our unchecked ambition and our inability to challenge our own narrative.

![pivot or crash]({{ site.baseurl }}/images/paperplanes.jpg)

In software we obsess over technical flaws, yet it's breakdowns in communication, motivation and team dynamics that sink the most projects.

The Standish Group's [CHAOS 2020 data](https://www.rocketsoftware.com/sites/default/files/resource_files/endless-modernization-how-infinite-flow-keeps-software-fresh-report.pdf), drawn from 50,000 projects, found that only 26% of software projects built from scratch fully succeeded. Another 54% were challenged, meaning late, over budget or short on features, and 20% failed outright. The causes usually cited, such as poor requirements, planning and communication, are rooted in *people and process* as much as in technology.

[Google's Project Aristotle](https://rework.withgoogle.com/intl/en/guides/understand-team-effectiveness) studied 180 teams and found that how a team worked together mattered more than who was on it, and that psychological safety mattered most of all.

What does this look like in practice?
* A brilliant design gets rejected because stakeholders weren't consulted, maybe because product and engineering never synced on priorities.
* A critical fix is delayed by unresolved team conflict.
* A top-performing engineer quits after months of unrecognized contributions.

If you've ever wondered why some environments thrive while others stall, despite similar talent, resources and even the same tech stack, you're not alone. Anyone who has spent time in tech has seen projects fail for reasons that have little to do with the technology. I used to put these differences down to luck, personalities or *just the way things are.* It turns out there's a science behind them.

## That is where Organizational Behavior (OB) comes in

I first came across OB during my MBA studies, and what started as a single module quickly became a fascination. It showed me how much of what we call *instinct* or *gut feeling* in management is flying blind, especially in tech, where so many leaders rely on intuition over evidence.

OB is a behavioral science that studies how people actually behave in organizations, as opposed to how we wish they would or how the org chart says they should. It draws on psychology, social psychology, sociology and even anthropology to explain why teams succeed or struggle, why change efforts fizzle, and why even the best code can't save a project when the human system is out of sync.

Put simply, OB gives you an analytical toolkit for these questions. Instead of being bewildered by workplace dynamics or relying on gut instinct, you can draw on decades of research to understand what's happening beneath the surface.

The diagram below shows how the contributing fields feed into OB, and how their insights connect across individuals, groups and organizations.

<div class="mermaid">
flowchart LR;
    subgraph S1 [Behavioral Science]
      A1[Psychology]
      A2[Social Psychology]
      A3[Sociology]
      A4[Anthropology]
    end
    subgraph S2 [Contributions]
      B1["
          Learning
          Motivation
          Personality
          Emotions
          Perception
          Leadership effectiveness
          Job satisfaction
          Individual decision making
          Performance appraisal
          Attitude measurement
          Employee selection
          Work design
          Work stress
      "]      
      B2["
          Behavioral change
          Attitude change
          Communication
          Group processes
          Group decision making
      "]
      B3["
          Communication
          Power
          Conflict
          Intergroup behavior
      "]
      B4["
          Formal organization theory
          Organizational technology
          Organizational change
          Organizational culture
      "]
      B5["
          Comparative values
          Comparative attitudes
          Cross-cultural analysis
      "]
      B6["
          Organizational culture
          Organizational environment
          Power
      "]
    end
    subgraph S3 [Unit of Analysis]
      C1(Individual)
      C2(Group)
      C3(Organization system)
    end
    A1 --> B1;
    A2 --> B2;
    A3 --> B3;
    A3 --> B4;
    A4 --> B5;
    A4 --> B6;
    B1 --> C1;
    B2 --> C2;
    B3 --> C2;
    B5 --> C2;
    B4 --> C3;
    B6 --> C3;
</div>

*Adapted from Stephen Robbins and Timothy Judge, [Essentials of Organizational Behavior](https://oreilly.com/library/view/essentials-of-organizational/9780134523859/longalt/la_5238501001.xhtml).*

## From intuition to insight

In tech, we pride ourselves on making data-driven decisions. Yet when it comes to people and teams, most of us still default to intuition or "what's always worked." OB challenges that habit and replaces simple answers with careful analysis. It asks us to approach human systems with the same rigor we bring to debugging code or designing architecture: gather evidence, analyze the context and test interventions.

Want to improve team collaboration? Vague advice like *communicate more* won't get you far. OB has you examine both individual motivations and group norms. Why does one engineer always go quiet in meetings? Is it a lack of psychological safety, or are the expectations for participation simply unclear?

Struggling with resistance to a new initiative? Instead of assuming people *just don't like change,* look at the measurable factors OB research points to, such as psychological safety, clear communication and whether people feel their input actually matters. These are levers you can observe, influence and improve.

OB's multilevel lens is especially useful in engineering, where complexity is the norm.

At the individual level, you might wonder why one engineer seems disengaged. Is it misaligned incentives, a lack of autonomy, or something else entirely? OB helps you get past labels and diagnose the root cause.

At the group level, you might wonder why your code review process sparks defensiveness or silence. Are your team's norms around feedback and learning really as healthy as you think? OB gives you frameworks to identify and shift group dynamics.

At the organizational level, you might ask why some technical initiatives gain traction while others stall. Is it culture, structure or leadership buy-in? OB shows you how the wider system shapes each project's fate.

OB turns the *people part* of engineering from a black box into something you can analyze, understand and improve. You keep your intuition, and you back it with solid research, tested evidence and frameworks that have stood the test of time.

## Why this matters for your career

You might think this is just a matter of *soft skills.* Mastering OB is a career multiplier for engineers and technical leaders. The higher you go, the less your impact is measured by the code you write and the more by the teams you build, the decisions you influence and the change you drive. Promotions, trust and opportunities go to the people who can handle complexity in people as well as in systems.

Engineers who understand OB get their ideas adopted. They build teams that collaborate well and stay together, influence technical direction without formal authority, and become the go-to problem solvers when projects stall or friction builds. In a fast-changing industry, the ability to work with, lead and inspire people is what lets some engineers get ahead while others merely keep up. OB is the toolkit for engineers who want to move from individual contributor to technical leader.

![Leading]({{ site.baseurl }}/images/chess.jpg)

## A continuous learning mindset

Understanding behavior isn't a one-off task. The world of work keeps changing, with remote teams, cross-cultural collaboration and new leadership models. OB encourages continuous learning: staying curious, reading new research and treating team dynamics as a system you can observe and improve.

For an engineer or technical leader, that means taking a data-driven approach to people as well as to code. Read the latest research, look for patterns in your own organization, and be willing to experiment with new ways of working.

## Applying OB: Your next step

Given how central behavior is to team effectiveness, what's one puzzling challenge in your workplace that you could re-examine through OB? Maybe it's a recurring conflict in your standups, a stalled project, or a teammate who's suddenly disengaged. Break it down using OB's three levels of analysis, individual, group and organization, and see what new insights emerge.

OB is a habit of careful observation and evidence-based action more than a set of theories to memorize. It's essential knowledge for anyone who works for, with or leads other people today. It doesn't promise easy answers, but it gives you a framework for asking better questions, which is often where real progress begins.

I've written about several OB topics on this blog: [why Conway's Law means your org chart might be your biggest architectural constraint]({{ site.baseurl }}/conways-law/), [how fear wears down a team's engineering judgment and what psychological safety does about it]({{ site.baseurl }}/psychological-safety/), [what really fuels (or kills) engineering motivation]({{ site.baseurl }}/motivation/), and why OB matters more than ever in the [age of AI]({{ site.baseurl }}/ai-bottleneck/). Writing them is part of my own ongoing effort to debug my leadership and level up, and I hope you'll learn alongside me.

So, which OB challenge do you want to tackle first in your environment?

*Correction, December 2026: An earlier version of this post linked Project Aristotle to a 2011 article about a different Google study, and described its finding as an effect on code quality. It now links Google's own write-up and states what the research found. The CHAOS 2020 figures now come from a Standish Group report, replacing a page that is no longer online.*

Take care, Tasos.
