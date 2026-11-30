---
categories: ["Node Operators"]
tags: ["Network Upgrades", "Upgrades"]
weight: 3
title: "Network Upgrades"
linkTitle: "Network Upgrades"
description: "Upgrade guides for Akash network upgrades"
---

**Stay up to date with Akash Network upgrades.**

This section contains comprehensive upgrade guides for node operators and validators, including both Cosmovisor (automated) and manual upgrade instructions.

---

## Current Network Upgrade

### [Mainnet 20 - Akash v2.3.0](/docs/node-operators/network-upgrades/mainnet-20/)

**Status:** Upcoming  
**Governance Proposal:** [#352](https://www.mintscan.io/akash/proposals/352)  
**Upgrade Height:** 29,747,417  
**Estimated Time:** November 30th, 2026 at ~13:30 UTC  
**Binary Version:** v2.3.0  

Complete upgrade guide including the new `x/hold` module, which holds the staking payouts of wallets affected by the Web3Auth social-login compromise, Cosmovisor and manual upgrade instructions, build from source guide, and troubleshooting. Monitor block height and Discord for timing; prepare your node before the upgrade.

---

## Upgrade Coordination

**Discord Channels:**
- [#validators](https://discord.akash.network) - Support and discussion
- [#validator-announcements](https://discord.akash.network) - Official announcements

**Resources:**
- [GitHub Releases](https://github.com/akash-network/node/releases)
- [Network Info](https://github.com/akash-network/net)
- [Block Explorers](https://www.mintscan.io/akash)

---

## Best Practices

**Before Every Upgrade:**
1. **Read the complete upgrade guide**
2. **Backup your validator keys**
3. **Monitor Discord channels for announcements**
4. **Verify binary checksums**
5. **Be available during the upgrade window**

**Recommended Setup:**
- Use Cosmovisor for automatic upgrades
- Enable monitoring and alerting
- Have a rollback plan ready
- Join Discord for real-time coordination
