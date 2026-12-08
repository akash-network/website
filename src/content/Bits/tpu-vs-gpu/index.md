---
title: "GPU vs TPU: Which AI Chip Should You Use in 2027?"
pubDate: 2026-12-08
lastUpdated: 2026-12-08
author: "Sandeep Narahari, Contributor"
description: "TPU vs GPU in 2027: how Google TPUs and NVIDIA GPUs differ in architecture, training and inference speed, cost, lock-in and software, and which to choose."
tags: ["Comparisons", "Guides"]
bannerImage: ./banner.webp
draft: false
faqAccordion: true
metaTitle: "TPU vs GPU: Differences, Speed & Cost for AI (2027)"
metaDescription: "TPU vs GPU in 2027: how Google TPUs and NVIDIA GPUs differ in architecture, training and inference speed, cost, lock-in and software, and which to choose."
ctaReserve: "b300"
---

_By Sandeep Narahari, Contributor. Last updated: December 8, 2026._

The TPU vs GPU difference comes down to specialization: a Google TPU is a custom chip built around large matrix-multiply units for neural networks and is rented mainly through Google Cloud, while an NVIDIA GPU is a general-purpose parallel processor that runs almost any AI framework on almost any cloud. Per chip, the newest of each are close; the real gaps are scale, software and access.

## TL;DR

- **What a TPU is:** Google's application-specific chip for machine learning, built around a systolic array. Each matrix-multiply unit on TPU v6e and Ironwood (TPU7x) is a grid of 256 x 256 multiply-accumulate cells.
- **Per chip, the flagships are close:** one Ironwood chip has 4,614 TFLOPS of FP8 compute (Google lists it as peak, with no dense or sparse label) and 192 GiB of HBM. One NVIDIA B300 GPU has 4,500 TFLOPS of dense FP8 compute (9,000 sparse) and 288GB of HBM3e.
- **TPUs lead on scale-up:** one Ironwood pod links up to 9,216 chips over Google's inter-chip interconnect, and one TPU 8t superpod, announced in April 2026, links up to 9,600. NVIDIA's largest NVLink domain, the GB300 NVL72 rack, links 72 GPUs.
- **GPUs lead on access:** TPUs are rented mostly through Google Cloud, while NVIDIA GPUs run on every major cloud and on marketplaces such as Akash.
- **The software gap is narrowing:** since October 2026, the open-source TorchTPU backend runs PyTorch natively on TPUs.

## What is a Google TPU?

A Google TPU (Tensor Processing Unit) is an application-specific integrated circuit that Google designs to speed up machine learning. Google uses TPUs for its own models and rents them to customers through Google Cloud.

Each chip has TensorCores that pair matrix-multiply units (MXUs) with vector and scalar units. The MXU does the heavy lifting. On TPU v6e (Trillium) and TPU7x (Ironwood), each MXU is a 256 x 256 array of multiply-accumulators; on generations before v6e, it is 128 x 128.

The current lineup starts with Ironwood: on November 7, 2025, Google said it would be generally available "in the coming weeks." The eighth generation split into two chips in April 2026: TPU 8t for training and TPU 8i for inference. Google said in April that both would be generally available later in 2026, and on November 9, 2026, it added TPU 8tx and TPU 8i Max.

## What is the difference between a TPU and a GPU?

A TPU is built for one job, dense matrix math for neural networks, and trades flexibility for efficiency at it. A GPU runs many programmable cores that handle graphics, simulation and AI alike, with Tensor Cores added for matrix math.

The TPU's MXU is a systolic array. Data pulses through a grid of multiply-accumulate cells, each handing partial results to its neighbor, so every value is reused many times before it goes back to memory. That makes large matrix multiplications fast and efficient. Google's docs list "linear algebra programs that require frequent branching or contain many element-wise algebra operations" as a poor fit. A GPU schedules thousands of threads that can each run different code, so one chip runs a custom CUDA kernel, a physics simulation or a transformer.

|                                 | Google TPU                                                                                               | NVIDIA GPU                                                                     |
| ------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Chip type                       | ASIC for machine learning                                                                                | General-purpose parallel processor                                             |
| Math engine                     | MXU systolic array                                                                                       | CUDA cores plus Tensor Cores                                                   |
| How code reaches it             | XLA compiler, from JAX, PyTorch or TensorFlow                                                            | CUDA, used by nearly every AI framework                                        |
| Best fit, per Google Cloud docs | Models dominated by matrix math, with no custom ops in the training loop, that train for weeks or months | Models with many custom PyTorch or JAX operations that must run partly on CPUs |
| Scale-up fabric                 | Inter-chip interconnect (ICI) across a pod of up to 9,216 Ironwood chips                                 | NVLink across 8 GPUs (HGX server) or 72 GPUs (GB300 NVL72 rack)                |
| Where you get it                | Google Cloud, TPU systems in customers' own data centers, and partners such as Oracle and Crux AI        | Every major cloud, GPU marketplaces, or buy it                                 |

_Sources: Google Cloud [Introduction to Cloud TPU](https://docs.cloud.google.com/tpu/docs/intro-to-tpu) and [TPU system architecture](https://docs.cloud.google.com/tpu/docs/system-architecture-tpu-vm); Alphabet Q3 2026 earnings call; NVIDIA [HGX](https://www.nvidia.com/en-us/data-center/hgx/) and [GB300 NVL72](https://www.nvidia.com/en-us/data-center/gb300-nvl72/) spec pages._

## ASIC vs GPU: why does Google build its own chips?

In the ASIC vs GPU tradeoff, an ASIC is hardwired for a narrow set of operations, so more of its silicon and power goes to that work, while a GPU keeps the flexibility to run whatever code comes next. A TPU is a programmable ASIC: the XLA compiler maps any model built from standard tensor operations onto it.

An ASIC, in general, is any chip designed for one purpose, such as a video encoder. The catch: when model designs change, an ASIC waits for its compiler and kernels to catch up, while a GPU runs new code on day one.

Google's case is price-performance and control of supply. In its April 2026 technical deep dive, Google said TPU 8t delivers up to 2.7x the performance per dollar of Ironwood for large-scale training, and TPU 8i up to 80% better performance per dollar than Ironwood for inference. On Alphabet's Q3 2026 earnings call in October 2026, Google said "nearly 100 customers use TPUs today."

## How do Google TPUs compare with NVIDIA GPUs on specs?

Per chip, Google's Ironwood TPU and NVIDIA's B300 are close on FP8 compute: 4,614 TFLOPS peak for Ironwood against 4,500 TFLOPS dense for the B300, with the B300 carrying more memory per chip. The large gap is scale-up: an Ironwood pod links up to 9,216 chips over Google's interconnect, while B300 GPUs share NVLink across 8 GPUs per HGX server or 72 per [GB300 NVL72 rack](/the-bid/nvidia-gb300-nvl72-specs-vs-b300-2026/).

| Spec, per chip                                | Ironwood (TPU7x)          | TPU 8t                        | TPU 8i                                  | NVIDIA H100 SXM            | NVIDIA B300                |
| --------------------------------------------- | ------------------------- | ----------------------------- | --------------------------------------- | -------------------------- | -------------------------- |
| HBM capacity                                  | 192 GiB (about 206 GB)    | 216 GB                        | 288 GB                                  | 80GB HBM3                  | 288GB HBM3e                |
| HBM bandwidth                                 | 7,380 GB/s                | 6,528 GB/s                    | 8,601 GB/s                              | 3,350 GB/s                 | Up to 8,000 GB/s           |
| BF16 TFLOPS (TPU: peak; NVIDIA: dense/sparse) | 2,307 peak                | Not published                 | Not published                           | 989 dense / 1,979 sparse   | 2,250 dense / 4,500 sparse |
| FP8 TFLOPS (TPU: peak; NVIDIA: dense/sparse)  | 4,614 peak                | Not published                 | Not published                           | 1,979 dense / 3,958 sparse | 4,500 dense / 9,000 sparse |
| FP4 PFLOPS (TPU: peak; NVIDIA: dense/sparse)  | Not published             | 12.6 peak                     | 10.1 peak                               | Not listed by NVIDIA       | 13.5 dense / 18 sparse     |
| On-chip SRAM                                  | Not compared here         | 128 MB                        | 384 MB                                  | Not compared here          | Not compared here          |
| Chip-to-chip bandwidth, bidirectional         | 1,200 GB/s ICI (9.6 Tb/s) | 2,400 GB/s ICI (19.2 Tb/s)    | 2,400 GB/s ICI (19.2 Tb/s)              | 900 GB/s NVLink            | 1,800 GB/s NVLink          |
| Largest scale-up domain                       | Pod of up to 9,216 chips  | Superpod of up to 9,600 chips | Pod of up to 1,152 chips (1,024 active) | 8 GPUs (HGX H100 server)   | 72 GPUs (GB300 NVL72 rack) |
| Status, December 8, 2026                      | On Google Cloud           | Announced April 2026          | Announced April 2026                    | Widely available           | Shipping                   |

_Sources: Google Cloud [TPU7x docs](https://docs.cloud.google.com/tpu/docs/tpu7x); Google's [TPU 8t and TPU 8i technical deep dive](https://cloud.google.com/blog/products/compute/tpu-8t-and-tpu-8i-technical-deep-dive) and [eighth-generation TPU post](https://blog.google/innovation-and-ai/infrastructure-and-cloud/google-cloud/eighth-generation-tpu-agentic-era/); NVIDIA [H100](https://www.nvidia.com/en-us/data-center/h100/), [HGX](https://www.nvidia.com/en-us/data-center/hgx/) and [GB300 NVL72](https://www.nvidia.com/en-us/data-center/gb300-nvl72/) pages. Google labels its TPU compute figures "peak" and does not say whether they are dense or sparse, so they are not directly comparable with NVIDIA's dense figures. NVIDIA publishes H100 and B300 FP8 and BF16 as sparse figures; dense is half. The B300 per-GPU figures divide NVIDIA's 8-GPU HGX B300 totals by 8, and B300 bandwidth divides the GB300 NVL72's up to 576 TB/s by 72 GPUs. Google gives TPU 8t and 8i ICI as 19.2 Tb/s (terabits per second), double Ironwood's 9.6 Tb/s; 19.2 Tb/s equals 2,400 GB/s. All interconnect figures are bidirectional totals per chip._

Memory bandwidth matters most for serving, because every generation step reads the model weights from memory. TPU 8i adds 384 MB of on-chip SRAM per chip, three times TPU 8t's 128 MB, to ease that limit. For more, see [GPU compute vs memory bandwidth](/the-bid/gpu-compute-vs-bandwidth-2026/).

## Are TPUs faster than GPUs for training and inference?

Neither is faster across the board. TPUs are strongest in very large training runs on one interconnect; GPUs usually lead when a model needs custom kernels or new operations, or runs on a few chips.

For training, the fabric between chips matters as much as the chips. Google says Pathways and JAX can drive more than 1 million TPU chips in a single training cluster. The TorchTPU team at Google and Meta reports TorchTitan running Llama 3 405B on 1,024 Ironwood chips, in BF16 with an 8K-token context window, at over 50% MFU (model FLOPs utilization, the share of the chips' peak compute the run actually uses), a vendor-reported result.

For inference, speed depends on memory bandwidth, batch size and serving software maturity. vLLM and SGLang now run on TPUs, but new open models usually ship GPU kernels first, so a fresh release is often easier to run fast on NVIDIA hardware. Our guide to [what determines LLM inference speed](/the-bid/what-actually-determines-llm-inference-speed-2026/) covers the factors.

## TPU vs GPU cost: what are you actually paying for?

TPU vs GPU cost depends less on the hourly rate than on utilization and engineering time. A lower-rate chip that sits half idle, or needs weeks of porting, costs more than one your code already runs well on.

- **Rate.** One seller, Google Cloud, sets Cloud TPU rates; many competing providers set GPU rates.
- **Utilization.** Google pitches TPU 8t and 8i on performance per dollar (up to 2.7x Ironwood's for 8t training, up to 80% better than Ironwood for 8i inference), and those gains depend on keeping chips busy.
- **Switching cost.** Moving to TPUs means validating your model on XLA, and leaving means doing it again. GPU containers move between providers with few changes, as covered in [neocloud vs hyperscaler GPU cost](/the-bid/neocloud-vs-hyperscaler-gpu-cost-2026/).

## Can you buy a TPU, or only rent one in Google Cloud?

Individuals and most companies can't buy Google's data-center TPUs (Ironwood, TPU 8t and 8i); they rent them through Google Cloud. On Alphabet's Q3 2026 earnings call, Google said it now makes TPU systems available in the data centers of customers who want them, and offers TPU systems through partners, naming Oracle and Crux AI, a joint venture with Blackstone.

Those on-site deals are large, negotiated contracts, so for a startup or research team Google Cloud TPU is the realistic option.

NVIDIA GPUs are the opposite: you can buy them or rent them from every major cloud and GPU marketplace. Even Google Cloud rents NVIDIA GPUs.

## Do TPUs run PyTorch, or only JAX?

TPUs run both. JAX has long been the native TPU framework, and since October 2026 the open-source TorchTPU backend, built by Google with Meta's PyTorch team, runs PyTorch natively on TPUs. Google calls the older PyTorch/XLA its predecessor.

In the JAX vs PyTorch choice, JAX maps most directly onto XLA, while most open-source model code is written in PyTorch. TorchTPU moves that code with changes as small as switching the device from `"cuda"` to `"tpu"`, though the team notes peak TPU performance takes more tuning than that. The TorchTPU launch post says the 5,000 most-downloaded Hugging Face models run on it out of the box. Gaps remain: at its October 2026 release, TorchTPU did not yet support PyTorch's FlexAttention.

For serving, vLLM on TPU is split into vllm-jax for JAX models and vllm-torchtpu for PyTorch models. On GPUs, the same models run on CUDA with vLLM, SGLang or TensorRT-LLM, and a container built for one GPU cloud runs on another.

## CPU vs GPU vs TPU: which chip does what?

A CPU runs general code and coordinates the system, a GPU runs parallel math for AI and science, a TPU runs neural-network math at data-center scale inside Google's stack, and an NPU runs small AI models efficiently on laptops and phones.

| Chip | Built for                          | Where it runs                                        | Role in AI                          |
| ---- | ---------------------------------- | ---------------------------------------------------- | ----------------------------------- |
| CPU  | General, branch-heavy code         | Every server and PC                                  | Data loading, orchestration         |
| GPU  | Parallel math, programmable        | Servers, PCs, every cloud                            | Training and serving at any size    |
| TPU  | Neural-network matrix math (ASIC)  | Google data centers, customer data centers, partners | Large-scale training and serving    |
| NPU  | Low-power neural-network inference | Laptop and phone processors                          | On-device speech and image features |

_Sources: Google Cloud [Introduction to Cloud TPU](https://docs.cloud.google.com/tpu/docs/intro-to-tpu); IBM [What is a neural processing unit?](https://www.ibm.com/think/topics/neural-processing-unit)_

In the NPU vs GPU comparison, the NPU wins on power for small, always-on tasks; the GPU wins on scale.

## TPU or GPU for AI: which should you choose?

Pick TPUs if you run very large models, already work in JAX or on Google Cloud, and can commit real volume. Pick GPUs if you want any open model on standard tools, freedom to switch providers, or to start small and scale on demand.

Choose a TPU when:

- your model is mostly dense matrix math and trains for weeks or months
- you need thousands of chips on one interconnect
- your team writes JAX, or your PyTorch code runs cleanly on TorchTPU

Choose a GPU when:

- you serve open-weight models and want new releases running on launch day
- your code relies on custom CUDA kernels
- you want to switch providers, or rent one GPU for a few hours and scale later

If you land on GPUs, our pricing page covers [which GPU to choose for training or inference](/pricing/gpus/).

## Run it on Akash

Akash has no TPUs; it is a marketplace for NVIDIA GPUs, where the portability argument pays off. You deploy the same container through a form in Akash Console, and providers ranging from Verified Enterprise data centers to Community Independent operators bid on it. Check live rates on the [GPU rental](/pricing/gpus/) table, [rent H100](/pricing/gpus/h100/) GPUs for well-tested training and inference stacks, or [rent B300](/pricing/gpus/b300/) GPUs when a model needs 288GB of HBM3e per GPU. Reserved, SLA-backed clusters are available on request.

## FAQ

**What does TPU stand for?** TPU stands for Tensor Processing Unit, Google's custom chip for machine learning. A tensor is the multi-dimensional array of numbers that neural networks process. Google designs TPUs in-house, uses them for its own models, and offers them to customers through Google Cloud, customers' own data centers and partners.

**Are TPUs better than GPUs?** Neither is better for every job. TPUs suit very large training and serving runs on Google Cloud that fit the XLA compiler. GPUs suit teams that want to run any framework or open model, switch providers, or rent one chip by the hour. Per chip, Google's Ironwood (4,614 peak FP8 TFLOPS) and NVIDIA's B300 (4,500 dense FP8 TFLOPS) offer similar FP8 compute.

**What is a systolic array?** A systolic array is a grid of simple multiply-accumulate cells that pass data to their neighbors in step, so each value is reused many times before returning to memory. Google's TPUs use one in each matrix-multiply unit: a 256 x 256 grid of cells on TPU v6e and Ironwood, and 128 x 128 on generations before v6e.

**What is the difference between an NPU and a TPU?** An NPU is a small, low-power AI accelerator built into laptop and phone processors to run on-device features. A TPU is Google's data-center chip for training and serving large models, linked by the thousands over a dedicated interconnect. Both specialize in neural-network math, and they differ in scale, power budget and where they run.

**Does vLLM run on TPUs?** Yes. vLLM supports Google TPUs through two backends: vllm-jax for JAX models, and vllm-torchtpu, built on Google and Meta's TorchTPU, for PyTorch models. SGLang has a TorchTPU integration too. Support for new model architectures can lag NVIDIA GPUs, so confirm your model runs on TPU before planning a migration.

**Do TPUs use less power than GPUs?** Google says TPU 8t and 8i deliver up to 2x the performance per watt of Ironwood. Spec sheets don't settle TPU vs GPU, though, because Google reports efficiency relative to its previous generation and NVIDIA lists power limits instead. NVIDIA rates the H100 SXM at a maximum TDP of up to 700W (configurable), and Akash's B300 spec page lists a power limit of up to 1,400W per GPU.
