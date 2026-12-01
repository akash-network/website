---
title: "November at Akash: AKT on Solana, and an easier first deploy"
description: "AKT arrived on Solana, Mainnet 20 went live, Greg introduced Akash Compute Forwards, and Console got Sidekick. Here’s November at Akash, with links."
pubDate: "2026-12-01"
draft: false

categories:
  - Updates
tags:
  - Monthly Recap
  - Solana
  - Compute Forwards
  - Akash Console
  - AkashML
contributors:
  - Costa Giannakakis

bannerImage: ./banner.webp
---

November was a big month for Akash.

AKT found a new home on Solana, and our founder Greg Osuri introduced a GPU compute forwards market that's coming. Your first deploy got easier too, with an assistant in Akash Console, the web app where you deploy.

Here's the month day by day, then the details, with links if you want to go deeper.

![Timeline titled “November at Akash, day by day.” Nov 2: Proposal 346 passes to move AKT to Solana. Nov 6: Mainnet 19 goes live. Nov 6: Kimi K3.1 Pro arrives on AkashML. Nov 12: The AKT migration portal goes live. Nov 13: Greg Osuri speaks at the Solana Intelligence Summit. Nov 17: Greg introduces Akash Compute Forwards at Breakpoint. A market that’s coming. Nothing trades yet. Nov 19 to 21: Akash at the University Blockchain Conference in Austin. Nov 25: Spring ’27 Akash Student Ambassador applications open. Nov 27: Akash Console gets an assistant called Sidekick. Nov 30: Mainnet 20 goes live.](./timeline.jpg)

## AKT arrived on Solana

The community passed Proposal 346, which moves AKT to Solana. On November 12, the migration portal went live, so holders can now make the move themselves.

Why move at all?

Akash pays the full cost of running its own chain, but the network doesn't use most of what a chain of its own offers.

On Solana there's no chain to run, because Solana provides the security. For now, only AKT moves.

The marketplace, live leases, staking and governance carry on unchanged on the Akash chain until a later step called the cutover, which needs a separate proposal.

Here are the basics. The move only goes one way, which means AKT on Solana can't be moved back to the Akash chain. It's one AKT for one AKT, so each AKT you move arrives as one AKT on Solana. The name stays AKT. The portal stays open for two years, so nobody has to rush. For now, the smallest transfer to Solana is 1,000 AKT. That's temporary, and a later proposal will lower it again.

If your AKT is staked, there's no rush either. Staking rewards continue on the Akash chain until the cutover, and the cutover doesn't have a date yet.

There's no staking on Solana, which means AKT on Solana doesn't earn staking rewards for now. When you're ready to move, staked AKT has to come out of staking first. That's called unbonding, and it takes 21 days, so it reaches Solana only after those 21 days.

We shared the portal on X the day it opened: [the Solana AKT migration portal is live](https://x.com/akashnet/status/2120926656093426030).

## Two network upgrades

Mainnet 19 went live on November 6 after a quick upgrade, with a billing cleanup for leases that had already ended.

Mainnet 20 followed on November 30. Akash now runs v2.3.0, which adds a new hold module. The module holds the staking payouts of wallets affected by the Web3Auth social-login issue, which means those payouts wait in the module until their owners can claim them. A claim process for owners will be designed shortly and put to a later governance proposal, so if your wallet was affected, follow Akash Network on X ([@akashnet](https://x.com/akashnet)) for updates.

Thanks again to every Akash validator who voted and upgraded.

You can read the upgrade proposal, Proposal 352, on Mintscan, a public explorer for the Akash chain: [mintscan.io/akash/proposals/352](https://www.mintscan.io/akash/proposals/352)

## Akash Compute Forwards

At Breakpoint in London on November 17, Greg [introduced Akash Compute Forwards](/blog/introducing-akash-compute-forwards/).

The problem is simple to say. You can find out what a GPU-hour costs today, but not what it will cost in June. Buyers can't plan a cost, and the people running GPUs can't plan a price.

Forwards is a market that's coming to solve that, and nothing trades yet. When it opens, a business will be able to fix a price today for compute delivered in a later month. The contract will be one GPU node with eight B300 GPUs, in one region, for one calendar month. It will be priced in US dollars per GPU-hour, which means a business can plan that month's cost in dollars before it starts. Every hour will be checked, and a GPU provider that misses an hour won't be paid for it, so a buyer only pays for the hours they actually got.

![The “A node-month” card from the forwards.akash.network site, captured November 30. An isometric grid shows every hour of one calendar month for one GPU node with eight B300 GPUs, with day labels 1, 8, 15, 22 and 29 along one edge and hour labels 00h to 18h along the other. A red line rises to a label that reads “Price fixed today”. The key shows hours delivered and hours still to come, and a counter marked “Example” reads “144 / 744 h delivered”. Below the card: “A market that’s coming. Nothing trades yet.” and forwards.akash.network.](./forwards-card.jpg)

Three things went public that day, so you can explore the market before it opens:

- The site, which explains how the market will work: [forwards.akash.network](https://forwards.akash.network/)
- A simulation of the market that runs in your browser: [fsim.akash.network](https://fsim.akash.network)
- The white paper, version 0.3: [forwards.akash.network/whitepaper](https://forwards.akash.network/whitepaper)

## Greg in London

Before Breakpoint, Greg spoke at the Solana Intelligence Summit on November 13. He also sat down with The Rollup, Crypto Banter and SolanaFloor during the week.

We posted a short clip of his Summit talk on X: [Superintelligence has a liquidity problem](https://x.com/akashnet/status/2127423483835740446).

You can watch both of his London talks and his SolanaFloor interview on our YouTube:

- [His Summit talk, "Superintelligence has a liquidity problem"](https://www.youtube.com/watch?v=6e0ql-0Y6Y0)
- [On the Breakpoint main stage](https://www.youtube.com/watch?v=uQ828F3umWs)
- [With SolanaFloor](https://www.youtube.com/watch?v=mQJ0JtBdmT8)

## GPU prices in one place

In mid-November, we put Signal live. It's a public page that compares GPU prices across cloud providers, so you can see what the same GPU costs in different places: [signal.akash.network](https://signal.akash.network/?utm_source=blog&utm_medium=owned&utm_campaign=2026-12-01-november-recap)

## New on AkashML

Kimi K3.1 Pro went live on AkashML, our API for running AI models, on November 6. It runs behind the same OpenAI-compatible API as every other model on AkashML, so trying it means changing the model name in your request.

We shared it on X when it happened: [Kimi K3.1 Pro is now live on AkashML](https://x.com/akashnet/status/2118732995259777218).

## Students and first deploys

Our student ambassadors kept running build nights. At one at Cornell, six students made their first deploy in a single evening. In Austin, the team spent the University Blockchain Conference at the Akash table and on stage, talking about crypto and AI. On one day alone, they spent seven hours straight talking with students.

If you're a student and want to run nights like these on your campus, applications for the [Spring ’27 Akash Student Ambassador program](https://docs.google.com/forms/d/e/1FAIpQLSd5u5dzFwWewcJ1h7fU206nRVFrO5MnUh4WYBlEdJJgvlj2ow/viewform) are open.

## An easier first deploy in Console

On November 27, Sidekick arrived in Akash Console. It's an assistant you can ask about your deployments in plain words. Tell it you want a GPU, and it finds a template, checks which providers can bid, and hands you a Deploy button. That means a deploy can start with a sentence instead of a settings page.

You can watch the 30-second demo on X: [Sidekick in Akash Console](https://x.com/akashnet/status/2126404726166028533).

If you haven't deployed on Akash yet, you don't need crypto to start.

Sign up with GitHub, Google or an email code, and your account starts with $1 of credit and no card on file, which means you can try a real deploy before you pay anything: [console.akash.network](https://console.akash.network/?utm_source=blog&utm_medium=owned&utm_campaign=2026-12-01-november-recap)

## What's next

In December, Greg will host a live "ask me anything" session, or AMA, to wrap up the year.

You can ask him about AKT's move to Solana, Akash Compute Forwards and what we're focused on.

We'll share the date on X ([@akashnet](https://x.com/akashnet)), along with where to join and where to send your questions ahead of time.

In January, the Spring ’27 Akash Student Ambassador program starts, and applications are still read as they come in.

If your wallet was affected by the Web3Auth social-login issue, the claim process for its held staking payouts will be put to a later governance proposal.

Thank you for building with us in November.
