---
layout: post
title: "Breaking the Curse of Knowledge"
excerpt: "Experts forget what it was like not to know. Why that makes technical communication so hard, and what engineers and teams can do about it."
permalink: /the-curse-of-knowledge/
comments: true
categories: blog
updated: 2026-12-23
tags:
  - leadership
featured: true
image:
  feature: tappers-listeners.png
reads:
  - devops
  - thephoenix
  - pragmaticprogrammer
  - themythicalmanmonth
  - peopleware
  - softskills
  - careerguide
  - cleanarchitecture
  - communicationforengineers
  - madetostick-amazon
  - onwritingwell-amazon
  - radicalcandor
  - thecleancoder
---

Imagine baking a cake without a recipe, in a foreign language, when you're the only one who can taste it. Sounds like a herculean task, right? That's roughly what it feels like to explain a complex technical system. Jargon and detail make it harder, but the main culprit is a cognitive bias called the Curse of Knowledge.

> **Play it:** [The song in your head, a playable essay]({{ site.baseurl }}/play/curse-of-knowledge/){:target="_blank" rel="noopener"}. Tap a song and guess how many people would name it, then find the song hiding in a runbook. Six steps, about five minutes, with sound.

The name sounds like something out of a Hogwarts textbook. It describes what happens when we know something so well that we assume everyone else knows it too: a programmer talking Python to someone who only reads Assembly, or a project manager throwing around "agile", "scrum" and "backlog grooming" to people who have never worked that way.

It causes misunderstandings, and it can seriously dent a team's productivity. In this post I look at what the Curse of Knowledge is, why it hits software teams so hard, and what we can do about it, starting with how it shows up in everyday work.

## Lost in someone else's system

A few years ago I was on a team revamping a large shipping system. This was not everyday e-commerce shipping. For each order, the system found a fulfillment center close to the customer with enough inventory, then picked the cheapest and fastest carrier and shipping method that would get the order there on time and within budget.

The project's team lead, a veteran engineer who knew the system inside out, started walking us through it. He covered the algorithms, the critical dependencies and the layers of the system with impressive command, and you could see how much he loved it. To him it was a finely tuned algorithmic dance.

To the rest of us it was a labyrinth. We were all experienced developers who knew the technology stack, yet his explanation assumed so much context that we struggled to follow it. He wasn't making it dense on purpose. He was under the Curse of Knowledge. It took us several weeks of questions and checked assumptions before we had put the puzzle together and were fully onboarded.

That kind of high-context communication is common in software teams. Discussions assume familiarity with terminology, project history and context that newcomers don't have, so even seasoned developers can feel lost when they join a new project or pick up a new technology.

Misunderstandings delay projects, raise the error rate and sometimes produce the wrong solution altogether. They also wear people down. Capable engineers end up frustrated and feeling incompetent, and team morale suffers.

Internal documentation and wikis suffer from the same curse. Experts write them, and experts tend to assume the reader already has the context. The gaps usually surface at the worst possible moment, when someone else is relying on the page to fix a problem or understand a process.

Getting out of the labyrinth is possible, but it takes conscious effort and a willingness to unlearn and relearn.

![Navigating knowledge labyrinths]({{ site.baseurl }}/images/book-labyrinth.webp)

## The tappers and the listeners

The Curse of Knowledge is a well-documented cognitive bias, and a now-famous experiment at Stanford University shows it clearly.

In 1990, Elizabeth Newton, a PhD student at Stanford, ran a simple game that split the participants into "tappers" and "listeners". Each tapper picked a well-known song and tapped out its rhythm, and the listener had to guess the song from the tapping alone.

The tappers could hear the song playing in their heads (the melody, the lyrics, the beat), so they expected the listeners to guess easily. The listeners identified only about 2.5% of the songs.

The tappers couldn't understand why the listeners found such easy, well-known melodies so hard. Our team lead had the same trouble imagining what it was like not to understand the shipping system.

Once we know something well, it becomes second nature, and we struggle to see it from the point of view of someone who doesn't. When you're deep in a project, it's easy to overestimate how much of the context, the nuance and the unstated assumptions other people can pick up.

## What teams can do

Breaking free of the Curse of Knowledge starts with team and organizational habits that make clear, low-context communication normal.

*1) Make it safe to ask*

Encourage people to ask questions, ask for clarification and admit gaps in their understanding. Make it clear that no question is stupid and that raising an uncertainty is welcome. People learn faster that way, and their questions expose the knowledge gaps that hold the team back, so nobody gets left behind for lack of context.

*2) Use plain language*

It's tempting to flex our technical vocabulary. When the goal is clarity, simple wins. Plain language, meaning clear, concise words and short sentences, makes complex ideas accessible to more people.

*3) Ask for other perspectives*

People understand and interpret information in different ways. Ask team members to share how they understood something and what they assumed. Their answers expose gaps and ambiguities, and help the team agree on what it actually means.

*4) Write documentation for newcomers*

Documentation is the reference people come back to when they need it. Write it in low-context language that works for anyone, whatever their familiarity with the topic. Avoid jargon and acronyms where you can, and explain everything the reader needs. Then test-drive it with a colleague who hasn't worked on your project and see how it reads.

## What you can do yourself

Your own habits matter just as much. These are the ones I rely on.

*1) Mind the gap and check understanding*

Assume there is a knowledge gap between you and the person you're talking to. Once you accept that, you can adjust your language and explanations to their level.

Never assume the listener has understood. Ask for feedback regularly, or ask them to explain the concept back to you, so you can catch misunderstandings early.

*2) Use analogies and metaphors*

Analogies connect the unfamiliar to the familiar. Relating a complex concept to something the listener already knows makes it easier to take in. You might explain a cache, for example, as a secret stash of snacks that's quicker to reach than the kitchen.

*3) Break it down*

Chunking means splitting complex information into smaller parts. Instead of explaining a whole system at once, start with one module. Once that's understood, move to the next and show how the two interact. It reduces cognitive overload and makes the information easier to understand and remember, the same way you'd eat an extra-large pizza one slice at a time. You wouldn't try to swallow it whole, right? Please say no...

On the shipping system, our first step was to learn how carriers work. We clarified terms such as "cutoff time" and the difference between "ground" and "air" shipping, including the restrictions that came with each. Only with that foundation could we start to make sense of our own system: how delivery date estimates appeared on a product's description page, and how they turned into a delivery date promise on the order page, among other things. Taking it one piece at a time let us understand the system methodically and then improve it.

*4) Draw it*

A picture, as they say, is worth a thousand words. Diagrams, charts and illustrations make complex concepts easier to grasp, and they stay useful as a reference for the rest of the project. Whiteboards, digital sketching tools and diagramming software all work.

Whiteboarding is underrated. I've lost count of the circular, verbal discussions about system flows that only got productive once someone sketched the flow. On the shipping system, our real breakthrough came when we started mapping the components and how they interacted. We diagrammed how an order connected to the shipping system, then to carrier selection, then to the addressing system that filled in missing zip codes, and finally to the Zebra labeling service that printed the shipping labels. That diagram was a big step toward understanding the system and improving it.

*5) Repeat, review, recap*

Repetition helps people remember. Restate the critical points, summarize at the end of meetings and discussions, and review important details at different stages of a project, so everyone stays clear on their tasks and on where the project is heading.

The list isn't exhaustive, but it's a good place to start for anyone who wants to limit the Curse of Knowledge in their communication. It takes practice and patience, and it pays off.

![Whiteboarding]({{ site.baseurl }}/images/whiteboarding.jpg)

## A culture that shares knowledge

The Curse of Knowledge affects whole organizations, so individual techniques only go so far. The lasting fix is a culture that encourages people to share what they know. A few things help.

*1) Psychological safety*: People need to feel safe voicing their thoughts, asking questions and admitting mistakes. That openness is what lets a team tackle the Curse of Knowledge together.

*2) Empathy and respect*: When team members respect each other's perspectives and understand each other's struggles, they explain things more clearly and leave fewer people behind.

*3) Growth mindset*: A team that values learning and treats challenges as chances to grow is more willing to step outside its comfort zone, ask for help and share what it knows.

*4) Team learning*: Make learning together a habit, through regular knowledge-sharing sessions, team training or solving problems together.

*5) Recognize clear communicators*: Recognize and reward the people who communicate clearly, collaborate and work in the open, so others follow their lead.

Culture doesn't change overnight. It takes time, consistency and patience, but a team that shares knowledge as a habit can communicate well however complex its work gets.

## Breaking the curse together

The Curse of Knowledge is a team problem, so we beat it as a team, by finding ways to pass on complex insights that others can understand and act on.

Plain language, active listening and clear documentation are a start, and the techniques will keep changing as technology and the way we communicate change. The bigger lever is culture: psychological safety, empathy, a growth mindset, and recognition for the people who share openly and collaborate.

When veterans and newcomers alike can take part in the exchange of ideas, collaboration gets easier and the products get better.

![Breaking the curse of knowledge together]({{ site.baseurl }}/images/sharing-knowledge.webp)

I came back to this topic in 2026 with [Fresh eyes on demand]({{ site.baseurl }}/fresh-eyes-on-demand-ai-sub-agents-and-the-curse-of-knowledge/), on using an AI sub-agent with a fresh context to spot what your docs and reviews leave unexplained.

Do you have other techniques for understanding complex systems? I'm always looking for ways to improve, so let me know on [LinkedIn](https://www.linkedin.com/in/piotopoulos/) or by email.

Take care, Tasos.
