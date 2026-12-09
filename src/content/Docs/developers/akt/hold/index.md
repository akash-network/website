---
categories: ["Developers", "akt CLI"]
tags: ["akt", "CLI", "Hold", "Staking", "Governance"]
weight: 4.5
title: "Freeze wallets and query held funds"
linkTitle: "Hold"
description: "Freeze an Akash wallet, query held staking payouts, and propose changes to the Hold module's allowed messages with akt"
---

Use the `hold` commands to freeze a wallet, inspect its held funds, and propose changes to the messages frozen wallets may use. Hold keeps completed unbonding payouts and distribution payouts, including staking rewards, in the module account for each frozen wallet.

These commands require [akt v1.1.3](https://github.com/akash-network/akt/releases/tag/v1.1.3) or later and a chain running the Hold API introduced in [node v2.4.0](https://github.com/akash-network/node/releases/tag/v2.4.0). The examples were verified on a local chain running node v2.4.0-rc0 with the published akt v1.1.3 binary. See [Mainnet 21](/docs/node-operators/network-upgrades/mainnet-21) for the network upgrade.

**Important:** An unfreezing solution is planned, with details to be announced later. AKT v1.1.3 does not currently provide an unfreeze transaction or a command to withdraw held funds. A freeze restricts the wallet's transactions and incoming transfers. Read the current rules before signing.

## Contents

- [Read the current rules](#read-the-current-rules)
- [Freeze a wallet](#freeze-a-wallet)
- [Query held funds](#query-held-funds)
- [Paginate at one height](#paginate-at-one-height)
- [Unstaking and freezing](#unstaking-and-freezing)
- [Propose a parameter change](#propose-a-parameter-change)

## Read the current rules

Configure a chain context and a funded signing account using [Contexts and configuration](/docs/developers/akt/configuration). Hold transactions use your local keyring. They are not Console managed-wallet operations.

Confirm your binary version and selected network before signing:

```bash
akt version
akt context show
akt query hold params -o json
```

The `params` query returns `allowed_msgs`, the complete list of message type URLs a frozen wallet may sign or pay fees for. The node v2.4.0 defaults allow closing deployments and leases:

```json
{
  "allowed_msgs": [
    "/akash.deployment.v1beta4.MsgCloseDeployment",
    "/akash.market.v1beta5.MsgCloseLease"
  ]
}
```

Governance can change this list. Always query the selected chain instead of assuming it uses the defaults.

## Freeze a wallet

Choose the key for the wallet you intend to freeze. The command takes no wallet-address argument; `--from` selects the signing wallet.

To inspect an unsigned transaction without broadcasting it:

```bash
akt tx hold freeze --from <wallet-key> --generate-only -o json
```

To submit the freeze:

```bash
akt tx hold freeze --from <wallet-key>
```

Without `--from`, the command uses the context's default account. Confirm the wallet shown in the transaction before approving it.

A broadcast response alone does not prove inclusion. Save the transaction hash, then query the committed receipt:

```bash
akt query tx <transaction-hash> -o json
```

Wait for inclusion and require execution code `0`. Then query the wallet's Hold state:

```bash
akt query hold balance <wallet-address> -o json
```

The response's `pending: true` field means the wallet is frozen. The API refers to frozen wallets as pending wallets. A frozen wallet can have an empty held balance.

The wallet keeps its existing liquid balance and stake. Future completed unbondings and distribution payouts go to Hold. Freezing also clears a custom rewards withdrawal address. User transfers into the frozen wallet, including incoming IBC transfers, are rejected. Other module payouts, such as escrow refunds, can still reach the wallet but remain subject to its transaction restrictions.

## Query held funds

Query one wallet by its full Akash address, or omit the address to use the context's default account:

```bash
akt query hold balance <wallet-address>
akt query hold balance
```

The result reports the wallet address, held coins, and freeze status. These held coins are separate from the wallet's ordinary bank balance.

To list frozen wallets and held balances across the chain:

```bash
akt query hold pending-wallets --limit 50
akt query hold balances --limit 50
```

`pending-wallets` includes frozen wallets with no held coins. `balances` lists wallets with recorded held balances.

All four Hold queries support pretty, JSON, and YAML output:

```bash
akt query hold params -o yaml
akt query hold balance <wallet-address> -o json
```

Pretty output displays readable units, such as `5 AKT` or `1.5 mAKT`. JSON and YAML preserve the API fields and coin amounts in their original denominations.

## Paginate at one height

Use the same committed height for each page of `pending-wallets` or `balances`:

```bash
akt query hold balances --height <committed-height> --limit 50 -o json
akt query hold balances --height <same-height> --limit 50 --page-key '<next_key>' -o json
```

Copy `pagination.next_key` without decoding or changing it. Keep the height and `--reverse` setting unchanged across pages. Stop when the next key is empty. If the node pruned the height, restart at an available committed height.

The same flags work with `pending-wallets`. Both lists also support `--offset`, `--page`, and `--count-total`.

## Unstaking and freezing

Freezing does not start unbonding. The order of the staking and freeze transactions matters:

- If you start unbonding and then freeze before it completes, Hold captures the principal when the unbonding period ends.
- If you freeze first, the default Hold rules reject a later unstake. The chain must allow `/cosmos.staking.v1beta1.MsgUndelegate` in `allowed_msgs` before the frozen wallet can unbond.

Read the chain's current unbonding period and Hold rules:

```bash
akt query staking params -o json
akt query hold params -o json
```

If the wallet is unfrozen, or the chain explicitly allows frozen wallets to unbond, submit the staking transaction:

```bash
akt tx staking unbond <validator-address> 1000000uakt --from <wallet-key>
```

This example unbonds 1 AKT. If you intend to freeze an unfrozen wallet during that unbonding, confirm the unstake committed before submitting the freeze. The freeze must commit before the unbonding completes.

After the unbonding period ends, use `akt query hold balance <wallet-address>` to verify the payout. A frozen wallet's held balance can also include rewards paid when it unstakes.

If a frozen wallet receives a `cannot sign ... MsgUndelegate` error, check `allowed_msgs`. This is a chain policy restriction. The governance procedure below can change that policy.

## Propose a parameter change

`akt tx hold propose-params` submits `MsgUpdateParams` inside a governance proposal. Parameters change only after the proposal passes and executes. The change applies to every frozen wallet on the chain.

Export the current parameter object:

```bash
akt query hold params -o json > hold-params.json
```

Edit `hold-params.json`. The file replaces the complete parameter set, so retain every message you intend to keep allowed. To permit unstaking after a freeze, add `/cosmos.staking.v1beta1.MsgUndelegate`. On a chain using the v2.4.0 defaults, the resulting file is:

```json
{
  "allowed_msgs": [
    "/akash.deployment.v1beta4.MsgCloseDeployment",
    "/akash.market.v1beta5.MsgCloseLease",
    "/cosmos.staking.v1beta1.MsgUndelegate"
  ]
}
```

An empty `allowed_msgs` list is valid and allows no messages from frozen wallets. Duplicate entries, entries without a leading `/`, and `/cosmos.distribution.v1beta1.MsgSetWithdrawAddress` are rejected. Allowing undelegation does not unfreeze wallets or release funds already held.

Check the chain's governance deposit requirements:

```bash
akt query gov params -o json
```

Replace `<proposal-deposit>` with a coin amount that meets the chain's requirements, then submit:

```bash
akt tx hold propose-params hold-params.json --deposit <proposal-deposit> --from <proposer-key>
```

The helper uses the governance module's authority and supplies a default title and summary. Use `--title` and `--summary` to describe your proposed change.

Confirm the transaction committed with code `0`, obtain its proposal ID, and inspect the proposal:

```bash
akt query tx <transaction-hash> -o json
akt query gov proposal <proposal-id> -o json
```

To vote on the proposal:

```bash
akt tx gov vote <proposal-id> yes --from <voter-key>
```

After the proposal passes and executes, run `akt query hold params -o json` again to verify the new list before submitting transactions from a frozen wallet.

## Related resources

- [Contexts and configuration](/docs/developers/akt/configuration) - Select the network, keyring, and signing account
- [Queries and transactions](/docs/developers/akt/queries-and-transactions) - Transaction confirmation, output formats, and common flags
- [Commands reference](/docs/developers/akt/commands-reference) - AKT command groups
- [Mainnet 21](/docs/node-operators/network-upgrades/mainnet-21) - Hold behavior introduced in node v2.4.0
