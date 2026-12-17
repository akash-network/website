---
title: "What Is VRAM? GPU Memory Explained for AI (2027)"
pubDate: 2026-12-16
lastUpdated: 2026-12-16
author: "Sandeep Narahari, Contributor"
description: "What is VRAM? GPU memory explained: VRAM vs RAM, dedicated vs shared GPU memory, HBM vs GDDR, and how much VRAM AI models need at FP16, FP8 and 4-bit."
tags: ["Guides"]
bannerImage: ./banner.webp
draft: false
faqAccordion: true
metaTitle: "What Is VRAM? VRAM vs RAM & GPU Memory for AI (2027)"
metaDescription: "What is VRAM? GPU memory explained: VRAM vs RAM, dedicated vs shared GPU memory, HBM vs GDDR, and how much VRAM AI models need at FP16, FP8 and 4-bit."
ctaReserve: "b300"
---

_By Sandeep Narahari, Contributor. Last updated: December 16, 2026._

VRAM, short for video random-access memory, is the dedicated memory built onto a graphics card that holds whatever the GPU is working on right now: frames and textures in a game, or model weights, KV cache and activations in AI. Its size decides which models a GPU can load, and its speed sets how fast it runs them.

Today the same memory feeds large language models, and it is usually the first limit AI teams hit. Below, we ran the numbers for one mid-size model so you can see how weights and cache add up.

## TL;DR

- VRAM is memory built onto the GPU's card or package. An NVIDIA H100 SXM has 80GB of HBM3 at 3.35 TB/s; a B300 has 288GB of HBM3e at 8 TB/s.
- VRAM vs RAM: VRAM feeds the GPU, RAM feeds the CPU. A GeForce RTX 4090 reads its VRAM at 1,008 GB/s, roughly 10x a dual-channel DDR5-6400 desktop.
- Rule of thumb for model weights: 2 bytes per parameter at FP16, 1 byte at FP8, about 0.5 bytes at 4-bit. A 32.8B-parameter model needs about 65.6GB, 32.8GB or 16.4GB.
- The KV cache comes on top of the weights. For Qwen3-32B it is 262,144 bytes per token in BF16, or about 8.6GB for one full 32,768-token context.
- Windows lets the GPU borrow up to half of system RAM as "shared GPU memory", but that memory is far slower than real VRAM.

## What does VRAM do in a GPU?

VRAM stores the data a GPU needs to read and write over and over, so the chip never waits on the slower path back to the CPU. In a game that means textures, geometry and finished frames. In AI it means the model and everything the model computes along the way.

A GPU has thousands of cores that all want data at once, so VRAM trades capacity and price per gigabyte for very wide connections and very high bandwidth. When a workload fits in VRAM, the GPU runs at full speed. When it doesn't, data has to spill to system RAM or the job fails with an out-of-memory error.

Two numbers describe any GPU's VRAM. Capacity, in gigabytes, decides what fits. Bandwidth, in GB/s or TB/s, decides how fast the GPU can stream it. For LLM inference, bandwidth often sets tokens per second; our guide to [GPU compute vs memory bandwidth](/the-bid/gpu-compute-vs-bandwidth-2026/) shows how to tell which limit you are hitting.

## VRAM vs RAM: what's the difference?

VRAM is fast memory attached to the GPU; RAM is larger, slower memory attached to the CPU. Both are DRAM, but they are tuned for different jobs. System RAM serves a CPU with a handful of cores, so it favors capacity and low cost. VRAM serves thousands of GPU cores, so it favors bandwidth.

|                        | VRAM (GPU memory)                                   | System RAM                                     |
| ---------------------- | --------------------------------------------------- | ---------------------------------------------- |
| Attached to            | The GPU, on the same card or package                | The CPU, through DIMM slots on the motherboard |
| Common types           | GDDR6, GDDR6X, GDDR7, HBM                           | DDR4, DDR5, LPDDR5X                            |
| Example bandwidth      | RTX 4090: 1,008 GB/s (GDDR6X)                       | Dual-channel DDR5-6400: about 102 GB/s         |
| Can you add more?      | No, capacity is fixed by the card                   | Usually, by adding or swapping modules         |
| What happens when full | Spills to shared memory or fails with out-of-memory | Spills to the page file on disk                |

<small>Sources: [NVIDIA Ada GPU architecture whitepaper](https://images.nvidia.com/aem-dam/Solutions/geforce/ada/nvidia-ada-gpu-architecture.pdf) (RTX 4090); [JEDEC JESD79-5A announcement](https://www.jedec.org/news/pressreleases/jedec-publishes-update-ddr5-sdram-standard-used-high-performance-computing) (DDR5 timings to 6,400 MT/s). DDR5 figure is our arithmetic: 6,400 MT/s x 8 bytes per channel x 2 channels.</small>

That gap of roughly 10x is why the difference between RAM and VRAM matters so much for AI. A model that fits in VRAM runs on the GPU at full speed. The same model forced to stream from system RAM runs many times slower, even though the total memory looks the same on paper.

## What is dedicated vs shared GPU memory?

Dedicated GPU memory is the VRAM on your graphics card; shared GPU memory is ordinary system RAM that the GPU is allowed to borrow. [Microsoft defines](https://devblogs.microsoft.com/directx/gpus-in-the-task-manager/) dedicated memory as memory "exclusively reserved for use by the GPU," and shared memory as normal system memory that either the GPU or the CPU can use.

Windows Task Manager shows both numbers on the Performance tab under GPU. Microsoft's policy caps the GPU at half of physical memory at any instant, so a PC with 32GB of RAM can show up to 16GB of shared GPU memory.

Integrated graphics, the GPU built into many laptop and desktop CPUs, often has little or no dedicated memory and runs almost entirely from shared memory. A discrete card uses its own VRAM first and only touches shared memory once VRAM is full.

Shared memory keeps a program from crashing, but every read crosses the PCIe bus to system RAM, so AI workloads that spill over slow down sharply. For AI sizing, count only dedicated VRAM.

## Why does AI need so much GPU memory?

AI models need a lot of GPU memory because three things have to live in VRAM at once: the model weights, the KV cache, and the activations. Weights are usually the biggest piece, but for long conversations the KV cache can approach them.

Model weights are the learned parameters. Every parameter takes a fixed number of bytes depending on precision. [NVIDIA's own example](https://developer.nvidia.com/blog/mastering-llm-techniques-inference-optimization/): a 7-billion-parameter model in 16-bit precision takes roughly 14GB just to hold its weights.

The KV cache stores the attention keys and values for every token the model has already seen, so it doesn't recompute them. It grows with context length and with the number of users served at once. The worked example below shows the arithmetic once; for per-token numbers across several models, see our [H100 vs H200 long-context guide](/the-bid/h100-vs-h200-long-context-llms/).

Activations are the intermediate results inside each layer. During inference they are small and short-lived. During training they are kept for the backward pass, which is one reason training needs far more memory than inference.

Training adds gradients and optimizer state on top. The [ZeRO paper](https://arxiv.org/abs/1910.02054) from Microsoft Research puts mixed-precision training with the Adam optimizer at 16 bytes per parameter before activations: 2 for FP16 weights, 2 for gradients and 12 for optimizer state. Full fine-tuning of an 8B model therefore needs about 128GB before a single activation is stored.

## How much VRAM do I need?

For inference, you need enough VRAM for the weights at your chosen precision, plus the KV cache for your longest context times the number of concurrent users, plus some headroom for the runtime. Multiply parameters by bytes per parameter to get the weights, then add the cache.

| Precision                    | Bytes per parameter | 8B model weights | 32.8B model weights (Qwen3-32B) |
| ---------------------------- | ------------------- | ---------------- | ------------------------------- |
| FP16 / BF16                  | 2                   | 16GB             | 65.6GB                          |
| FP8 / INT8                   | 1                   | 8GB              | 32.8GB                          |
| 4-bit (INT4, NVFP4, GGUF Q4) | about 0.5           | about 4GB        | about 16.4GB                    |

<small>Sources: NVIDIA Technical Blog, [Mastering LLM Techniques: Inference Optimization](https://developer.nvidia.com/blog/mastering-llm-techniques-inference-optimization/) (bytes-per-parameter method); [Qwen3-32B model card](https://huggingface.co/Qwen/Qwen3-32B) on Hugging Face (32.8B parameters). 4-bit formats also store scale factors, so real files run a little larger than 0.5 bytes per parameter.</small>

Here is the full worked example with Qwen3-32B, a dense model with 64 layers and 8 KV heads of dimension 128, per its [Hugging Face config](https://huggingface.co/Qwen/Qwen3-32B/raw/main/config.json). In BF16 the KV cache costs 2 x 64 x (8 x 128) x 2 bytes = 262,144 bytes per token. At the model's native 32,768-token context, that is about 8.6GB for one user.

- At FP16: 65.6GB of weights + 8.6GB of cache = about 74GB. That leaves almost no headroom on an 80GB H100 or A100, and fits comfortably on a 96GB RTX PRO 6000.
- At FP8: 32.8GB + 8.6GB = about 41GB, which leaves room on an 80GB card for several full-length sessions.
- At 4-bit: 16.4GB + 8.6GB = about 25GB. That already overflows a 24GB card at full context, so you would trim the context or quantize the cache.

Every additional user at full context adds another 8.6GB, which is why serving at scale needs far more VRAM than running a model for yourself. Online LLM VRAM calculators do this same arithmetic.

This rule applies to dense models. Mixture-of-experts models still need VRAM for every parameter, including experts that sit idle for a given input; our guide to [total vs active parameters](/the-bid/total-vs-active-parameters-moe-gpu-sizing-2026/) covers that case. For 70B-class serving and how VRAM affects speed, see [what actually determines LLM inference speed](/the-bid/what-actually-determines-llm-inference-speed-2026/).

## What types of GPU VRAM are there?

GPU VRAM comes in two main types, HBM and GDDR. HBM, or high-bandwidth memory, is VRAM built as stacks of DRAM dies placed right beside the GPU on the same package. GDDR is VRAM built as separate chips around the GPU on the circuit board. HBM delivers far more bandwidth per GPU; GDDR costs less and is used on gaming and workstation cards.

| Memory type  | Where it is used                             | Example GPU              | Example VRAM | Example bandwidth |
| ------------ | -------------------------------------------- | ------------------------ | ------------ | ----------------- |
| GDDR6        | Gaming cards and data center inference cards | NVIDIA L40S              | 48GB         | 864 GB/s          |
| GDDR6X       | High-end GeForce RTX 30 and 40 series        | GeForce RTX 4090         | 24GB         | 1,008 GB/s        |
| GDDR7        | GeForce RTX 50 series, RTX PRO Blackwell     | RTX PRO 6000 Workstation | 96GB         | 1,792 GB/s        |
| HBM2 / HBM2e | NVIDIA A100                                  | A100 80GB SXM            | 80GB         | 2,039 GB/s        |
| HBM3         | NVIDIA H100                                  | H100 SXM                 | 80GB         | 3.35 TB/s         |
| HBM3e        | NVIDIA H200, B200, B300                      | B300                     | 288GB        | 8 TB/s            |

<small>Sources: NVIDIA [L40S](https://www.nvidia.com/en-us/data-center/l40s/), [A100](https://www.nvidia.com/en-us/data-center/a100/), [H100](https://www.nvidia.com/en-us/data-center/h100/) and [H200](https://www.nvidia.com/en-us/data-center/h200/) product pages; [NVIDIA Ada GPU architecture whitepaper](https://images.nvidia.com/aem-dam/Solutions/geforce/ada/nvidia-ada-gpu-architecture.pdf); [NVIDIA RTX PRO 6000 product page](https://www.nvidia.com/en-us/products/workstations/professional-desktop-gpus/rtx-pro-6000/); NVIDIA Technical Blog on [Blackwell Ultra](https://developer.nvidia.com/blog/inside-nvidia-blackwell-ultra-the-chip-powering-the-ai-factory-era/).</small>

GDDR gives more capacity per dollar on one card; HBM gives the highest bandwidth, which matters most when serving large models to many users. GDDR7 and HBM3e, the newest of each, trade capacity, bandwidth and cost in different ways.

## Which GPU has the most VRAM?

The most VRAM on a GPU in production today is 288GB, shared by NVIDIA's B300 (HBM3e, 8 TB/s), NVIDIA's [Rubin](/pricing/gpus/vera-rubin/) (HBM4) and AMD's [Instinct MI355X](https://www.amd.com/en/products/accelerators/instinct/mi350/mi355x.html) (HBM3e). AMD [announced](https://newsroom.amd.com/news/amd-advances-the-instinct-mi400-series-for-ai-and-scientific-computing/) an Instinct MI400-series part with 432GB of HBM4 in November 2026 but gave no ship date. Here is how common data center GPUs compare.

| GPU                      | VRAM  | Memory type | Memory bandwidth |
| ------------------------ | ----- | ----------- | ---------------- |
| A100 40GB                | 40GB  | HBM2        | 1,555 GB/s       |
| A100 80GB SXM            | 80GB  | HBM2e       | 2,039 GB/s       |
| H100 SXM                 | 80GB  | HBM3        | 3.35 TB/s        |
| RTX PRO 6000 Workstation | 96GB  | GDDR7 (ECC) | 1,792 GB/s       |
| H200                     | 141GB | HBM3e       | 4.8 TB/s         |
| B200                     | 180GB | HBM3e       | 8 TB/s           |
| B300                     | 288GB | HBM3e       | 8 TB/s           |

<small>Sources: [NVIDIA A100 datasheet](https://www.nvidia.com/content/dam/en-zz/Solutions/Data-Center/a100/pdf/nvidia-a100-datasheet-us-nvidia-1758950-r4-web.pdf), NVIDIA [H100](https://www.nvidia.com/en-us/data-center/h100/) and [H200](https://www.nvidia.com/en-us/data-center/h200/) product pages, [NVIDIA RTX PRO 6000 product page](https://www.nvidia.com/en-us/products/workstations/professional-desktop-gpus/rtx-pro-6000/), [NVIDIA HGX platform page](https://www.nvidia.com/en-us/data-center/hgx/) (B200 system memory), NVIDIA Technical Blog on [Blackwell Ultra](https://developer.nvidia.com/blog/inside-nvidia-blackwell-ultra-the-chip-powering-the-ai-factory-era/) (B300).</small>

Capacity and bandwidth don't always move together. The RTX PRO 6000 holds more than an H100 but streams it at about half the speed, so it suits single-user inference and fine-tuning better than high-concurrency serving. The A100 comes in two memory sizes; our [A100 40GB vs 80GB comparison](/the-bid/a100-40gb-vs-80gb-vram-bandwidth-mig-compared/) covers which one a workload needs. For what 288GB on one GPU makes possible, see our [B300 288GB workload guide](/the-bid/b300-288gb-vram-ai-workloads-2026/).

## Run it on Akash

If your model needs more VRAM than your local card has, you can rent a bigger GPU by the hour instead of buying one. On Akash, you pick a GPU in Akash Console, fill in a short form with a template or Docker image, and pay by card in US dollars; providers from Verified Enterprise data centers with redundant power and networking, or specialized GPU operators, bid, and you accept the offer you want. Check the live [GPU rental](/pricing/gpus/) table for current models and rates, or [rent RTX PRO 6000](/pricing/gpus/rtx-pro-6000-workstation/) for 96GB on one card. When you need 288GB per GPU, [reserve B300](/pricing/gpus/b300/) capacity through the [next-gen GPU page](/next-gen-gpus/).

## FAQ

**How do I check how much VRAM I have?** On Windows, open Task Manager, go to the Performance tab and select your GPU. "Dedicated GPU memory" is your VRAM, and "Shared GPU memory" is system RAM the GPU can borrow. On Linux or any NVIDIA machine, run nvidia-smi in a terminal; its memory usage column shows total and used VRAM for each GPU.

**Can you increase VRAM?** Not on a dedicated graphics card, because its VRAM capacity is fixed by the card. Some integrated GPUs let you change how much system RAM is set aside for graphics, but that memory is no faster. To get more usable VRAM for AI, quantize the model, split it across several GPUs, or rent a GPU with more memory.

**Is 8GB of VRAM enough?** For AI, 8GB is enough to run a 7B or 8B language model at 4-bit, which takes about 4GB for weights, with room left for a modest context. It isn't enough to run that same model at FP16, which needs about 16GB, or to fine-tune it. Larger models need 24GB, 48GB or a data center GPU with 80GB or more.

**Is more VRAM better?** More VRAM is better only when your workload runs short of it. Extra capacity lets you load larger models, use longer context and serve more users at once. If your model and cache already fit, more VRAM adds nothing, and memory bandwidth or compute will decide speed instead. Size for your largest model and context, plus headroom.

**What does "CUDA out of memory" mean?** "CUDA out of memory" means a program asked the GPU for more VRAM than is free. PyTorch raises it as torch.cuda.OutOfMemoryError, an exception raised when the device is out of memory. Common fixes are a smaller batch size, a shorter context, lower precision such as FP8 or 4-bit, or a GPU with more VRAM.

**What is VRAM in a PC?** In a PC, VRAM is the memory on the graphics card, separate from the system RAM that the processor uses. A PC with a discrete GPU lists it as dedicated GPU memory. A PC that relies on integrated graphics usually has little or no VRAM of its own and borrows system RAM instead, which is slower for gaming and AI.
