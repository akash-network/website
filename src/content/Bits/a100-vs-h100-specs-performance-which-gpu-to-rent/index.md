---
title: "NVIDIA A100 vs H100: Specs, Performance and Which GPU to Rent (2027)"
pubDate: 2026-12-18
lastUpdated: 2026-12-18
author: "Sandeep Narahari, Contributor"
description: "A100 vs H100 compared: specs, FP8, memory bandwidth and MLPerf results, plus a workload table showing which NVIDIA GPU to rent for training or inference."
tags: ["Comparisons"]
bannerImage: ./banner.webp
draft: false
faqAccordion: true
metaTitle: "A100 vs H100: Specs, Speed & Which GPU to Rent (2027)"
metaDescription: "A100 vs H100 compared: specs, FP8, memory bandwidth and MLPerf results, plus a workload table showing which NVIDIA GPU to rent for training or inference."
---

_By Sandeep Narahari, Contributor. Last updated: December 18, 2026._

In the A100 vs H100 choice, rent the H100 when you need FP8, high-concurrency inference or multi-GPU training, because it has about 3.2x the dense FP16 compute and 1.6x the memory bandwidth; rent the A100 when your job fits in 80GB, runs in FP16 or BF16, or can share one GPU through MIG slices.

## TL;DR

- Memory: both have 80GB, but the H100 SXM uses HBM3 at 3.35 TB/s while the A100 80GB SXM uses HBM2e at 2,039 GB/s, so the H100 has about 1.6x the A100's bandwidth.
- Compute: the H100 SXM delivers 989.5 dense FP16/BF16 TFLOPS against the A100's 312, and adds FP8 at 1,979 dense TFLOPS. The A100 has no FP8 support.
- Scaling and power: NVLink runs at 900 GB/s on the H100 versus 600 GB/s on the A100, and maximum power rises from 400W to up to 700W.
- Measured speed: in MLPerf Inference v2.1 (September 2022), NVIDIA reported up to 4.5x more per-GPU performance than the A100 in the Offline scenario and up to 3.9x in the Server scenario.
- Pick: the A100 suits FP16 fine-tuning, small-model serving and MIG sharing; the H100 suits FP8 serving, long prompts and 8-GPU training. Both GPUs are available to rent on Akash.

## What are the A100 vs H100 specs?

Comparing NVIDIA H100 vs A100 spec sheets, the H100 SXM keeps the A100's 80GB of memory but moves to faster HBM3, about three times the dense 16-bit compute, a new FP8 format and a faster NVLink. The table compares the SXM versions of each GPU, the form factor NVIDIA uses in its 8-GPU HGX servers.

| Spec                          | NVIDIA A100 80GB SXM      | NVIDIA H100 SXM           |
| ----------------------------- | ------------------------- | ------------------------- |
| Architecture                  | Ampere                    | Hopper                    |
| Process node                  | 7nm (N7)                  | TSMC 4N                   |
| Transistors                   | 54.2 billion              | 80 billion                |
| Die size                      | 826 mm²                   | 814 mm²                   |
| Streaming multiprocessors     | 108                       | 132                       |
| L2 cache                      | 40MB                      | 50MB                      |
| GPU memory                    | 80GB HBM2e                | 80GB HBM3                 |
| Memory bandwidth              | 2,039 GB/s                | 3.35 TB/s                 |
| FP64 Tensor Core              | 19.5 TFLOPS               | 67 TFLOPS                 |
| FP32                          | 19.5 TFLOPS               | 67 TFLOPS                 |
| TF32 Tensor Core (dense)      | 156 TFLOPS                | 494.5 TFLOPS              |
| FP16/BF16 Tensor Core (dense) | 312 TFLOPS                | 989.5 TFLOPS              |
| FP8 Tensor Core (dense)       | Not supported             | 1,979 TFLOPS              |
| INT8 Tensor Core (dense)      | 624 TOPS                  | 1,979 TOPS                |
| NVLink                        | 600 GB/s                  | 900 GB/s                  |
| Host interface                | PCIe Gen4, 64 GB/s        | PCIe Gen5, 128 GB/s       |
| Max power (TDP)               | 400W                      | Up to 700W (configurable) |
| MIG                           | Up to 7 instances at 10GB | Up to 7 instances at 10GB |

<small>Sources: [NVIDIA A100 product page](https://www.nvidia.com/en-us/data-center/a100/), [NVIDIA H100 product page](https://www.nvidia.com/en-us/data-center/h100/), NVIDIA Technical Blog ["NVIDIA Hopper Architecture In-Depth"](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/), Akash A100 and H100 GPU pages. NVIDIA lists H100 Tensor Core figures with sparsity; the dense figures here are half of those.</small>

Two rows matter most for renting. Memory capacity is the same, so a model that does not fit on an A100 will not fit on an H100 SXM either. Memory bandwidth and Tensor Core throughput are where the H100 pulls ahead, and those two numbers decide how much faster your job will run.

Other versions exist. The A100 80GB PCIe card runs at 1,935 GB/s with a 300W limit, and the H100 NVL is a PCIe card with 94GB at 3.9 TB/s. Check which version a provider lists before you compare results, and see our [A100 PCIe vs SXM breakdown](/the-bid/a100-pcie-vs-sxm-single-vs-multi-gpu-scaling/) for how the two A100 form factors scale.

## A100 vs H100 performance: what changes for training and inference?

The H100 is faster for both training and inference, but the size of the gap depends on what limits your job. Compute-heavy work can approach the 3.2x spec gap in 16-bit math, or more with FP8. Work limited by memory reads tends to land closer to the 1.6x bandwidth gap.

| Metric                  | A100 80GB SXM     | H100 SXM           | H100 ÷ A100 | What it speeds up                       |
| ----------------------- | ----------------- | ------------------ | ----------- | --------------------------------------- |
| FP16/BF16 dense         | 312 TFLOPS        | 989.5 TFLOPS       | about 3.2x  | Training math, prompt processing        |
| Best low-precision math | 312 TFLOPS (FP16) | 1,979 TFLOPS (FP8) | about 6.3x  | FP8 training and serving                |
| Memory bandwidth        | 2,039 GB/s        | 3.35 TB/s          | about 1.6x  | Generating replies at small batch sizes |
| NVLink per GPU          | 600 GB/s          | 900 GB/s           | 1.5x        | Multi-GPU training and model sharding   |
| Max power               | 400W              | Up to 700W         | up to 1.75x | Power and cooling per GPU               |

<small>Sources: [NVIDIA A100 product page](https://www.nvidia.com/en-us/data-center/a100/), [NVIDIA H100 product page](https://www.nvidia.com/en-us/data-center/h100/). Ratios are peak spec ratios computed from NVIDIA's figures, not measured speedups.</small>

### A100 vs H100 for training

Training is mostly matrix math, so it tracks Tensor Core throughput. The H100's Transformer Engine switches each layer between FP8 and 16-bit math and handles the scaling between them, according to NVIDIA. That gives the H100 a second jump on top of its faster FP16 units, but only if your training code uses FP8.

NVIDIA's own headline, which it labels as projected, is up to 4x faster GPT-3 175B training than the A100. That claim compares whole clusters, with the A100 cluster on HDR InfiniBand and the H100 cluster on the newer NDR InfiniBand, so treat it as a best case for large-scale runs, not a per-GPU promise.

For multi-GPU work, the 900 GB/s NVLink matters as much as raw compute. Data-parallel and tensor-parallel training exchange gradients and activations between GPUs on every step, and the A100's 600 GB/s link spends more time waiting on that traffic.

### A100 vs H100 for inference

LLM inference has two phases. Reading the prompt (prefill) is compute-bound, so the H100's 3.2x FP16 advantage or 6.3x FP8 advantage shows up there. Writing the reply one step at a time (decode) is usually limited by how fast the GPU can read weights from memory, so at small batch sizes the H100's lead shrinks toward its 1.6x bandwidth edge. Our post on [GPU compute vs memory bandwidth](/the-bid/gpu-compute-vs-bandwidth-2026/) explains how to tell which limit you are hitting.

FP8 also saves memory. A 70B-parameter model needs about 140GB for weights in FP16 but about 70GB in FP8, which halves the number of GPUs needed to hold it and leaves more room for the KV cache, the memory that stores each conversation's context. The A100 can run weight-quantized models, but its Tensor Cores do the math in FP16, BF16 or INT8.

High-concurrency serving pushes decode toward compute, because large batches reuse each weight read for many requests. That is where the H100's lead widens most.

## How much faster is the H100 than the A100 in benchmarks?

In MLPerf Inference v2.1, published in September 2022, NVIDIA reported that the H100 delivered up to 4.5x more per-accelerator performance than the A100 in the Data Center Offline scenario and up to 3.9x in the Server scenario. Those are best-case results across the benchmark suite, not an average.

NVIDIA's MLPerf write-up also gives the hardware reason. Clock for clock, each H100 streaming multiprocessor (SM) doubles the A100's matrix throughput. Comparing FP16 on an A100 SM with FP8 on an H100 SM, the gap is 4x per SM, and the H100 SXM has 132 SMs against the A100's 108. NVIDIA also credits the H100's FP8 support for its BERT results, which it ran at 99.9% of FP32 accuracy, per NVIDIA's [MLPerf Inference 2.1 write-up](https://developer.nvidia.com/blog/full-stack-innovation-fuels-highest-mlperf-inference-2-1-results-for-nvidia/).

Read these numbers with three caveats. They date from the H100's first MLPerf round, and both GPUs have gained from software updates since. "Up to" means the best workload in the suite. And your own gain depends on precision, batch size and whether your job is bound by compute or memory. For one worked example on a current model, see our guide to [running Nemotron 3.5 Lightning on an H100 or A100](/the-bid/run-nvidia-nemotron-3-5-lightning-on-one-gpu-vllm-setup-for-h100-a100-on-akash/).

## Which is better, A100 or H100, for your workload?

The H100 is better when your job is limited by compute, FP8 support or GPU-to-GPU bandwidth. The A100 is the better fit when the job fits in 80GB and would leave much of an H100's extra speed unused. Match the GPU to the bottleneck, not to the generation.

### When the A100 is the right pick

The A100 fits workloads that do not stress its limits. LoRA fine-tuning of a model in the 7B to 13B range usually fits within 80GB and runs well in BF16. Serving a small model to a handful of users is mostly bandwidth-bound, so the H100's compute lead goes unused. Batch jobs such as embeddings, image models and classic computer vision run fine in FP16.

MIG is the other reason. One A100 80GB splits into up to seven isolated 10GB instances, which suits several small models, notebooks or test environments on one GPU. The A100 also draws up to 400W against the H100's 700W, and its software stack is mature and widely supported. For variant choices, our [NVIDIA A100 GPU guide](/the-bid/nvidia-a100-gpu-guide-2026-specs-benchmarks-pricing/) covers the 40GB and 80GB models.

### When the H100 wins

The H100 earns its place when the work is compute-heavy or spread across GPUs. Serving a model in FP8 to many users at once, long prompts in retrieval-augmented generation, full fine-tuning across 8 GPUs and pretraining all lean on the H100's Tensor Cores, Transformer Engine and 900 GB/s NVLink. FP64 simulation also favors it, at 67 TFLOPS of FP64 Tensor Core throughput against the A100's 19.5.

Time also counts. If the H100 finishes a training run much sooner, you use fewer GPU-hours and your team waits less.

| Workload                                            | Rent          | Why                                                       |
| --------------------------------------------------- | ------------- | --------------------------------------------------------- |
| LoRA fine-tuning of a 7B to 13B model               | A100          | Fits in 80GB; BF16 compute is enough                      |
| Serving a small model to a few users                | A100          | Bandwidth-bound, so the H100's compute goes unused        |
| Several small models or dev environments on one GPU | A100 with MIG | Up to 7 isolated 10GB instances                           |
| Embeddings, image models, classic computer vision   | A100          | Mature FP16 workloads                                     |
| High-concurrency serving of a large model in FP8    | H100          | FP8 Tensor Cores; FP8 weights use half the memory of FP16 |
| Long-prompt RAG and document processing             | H100          | Prompt processing is compute-bound                        |
| Full fine-tuning or pretraining across 8 GPUs       | H100          | 900 GB/s NVLink and Transformer Engine                    |
| FP64 scientific simulation                          | H100          | 67 vs 19.5 TFLOPS FP64 Tensor Core                        |

<small>Sources: workload fit derived from the [NVIDIA A100](https://www.nvidia.com/en-us/data-center/a100/) and [NVIDIA H100](https://www.nvidia.com/en-us/data-center/h100/) specifications above, and NVIDIA's Transformer Engine description in ["NVIDIA Hopper Architecture In-Depth"](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/).</small>

If your model needs more than 80GB on one GPU, neither card solves that alone: split it across several GPUs, or quantize it. For hourly and monthly costs of each option, see our [H100 rental price breakdown](/the-bid/h100-rental-price-2026-cost-per-hour/).

## FAQ

**Is the H100 faster than the A100 for every workload?** No. The H100 is faster on paper in every precision, but the real gain varies. Compute-heavy training and prompt processing can see close to the 3.2x FP16 gap, or more with FP8. Small-batch reply generation is limited by memory reads, so expect something nearer the 1.6x bandwidth gap. Jobs held back by data loading or CPU work gain less.

**How big are the NVIDIA A100 and H100 chips?** They are almost the same size. NVIDIA lists the A100 die at 826 mm² with 54.2 billion transistors on a 7nm process, and the H100 die at 814 mm² with 80 billion transistors on TSMC 4N. The denser process lets the H100 fit 132 streaming multiprocessors, against 108 on the A100.

**Should I fine-tune on an A100 or an H100?** The A100 for LoRA or QLoRA fine-tuning of a 7B to 13B model that fits in 80GB, since it runs well in BF16 and the job rarely needs more. The H100 for full fine-tuning of larger models across several GPUs, because of its faster Tensor Cores, FP8 support and 900 GB/s NVLink.

**Can I run several small models on one card, and which should I pick?** Yes. Both cards support MIG, which splits one GPU into isolated slices. The A100 is often the more practical pick, since small models in separate slices rarely need the H100's extra compute. Choose the H100 when each slice serves heavy traffic, because each Hopper instance gets more compute and memory bandwidth. For slice sizes and counts, see our [A100 40GB vs 80GB guide](/the-bid/a100-40gb-vs-80gb-vram-bandwidth-mig-compared/).

**Does the H100's faster NVLink make multi-GPU training noticeably quicker?** Yes. The H100 SXM links GPUs over fourth-generation NVLink at 900 GB/s per GPU, against 600 GB/s on the A100 SXM, so gradient and activation exchanges take less time. It also adds FP8 training through the Transformer Engine. Data-parallel and tensor-parallel runs across 8 GPUs benefit most from the faster link.

**Is the H100's extra speed wasted on an FP16 model?** Not always, but often. The H100 SXM delivers 989.5 dense FP16 TFLOPS against 312 on the A100, about 3.2x, plus 1.6x the memory bandwidth. If your FP16 model already fits in 80GB and is served at low concurrency, though, the A100 often handles it well, and the H100's extra speed may sit idle.
