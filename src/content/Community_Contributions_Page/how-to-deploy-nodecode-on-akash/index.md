---
title: "How to Deploy Nodecode on Akash Network"
description: "Deploy the open-source Nodecode Common Lisp coding agent container on Akash Network with persistent storage, AkashML inference, and optional Zero Data Retention models."
pubDate: "2026-12-10"
draft: false
categories:
  - Guides
tags:
  - Guides
  - Deployment
  - SDL
  - AI Agents
contributors:
  - Foresight Labs
bannerImage: ./project-banner.webp
---

[Nodecode](https://nodecode.ai/) is an open-source, MIT-licensed coding agent built on a live Common Lisp image ([source on GitHub](https://github.com/nodecode-ai/nodecode)). Unlike stateless CLI wrappers, a Nodecode organism keeps its session history, memory, and self-defined Lisp extensions in a persistent local store and serves headless via `nodecode serve`.

This guide walks through deploying the official [`foresightlabs/nodecode`](https://hub.docker.com/r/foresightlabs/nodecode) container on Akash Network with persistent `beta3` storage and wiring it to [AkashML](https://akashml.com/) or an external OpenAI-compatible endpoint.

## Prerequisites

- An account on [Akash Console](https://console.akash.network) or [Console Air](https://github.com/akash-network/console-air) with a funded wallet (or active trial credits)
- An API key for at least one model provider:
  - [AkashML](https://akashml.com/docs/getting-started/introduction) for open-weight inference on Akash GPU clusters (`https://api.akashml.com/v1`), or
  - Any OpenAI-compatible or Anthropic-compatible provider (for example, [abliterated Zero Data Retention models](https://nodecode.ai/abliterated) such as `nodecode-cyber-v1` for authorized security research and coding workflows)

## Container Architecture

The official `foresightlabs/nodecode:0.1.20` image (`debian:bookworm-slim`, `amd64`) runs as non-root user `nodecode` (UID `1000`) with `HOME=/home/nodecode`, `WORKDIR=/work`, and `ENTRYPOINT ["nodecode"]`.

Because containers do not run `systemd`, start the container with `nodecode serve` rather than `nodecode gateway on`. That runs the organism in the foreground and listens on its internal store so you can attach from Akash Console Shell, drive it over JSON-lines with `nodecode rpc`, or connect a Discord, Telegram, or Slack channel.

| Component         | Path or Setting                 | Purpose                                                                     |
| ----------------- | ------------------------------- | --------------------------------------------------------------------------- |
| Container image   | `foresightlabs/nodecode:0.1.20` | Public MIT image on Docker Hub, no registry login required                  |
| Entrypoint        | `nodecode serve`                | Foreground headless organism process                                        |
| Persistent volume | `/home/nodecode` (`beta3`)      | Preserves `.nodecode/history.db`, `config.jsonc`, `generations/`, and cells |
| Compute footprint | `1` vCPU, `1Gi` RAM             | Lightweight CPU deployment; inference runs via remote API                   |

## Step 1: Prepare the Akash SDL (`deploy.yaml`)

The SDL below follows the [Akash SDL v2.0 specification](/docs/developers/deployment/akash-sdl/syntax-reference/). It uses `foresightlabs/nodecode:0.1.20`, mounts a `10Gi` `beta3` persistent volume at `/home/nodecode`, and configures AkashML via environment variables out of the box.

```yaml
---
version: "2.0"

services:
  nodecode:
    image: foresightlabs/nodecode:0.1.20
    command:
      - nodecode
    args:
      - serve
    # Nodecode makes outbound-only connections to model providers and chat channels.
    # Akash SDL v2.0 requires at least one globally exposed port declaration;
    # nothing listens on port 3000 inside the container.
    expose:
      - port: 3000
        as: 3000
        proto: tcp
        to:
          - global: true
    env:
      # Option A: AkashML (open-weight inference on Akash GPUs)
      - NODECODE_PROVIDER=akashml
      - NODECODE_ENDPOINT=https://api.akashml.com/v1/chat/completions
      - NODECODE_MODEL=zai-org/GLM-5.3
      - NODECODE_API_KEY=REPLACE_WITH_AKASHML_API_KEY

      # Option B: Nodecode Cyber v1 (abliterated ZDR model - comment out Option A)
      # - NODECODE_PROVIDER=nodecode
      # - NODECODE_ENDPOINT=https://api.nodecode.ai/v1/chat/completions
      # - NODECODE_MODEL=nodecode-cyber-v1
      # - NODECODE_API_KEY=REPLACE_WITH_NODECODE_API_KEY
    params:
      storage:
        nodecode-home:
          mount: /home/nodecode
          readOnly: false

profiles:
  compute:
    nodecode:
      resources:
        cpu:
          units: 1
        memory:
          size: 1Gi
        storage:
          - size: 2Gi
          - name: nodecode-home
            size: 10Gi
            attributes:
              persistent: true
              class: beta3

  placement:
    dcloud:
      pricing:
        nodecode:
          denom: uact
          amount: 10000

deployment:
  nodecode:
    dcloud:
      profile: nodecode
      count: 1
```

Replace `REPLACE_WITH_AKASHML_API_KEY` with your real API key before creating the deployment.

## Step 2: Deploy via Akash Console

1. Open [Akash Console](https://console.akash.network) and select **Deploy**.
2. Choose **Build your template** (empty SDL editor) and paste the `deploy.yaml` above.
3. Click **Create Deployment**, sign the deposit transaction, and wait for provider bids (typically 10-30 seconds).
4. Pick a provider that supports `beta3` persistent storage and accept the bid.
5. Open the **Logs** tab on the deployment page. A healthy container prints:

```text
gateway ready
serving store /home/nodecode/.nodecode/history.db on port <local-port>
gateway heartbeat
```

## Step 3: Attach and Configure Multi-Provider Routing

Because no public web UI is exposed, interact with your running agent directly from the **Shell** tab in Akash Console:

```sh
# Check the installed binary version
nodecode --version

# Attach an interactive shell to the running organism
nodecode

# Or send a single headless prompt over JSON-lines RPC
printf '{"type":"get_state"}\n' | nodecode rpc
```

For lasting multi-provider routing (switching between AkashML models and external providers without redeploying), write `/home/nodecode/.nodecode/config.jsonc` on the persistent volume:

```jsonc
{
  "providers": {
    "akashml": {
      "sdk": "openai-completions",
      "base_url": "https://api.akashml.com/v1",
      "models": [{ "id": "zai-org/GLM-5.3" }, { "id": "openai/gpt-oss-120b" }],
    },
    "nodecode-cyber": {
      "sdk": "openai-completions",
      "base_url": "https://api.nodecode.ai/v1",
      "models": [{ "id": "nodecode-cyber-v1" }],
    },
  },
  "general": {
    "default_model": {
      "provider": "akashml",
      "model": "zai-org/GLM-5.3",
    },
  },
}
```

Set provider keys either in `config.jsonc` or via environment variables (`AKASHML_API_KEY`, `NODECODE_CYBER_API_KEY`, or `NODECODE_API_KEY`). Nodecode automatically reloads `providers` on the next turn when `config.jsonc` changes.

If you run authorized security audits, red-teaming, or uncensored code analysis inside your Akash workspace and need memory-only Zero Data Retention, switch to `nodecode-cyber-v1` (operated by Foresight Labs, based in the EU, with zero KYC - see [Nodecode abliterated models](https://nodecode.ai/abliterated)) or run `nodecode login` from the Shell tab to link your machine via device code.

For connecting Discord, Telegram, or Slack channels to the running container, or installing Nodecode outside Docker, see the [Nodecode installation and CLI docs](https://nodecode.ai/docs/install).

## Troubleshooting

- **`systemctl is not installed` in logs:** This is expected inside containers. Leave the container entrypoint on `nodecode serve` rather than running `nodecode gateway on`.
- **Permission denied on `/home/nodecode`:** The image runs as UID `1000` (`nodecode`). If a specific Akash provider mounts the empty `beta3` volume owned by `root`, check ownership from the Shell tab (`ls -ld /home/nodecode`) or pick a provider that honors container user ownership.
- **Verify outbound API reachability from the container:** Run `curl -fsS https://api.nodecode.ai/v1/models` or `curl -fsS -H "Authorization: Bearer $NODECODE_API_KEY" https://api.akashml.com/v1/models` from the Shell tab to confirm DNS and TLS egress from the provider.
- **Verify persistence across restarts:** Restart the container or inspect `/home/nodecode/.nodecode/history.db` and `/home/nodecode/.nodecode/generations/` to confirm sessions and self-defined Lisp cells remain intact on the `beta3` volume.
