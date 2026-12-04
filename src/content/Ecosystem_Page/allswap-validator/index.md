---
projectTitle: AllSwap Address Validator
projectImage: "./project-banner.svg"
pubDate: "2026-12-01"
tags:
  - DeFi
  - Security
  - Tools
category: deployed_on_akash
description: Non-custodial cross-chain swap & bridge aggregator across 46+ blockchains with open-source multi-chain address checksum, Memo/Tag routing, and anti-poisoning validation tooling.
ctaButton:
  label: Launch Address Validator
  link: https://allswap.io/tools/address-validator
  enable: true
websiteLink: https://allswap.io/
githubLink: https://github.com/mh185/multichain-memo-address-validator
twitterLink: https://x.com/allswapio
featured: false
showcase: false
---

AllSwap ([https://allswap.io/](https://allswap.io/)) is a non-custodial cross-chain swap and bridge aggregator supporting 46+ blockchain networks including EVM chains, Solana, Bitcoin, Cosmos, TON, XRP Ledger, Stellar, and Sui.

To eliminate irreversible transfer errors across heterogeneous blockchain networks, AllSwap maintains the open-source **MultiChain Memo & Address Validator** suite ([https://allswap.io/tools/address-validator](https://allswap.io/tools/address-validator)). Designed for DeFi routers, automated treasury pipelines, and Akash-hosted stateless microservices, it performs zero-dependency pre-flight checks before any transaction is signed or broadcast:

- **Cryptographic Checksum & Format Validation**: Verifies EIP-55 mixed-case EVM checksums, Bitcoin SegWit/Taproot Bech32/Bech32m and Base58Check payloads, Solana Base58 Ed25519 keys, TRON Base58Check, TON raw/user-friendly CRC16 addresses, and Cosmos Bech32 HRPs.
- **Mandatory Memo & Destination Tag Enforcement**: Automatically detects custodial exchange deposit requirements across XRP, XLM, ATOM, TON, HBAR, and EOS to prevent stranded user funds.
- **Vanity Address-Poisoning Protection**: Flags suspicious leading/trailing lookalike addresses against trusted saved recipients before execution.

Explore the interactive validator at [AllSwap Address Validator](https://allswap.io/tools/address-validator), view our open-source SDKs at [github.com/mh185/multichain-memo-address-validator](https://github.com/mh185/multichain-memo-address-validator), and follow updates on [X (@allswapio)](https://x.com/allswapio).
