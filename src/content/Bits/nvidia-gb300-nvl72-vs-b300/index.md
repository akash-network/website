---
title: "NVIDIA GB300 Explained: NVL72 Rack Specs and GB300 vs B300 (2027)"
pubDate: 2026-11-04
lastUpdated: 2026-12-15
author: "Sandeep Narahari, Contributor"
description: "NVIDIA GB300 explained: 72 Blackwell Ultra GPUs and 36 Grace CPUs per NVL72 rack, 20TB of HBM3e, GB300 vs B300 and GB200, and how to get GB300 capacity."
tags: ["Comparisons", "Guides"]
bannerImage: ./banner.webp
draft: false
faqAccordion: true
ctaReserve: "b300"
metaTitle: "NVIDIA GB300: NVL72 Specs and GB300 vs B300 (2027)"
metaDescription: "NVIDIA GB300 explained: 72 Blackwell Ultra GPUs and 36 Grace CPUs per NVL72 rack, 20TB of HBM3e, GB300 vs B300 and GB200, and how to get GB300 capacity."
---

_By Sandeep Narahari, Contributor. Last updated: December 15, 2026._

The NVIDIA GB300 is NVIDIA's Grace Blackwell Ultra platform, and its best-known form is the GB300 NVL72: a liquid-cooled rack that links 72 Blackwell Ultra GPUs and 36 Grace CPUs into one system, with 20TB of HBM3e and 130 TB/s of NVLink bandwidth. The [B300](/pricing/gpus/b300/) is the same GPU generation, usually sold in 8-GPU servers.

## TL;DR

- **What it is:** NVIDIA's liquid-cooled, rack-scale Blackwell Ultra system: 72 GPUs and 36 Grace CPUs on one 130 TB/s NVLink domain.
- **Where you'll see it:** in data centers as the GB300 NVL72 rack, and on desks as the DGX Station GB300, a one-GPU desktop with 748 GB of combined memory.
- **GB300 vs B300:** the same GPU generation, with 288GB of HBM3e per GPU. B300 usually means the 8-GPU HGX server, and GB300 NVL72 is the 72-GPU rack. The real difference is NVLink scale: 8 GPUs vs 72.
- **Specs:** 20TB of HBM3e, 17TB of CPU memory and 1,080 PFLOPS of dense FP4 per rack.
- **GB300 vs GB200:** 20TB vs 13.4TB of GPU memory and 1,080 vs 720 PFLOPS of dense FP4, with the same 130 TB/s of NVLink.

## What is the NVIDIA GB300?

The NVIDIA GB300 is the Grace Blackwell Ultra platform: NVIDIA's Blackwell Ultra GPUs paired with Arm-based Grace CPUs. There's no standalone "GB300 GPU". The GPU inside is Blackwell Ultra, the same chip NVIDIA sells in 8-GPU servers as the B300.

The name decodes simply. "G" stands for Grace, "B300" for Blackwell Ultra, and "NVL72", on the rack version, for its 72-GPU NVLink domain. NVIDIA rates Blackwell Ultra at 1.5x the dense FP4 compute of the original Blackwell, and 2x its attention performance. FP4 is the 4-bit number format used for fast AI math.

So when someone searches for the "NVIDIA GB300 GPU", they're really after the Blackwell Ultra chip. Which system they mean, a rack or a desktop, depends on the job.

## Where is GB300 used? NVL72 racks and DGX Station

GB300 shows up in two very different machines: the GB300 NVL72 rack for data centers, and the DGX Station GB300 desktop for a single developer or small team.

The GB300 NVL72 is the rack-scale version, and the rest of this guide covers it. The DGX Station GB300 is a deskside tower built on the GB300 Grace Blackwell Ultra Desktop Superchip. It has one Blackwell Ultra GPU with 252 GB of HBM3e and one 72-core Grace CPU with 496 GB of LPDDR5X, for 748 GB of coherent memory, [according to NVIDIA](https://www.nvidia.com/en-us/products/workstations/dgx-station/). OEM partners build and sell it.

|            | DGX Station GB300                 | GB300 NVL72                                 |
| ---------- | --------------------------------- | ------------------------------------------- |
| Form       | Desktop tower                     | Liquid-cooled rack                          |
| GPUs       | 1 Blackwell Ultra                 | 72 Blackwell Ultra                          |
| Grace CPUs | 1 (72 cores)                      | 36 (2,592 cores)                            |
| GPU memory | 252 GB HBM3e                      | 20 TB HBM3e                                 |
| Built for  | Local development and fine-tuning | Frontier training and large-scale inference |

<small class="text-muted-foreground">Sources: [NVIDIA DGX Station](https://www.nvidia.com/en-us/products/workstations/dgx-station/), [NVIDIA GB300 NVL72](https://www.nvidia.com/en-us/data-center/gb300-nvl72/).</small>

## What's inside an NVIDIA GB300 NVL72 rack?

An NVIDIA GB300 NVL72 rack holds 72 Blackwell Ultra GPUs and 36 Arm-based Grace CPUs, [according to NVIDIA](https://www.nvidia.com/en-us/data-center/gb300-nvl72/). NVLink, NVIDIA's direct GPU-to-GPU link, ties all 72 together so software can treat them as one huge accelerator. Each GPU carries HBM3e, the high-bandwidth memory stacked right beside the chip.

There's one Grace CPU for every two GPUs. The whole rack is liquid-cooled, and NVIDIA lists 800 Gb/s of networking per GPU through ConnectX-8 SuperNICs for linking racks together.

## GB300 vs B300: what's actually different?

Whether you ask GB300 vs B300 or B300 vs GB300, the answer is the same: at the chip level, not much. Both use NVIDIA's Blackwell Ultra GPU with 288GB of HBM3e. The difference is the system around it.

An HGX B300 server puts 8 GPUs on one board. The NVL72 puts 72 in a rack, adds Grace CPUs, and stretches NVLink across all of them. Think H100 vs DGX H100: the part versus the machine.

| Spec (per system)             | HGX B300 (8-GPU server) | GB300 NVL72 (rack) |
| ----------------------------- | ----------------------- | ------------------ |
| GPUs                          | 8 Blackwell Ultra       | 72 Blackwell Ultra |
| Grace CPUs                    | None                    | 36                 |
| Total GPU memory (TB)         | 2.1                     | 20                 |
| NVLink per GPU (TB/s)         | 1.8                     | 1.8                |
| Total NVLink bandwidth (TB/s) | 14.4                    | 130                |
| Dense FP4 (PFLOPS)            | 108                     | 1,080              |
| Dense FP4 per GPU (PFLOPS)    | 13.5                    | 15                 |
| Cooling                       | Depends on server build | Liquid only        |

<small class="text-muted-foreground">Sources: [NVIDIA HGX specs](https://www.nvidia.com/en-us/data-center/hgx/), [NVIDIA GB300 NVL72 specs](https://www.nvidia.com/en-us/data-center/gb300-nvl72/). Per-GPU FP4 is our division of the system figure by GPU count.</small>

The takeaway is the NVLink domain. In B300 servers, GPU 1 reaches GPU 9 over the network. In the rack, all 72 share NVLink. NVIDIA also rates each rack GPU slightly higher (15 vs 13.5 PFLOPS of dense FP4), so they're the same generation, not the identical configuration.

## What are the NVIDIA GB300 specs?

The NVIDIA GB300 NVL72 has 72 GPUs, 36 CPUs, 20TB of HBM3e and 130 TB/s of NVLink per rack, with up to 288GB on each GPU. Here's the full sheet from [NVIDIA's GB300 NVL72 page](https://www.nvidia.com/en-us/data-center/gb300-nvl72/):

| Spec                         | GB300 NVL72                              |
| ---------------------------- | ---------------------------------------- |
| Configuration                | 72 Blackwell Ultra GPUs, 36 Grace CPUs   |
| Memory per GPU               | Up to 288GB HBM3e                        |
| Total GPU memory / bandwidth | 20TB HBM3e / up to 576 TB/s              |
| CPU memory / bandwidth       | 17TB LPDDR5X / 14 TB/s                   |
| Total fast memory            | 37TB                                     |
| NVLink bandwidth             | 130 TB/s (fifth generation)              |
| CPU cores                    | 2,592 Arm Neoverse V2                    |
| FP4 Tensor (PFLOPS)          | 1,440 sparse / 1,080 dense               |
| FP8/FP6 Tensor (PFLOPS)      | 720 (sparse)                             |
| Networking                   | 800 Gb/s per GPU via ConnectX-8 SuperNIC |
| Cooling                      | Fully liquid-cooled                      |

<small class="text-muted-foreground">Source: [NVIDIA GB300 NVL72](https://www.nvidia.com/en-us/data-center/gb300-nvl72/).</small>

One note on rack memory: 72 x 288GB is about 20.7TB, but NVIDIA lists the rack at 20TB, so that's the official number. The 37TB "fast memory" figure adds the 17TB of Grace CPU memory.

## How does the GB300 NVL72 compare to the GB200 NVL72?

The GB300 NVL72 keeps the GB200's layout and NVLink fabric but swaps in Blackwell Ultra GPUs. That adds roughly 50% more GPU memory and dense FP4 compute per rack.

| Spec (per rack)         | GB200 NVL72 | GB300 NVL72     |
| ----------------------- | ----------- | --------------- |
| GPU architecture        | Blackwell   | Blackwell Ultra |
| GPUs / Grace CPUs       | 72 / 36     | 72 / 36         |
| GPU memory (TB HBM3e)   | 13.4        | 20              |
| Memory bandwidth (TB/s) | 576         | Up to 576       |
| Dense FP4 (PFLOPS)      | 720         | 1,080           |
| NVLink bandwidth (TB/s) | 130         | 130             |
| CPU memory (TB LPDDR5X) | 17          | 17              |

<small class="text-muted-foreground">Sources: [NVIDIA GB200 NVL72 specs](https://www.nvidia.com/en-us/data-center/gb200-nvl72/), [NVIDIA GB300 NVL72 specs](https://www.nvidia.com/en-us/data-center/gb300-nvl72/).</small>

The upgrade is capacity, not interconnect. Memory bandwidth and NVLink stay flat, so the gains show up where models or their KV caches ran out of room. The KV cache is the memory that holds a conversation's context. That makes the GB300 rack's gains biggest in long-context reasoning and large mixture-of-experts (MoE) serving.

## When do you need a GB300 rack instead of B300 servers?

You need a GB300 NVL72 when your workload sends constant all-to-all traffic across dozens of GPUs, as in frontier-scale pretraining or very wide expert-parallel MoE serving. For most other work, 8-GPU B300 nodes do the job.

The deciding number is bandwidth between GPUs. Inside the rack, every GPU reaches the other 71 at 1.8 TB/s over NVLink. Between B300 servers, traffic runs over the network at up to 800 Gb/s per GPU, about 100 GB/s, which is far slower than NVLink.

An 8x B300 node still holds about 2.1TB of GPU memory. At 4-bit precision a trillion-parameter model's weights take roughly 500 GB, which is our arithmetic (0.5 bytes per parameter) and leaves room for the KV cache. Our [B300 288GB workload guide](/the-bid/b300-288gb-vram-ai-workloads-2026/) covers which models fit, and our [B300 vs B200 vs H200 comparison](/the-bid/nvidia-b300-vs-b200-vs-h200-best-gpu-for-self-hosting-ai/) shows how the B300 stacks up against older GPUs.

## How do you rent GB300 NVL72 capacity?

GB300 NVL72 is rented as a rack-scale system, not as a single GPU. NVIDIA builds it as one 72-GPU NVLink domain with 36 Grace CPUs, so capacity is usually reserved as a full rack or a multi-GPU slice of one. It isn't started on demand like a single cloud GPU.

There are two ways to get it:

- **A full rack** gives you all 72 GPUs in one NVLink domain. It suits the largest training runs, and models that need every GPU in that domain.
- **A slice of a rack** gives you a few GPUs from a shared rack, as a VM or a bare-metal machine. It's a smaller commitment, but your job no longer spans the whole 72-GPU domain.

If your model fits on one 8-GPU server, an HGX B300 node is the simpler unit to get; see [B300 on Akash](/pricing/gpus/b300/). On Akash, GB300 NVL72 is offered as reserved clusters, and HGX B300 is available by request. Both start from the form on the [next-gen GPU page](/next-gen-gpus/). For what a reserved cluster with SLA terms includes, see [Akash Enterprise](/use-cases/enterprise/).

## FAQ

**Is the GB300 the same GPU as the B300?** Mostly, yes. Both use NVIDIA's Blackwell Ultra GPU with 288GB of HBM3e. "B300" usually means the 8-GPU HGX or DGX server, while GB300 NVL72 is the 72-GPU rack with Grace CPUs, and NVIDIA rates the rack's GPUs slightly higher on dense FP4.

**How much memory do I actually get in a GB300 NVL72?** 20TB of HBM3e across the 72 GPUs, up to 288GB per GPU, with up to 576 TB/s of total bandwidth. Add the 17TB of LPDDR5X on the Grace CPUs and NVIDIA counts 37TB of fast memory per rack.

**Is it worth moving from GB200 to GB300?** If you're running out of GPU memory, usually yes: the GB300 NVL72 raises rack GPU memory from 13.4TB to 20TB and dense FP4 compute from 720 to 1,080 PFLOPS. If your bottleneck is NVLink or memory bandwidth, expect less, because both stay the same between the two racks.

**How many GPUs are in a GB300 NVL72?** 72 NVIDIA Blackwell Ultra GPUs plus 36 Grace CPUs, all in one liquid-cooled rack and one NVLink domain. An HGX B300 server, by comparison, holds 8 GPUs of the same generation.

**Can I put a GB300 NVL72 in an air-cooled data center?** No. NVIDIA describes the GB300 NVL72 as a fully liquid-cooled, rack-scale design, so the site needs liquid cooling infrastructure. 8-GPU B300 servers are the option if your facility is air-cooled, because their cooling depends on the server build.

**Is GB300 NVL72 only sold as a full rack?** No. GB300 NVL72 is designed as one 72-GPU rack, but capacity is offered either as the full rack or as a multi-GPU slice of one, and single GPUs aren't the usual unit. On Akash, GB300 NVL72 is available as reserved clusters through the [next-gen GPU page](/next-gen-gpus/).

**What's the difference between the GB300 NVL72 and the DGX Station GB300?** The NVL72 is a 72-GPU liquid-cooled rack for data centers, while the DGX Station GB300 is a desktop with one Blackwell Ultra GPU and one Grace CPU. NVIDIA lists the Station at 252 GB of HBM3e plus 496 GB of CPU memory, against 20TB of HBM3e in the rack.
