---
title: "Why Small Teams Like revise2 Choose Akash"
description: "revise2 trains its own AI models for exam practice and runs them on Akash Network. This case study compares H100 prices with a big cloud's and lists the work a small team does itself."
pubDate: "2026-12-30"
draft: false

categories:
  - Case Studies

tags:
  - Case Studies
  - revise2
  - education
  - LoRA
  - fine-tuning
  - inference
  - NVIDIA H100
  - A100
  - GPU rental
  - cloud cost
  - Docker

contributors:
  - Costa Giannakakis

bannerImage: ./revise2-akash-banner.jpg
faqAccordion: true
---

> **TL;DR:** revise2 is an exam prep site with free practice questions, built by a small team that trains its own AI models. It runs on Akash Network, an open marketplace for cloud computing, and by its own count had done so for 15 months as of December 2026. On December 29, 2026, renting a machine with one NVIDIA H100, a GPU used for AI, cost an estimated 46% less on Akash than one large cloud's list price for a matching machine.

<iframe width="100%" height="315" src="https://www.youtube.com/embed/TSQ91vM98hA" title="How an exam site keeps its practice questions free" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

Practice questions on [revise2](https://revise2.com) are free, and its founder credits Akash: "The reason why revise2 is free now ... is because of Akash. Like, there's no refuting that."

Disclosure: revise2 is a partner of Akash.

## Key takeaways

- revise2 runs its website and its AI models on Akash, and trains a small add-on model for each exam board
- It uses H100 and A100 GPUs, and changes how much it rents as traffic rises in exam season and slows in the summer
- The founder estimates that the website's server would cost two or three times as much with another hosting company
- A team whose app already runs in a Docker container can set it up from a browser and pay by card
- Backups, choosing a provider and planning for downtime stay with the team

## What does revise2 do?

revise2 helps students prepare for GCSEs and A-Levels, the main UK school exams, and for the IB, an international diploma. A student picks a subject and an exam board, which is the organization that writes and marks the exam. The site writes practice questions, marks the answers, and makes lessons, flashcards and notes. The free plan covers unlimited practice questions and written feedback on 10 marked answers a day. A paid plan offers more.

It was built to fix one problem: students write practice essays and have no good way to get them marked. The founder had a background in machine learning and decided to train a model for the job.

## Why does revise2 run its own AI models?

Each exam board has its own way of asking questions and giving marks. revise2 starts from a general AI model and trains a small add-on for each board, called a LoRA adapter. The general model brings the broad knowledge, and the add-ons are trained on exam content. Training an add-on takes less GPU memory than retraining the whole model, so it needs less hardware.

Running its own models also means the team can correct them. An early version marked too generously, so the team changed its training to make it stricter.

revise2 released new generations of its models in February, April, September and December 2026. Each one takes training, and training runs on GPUs, so the price of a GPU hour decides how often a small team can afford to do it.

The founder's advice to anyone training a first LoRA: "Start off local and start off small and then scale up." Local means on your own computer.

## What does a GPU cost on Akash and on a big cloud?

On a big, centralized cloud, one company owns the servers and sets the price. The three largest clouds charge less when a customer commits for one or three years. A new team often doesn't know how many users it will have next month, so it can end up paying the list price once any startup credits run out.

Akash is an open marketplace. A team posts what a job needs, and independent providers, which run their own servers, compete for it by bidding a price. The team picks a bid and pays for the time the job runs, with no minimum term.

revise2 uses H100 and A100 GPUs, and has also used RTX 3090s to cut costs. The founder estimates that the server behind the website would cost two or three times as much with another hosting company.

These are public prices from December 29, 2026, for one machine with an H100, 16 virtual CPUs, 256 GB of memory and a 3.8 TB disk. They are not revise2's own bill. The big cloud is one of the three largest, priced in US East, and its one-year price has nothing paid up front. Akash needs no commitment. Monthly figures are rounded, for a machine that runs all month.

| One H100 machine | Per hour | Per month |
| --- | --- | --- |
| Big cloud, list price | \$6.88 | \$5,020 |
| Big cloud, 1-year term | \$4.33 | \$3,160 |
| Akash, estimate | \$3.72 | \$2,720 |

The Akash estimate is the average H100 price, \$2.73 an hour, plus \$0.99 an hour for the CPU, memory and disk, from Akash's public calculator. The bid a team accepts sets the real price. Providers priced the H100 from \$2.56 to \$3.16 an hour that day, so the saving against the list price ranges from about 40% to 48%.

A big cloud can cost less than Akash in two cases. For the machine in the table, a three-year commitment brings the price to about \$2.97 an hour with nothing paid up front. Another of the three largest clouds sells spare H100 machines for less than the Akash estimate, but it can take those back at short notice.

Older GPUs cost less. The average on Akash that day was \$1.67 an hour for an A100 with 80 GB of memory and \$0.17 for an RTX 3090, before CPU, memory and disk.

## How easy is Akash to use?

If an app is packaged in a Docker container, which holds a program and all it needs to run, Akash can most likely run it. A team that already works this way can move its app without rewriting it.

Setup happens in Akash Console, a website where a team starts and manages its apps. A team picks a template, which is a ready-made setup, or adds its own container, then chooses a GPU and accepts one of the bids. Most bids arrive within 30 to 120 seconds, according to Akash's docs. If no provider has that GPU free, no bid comes, and the team can pick another GPU. The provider runs the container, so there is no server to set up.

revise2 moved over in steps. At first everything happened on the founder's own computer. The website went on Akash first, with no AI model behind it, as a test. Then the model joined it. The founder doesn't remember the exact cost, only that it was low: "It was cheap enough for me to be like, okay, this is insane." Asked if Akash was hard to set up, the founder said: "No. Not at all."

Traffic rises in exam season and slows in the summer. Akash has no minimum term, so the team can rent more compute when the site is busy and less when it isn't.

> If you want to set up a Minecraft server or if you want to train an LLM, it can all happen on the same place. It's like an extension to your computer and so much more.
>
> — Founder, revise2

## What does a small team have to do itself?

A big cloud sells many extra services around its servers, such as managed databases. On Akash, a team chooses its own provider and looks after more of this itself. Asked what a big cloud still does better, the founder said it may be easier, because more people use it.

Backups are the first job. The standard disk is wiped when an app restarts or updates. A second kind, called persistent storage, keeps its data through restarts and updates. That data is still lost when the team closes the app or moves it to another provider, and it can be lost if the provider's storage fails. revise2 keeps its database on a separate hosted service.

If a provider goes offline, the app is down until the provider returns or the team deploys it somewhere else. A provider can also end a job, which Akash's docs call rare, and then the team has to deploy it again. For apps that must stay up, the docs recommend using more than one provider.

## Which other teams run work on Akash?

**Astria** makes AI photos for fashion brands. It trains and runs its image models on Akash, and says the pricing helped it keep large customers who ask for volume discounts. At an earlier provider, its containers took 40 to 60 minutes to load. On Akash they start in seconds, because a copy is often already saved on the provider's machines. [Read the case study](/case-studies/why-astria-moved-its-ai-image-workloads-to-akash-network/).

**Passage** streams virtual events from GPUs to a web browser. In 2024 it reported GPU costs 50% lower on average, and up to 70% lower, than with traditional providers. Disclosure: Akash Network led a funding round for Passage in 2023. [Read the case study](/case-studies/passage-reduces-cloud-spend-by-50-with-akash/).

## How can another small team try it?

1. Find the hourly price of one server on the current bill, with or without a GPU.
2. If it has a GPU, look up the same one on [Akash's price page](https://akash.network/pricing/gpus/). Then add the CPU, memory and disk with the [usage calculator](https://akash.network/pricing/usage-calculator/).
3. If Akash costs less, move one small job first. GPU jobs need money in the account before they start, which can be added by card. The quickest start is a template.
4. Run it for a day. Closing it deletes its storage, so copy out any data worth keeping first. Then compare the cost with one day on the current bill.

**[Pick a template on Akash Console](https://console.akash.network/templates?utm_source=akash-blog&utm_medium=case-study&utm_campaign=revise2-case-study)**

## FAQ

**Why does revise2 run on Akash Network?** Mostly for cost. Its founder credits Akash for keeping practice questions free, and estimates that the website's server would cost two or three times as much with another hosting company.

**Which GPUs does revise2 use?** H100s and A100s for its AI models. It has also used RTX 3090s to cut costs.

**Is Akash always cheaper than a big cloud?** No. A three-year commitment, or spare machines that the cloud can take back, can cost less than the Akash estimate for the same GPU. Akash compares best with list prices and with one-year commitments.

**Do you need crypto to use Akash?** No. A team can sign up in Akash Console and pay by card.

**What does a small team have to manage itself on Akash?** Backups, the choice of provider, and a plan for when a provider goes offline. For apps that must stay up, Akash's docs recommend using more than one provider.
