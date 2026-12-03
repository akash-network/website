---
aep: 97
title: "Quantum Proofing Akash"
description: "Hybrid ML-KEM key exchange on every channel that carries tenant secrets, then ML-DSA signatures for accounts and validators on akashnet-2, with Solana following when it can verify them"
author: Greg Osuri (@gosuri)
status: Draft
type: Standard
category: Core
created: 2026-12-03
estimated-completion: 2027-03-31
discussions-to: https://github.com/orgs/akash-network/discussions
roadmap: major
requires: 64, 79, 95
---

## Abstract

A quantum computer large enough to run Shor's algorithm breaks the elliptic-curve key exchange and signatures that Akash relies on today. The two failures arrive differently. Key exchange fails retroactively, because traffic recorded now can be decrypted later. Signatures fail from the day such a computer exists, because a signature can only be forged in the present.

This AEP sets the order of work accordingly, in four phases:

1. **Confidentiality, by 2027-03-31.** Every channel that carries tenant secrets requires a hybrid ML-KEM key exchange (FIPS 203), secrets that Akash services store stop depending on a classical asymmetric key, and every signature format Akash defines becomes algorithm-agile.
2. **Accounts, by 2027-03-31.** akashnet-2 accepts ML-DSA-65 (FIPS 204) account keys, and an existing account can rotate to one without changing its address.
3. **Validators, gated.** Validator consensus keys rotate to ML-DSA-65 once the AKT sink to Solana and Akash's IBC counterparties can tolerate the change.
4. **Solana, when available.** Solana-side signatures move when Solana mainnet can verify a post-quantum signature. Until then the programs stay upgradable wherever they verify one.

The migration to Solana ([AEP-79](../aep-79)) is expected to take about two years. akashnet-2 secures balances, stake, and leases for that whole period, so it is in scope and is not left to wind down on classical cryptography.

## Motivation

### Why now

On 2 December 2026 the NSA published the press release [NSA Advises Immediate Transition to Post-Quantum Cryptography to Protect National Security Systems](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/), together with the Cybersecurity Advisory "Immediate Actions to Push Toward Post-Quantum" ([PP-26-4956](https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF)). The advisory tells owners, operators, and vendors of National Security Systems to accelerate their transition immediately. As [summarized in public reporting](https://quantumcomputingreport.com/nsa-advises-immediate-acceleration-of-post-quantum-cryptography-transition-ahead-of-2027-cnsa-2-0-procurement-mandate/), it names two attack patterns as the reason: "harvest now, decrypt later" collection of encrypted traffic, and "trust now, forge later" attacks on long-lived signatures. Its priorities begin with a cryptographic inventory and an upgrade of servers to TLS 1.3 with post-quantum or hybrid key exchange, and it requires post-quantum algorithms in new National Security System acquisitions from 1 January 2027.

Akash is not a National Security System and the advisory does not bind it. The reasoning applies anyway. Akash providers carry other people's secrets and workloads, including AI inference traffic, and the network secures funds with keys whose public halves are published on a ledger forever. [NIST IR 8547](https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf) deprecates ECDH, ECDSA, and EdDSA after 2030 and disallows them after 2035. Those dates are the outer bound, and the first of the two attack patterns is already possible today.

### What an inventory of Akash found

- **Tenant-to-provider traffic is the main confidentiality exposure.** Deployment manifests carry environment secrets in plaintext JSON, and lease shell and log streams carry whatever the workload prints. This traffic is protected only by TLS.
- **The provider gateway already negotiates a hybrid key exchange, by accident.** Provider v0.16.7 is built with Go 1.26.10, sets TLS 1.3 as the minimum, and sets no curve list (`gateway/utils/utils.go`), so Go's default offers `X25519MLKEM768`. Nothing requires it, measures it, or stops a later change from turning it off.
- **Non-Go clients depend on their runtime.** The Console provider proxy, the TypeScript SDK, and the MCP server use Node.js, where hybrid key exchange depends on the bundled OpenSSL being 3.5 or later.
- **Console's stored secrets rest on a classical asymmetric key.** [AEP-92](../aep-92) wraps each user's data key under one Cloud KMS asymmetric key whose public half is handed to clients. A database copy taken today could be opened later by recovering that private key.
- **Every signature is classical.** Accounts use secp256k1, validators use Ed25519, provider API tokens use ES256K ([AEP-64](../aep-64)), and `x/cert` certificates use ECDSA P-256.
- **The chain's dependencies are one step away from ML-DSA.** Upstream Cosmos SDK v0.55.1 and CometBFT v0.40.0 ship ML-DSA-65 for account keys and validator keys. akashnet-2 runs forks of SDK v0.53.8 and CometBFT v0.38.26. The CometBFT fork already contains ML-DSA-65 signature verification, from an upstream backport. The SDK fork contains none.
- **The AKT sink assumes Ed25519 validators.** The Solana light client in [AEP-95](../aep-95) verifies Akash validator signatures with Solana's Ed25519 precompile, and Solana offers programs no post-quantum signature verification today.

## Specification

The key words MUST, MUST NOT, SHOULD, and MAY are to be interpreted as described in RFC 2119.

### Scope

In scope:

- Key exchange on every channel that carries tenant secrets or tenant workload traffic.
- Secrets stored by services that Akash operates.
- Account and validator signatures on akashnet-2.
- Signature formats that Akash defines, on akashnet-2 and in the Solana programs of AEP-79 and AEP-95.

Out of scope:

- **The CometBFT peer-to-peer handshake and the remote signer link.** They use a fixed X25519 exchange, and they carry blocks, votes, and signing requests, all of which become public. See Rationale.
- **`x/cert` certificates.** They stay ECDSA. JWT authentication (AEP-64) is the forward path, and AEP-79 does not port `x/cert`.
- **Signatures defined by other networks.** Wormhole guardian and Pyth signatures, TEE vendor attestation chains, and WebPKI server certificates change only when their issuers change them. They are listed in the inventory so that the dependency is visible.

### Terminology

- **Hybrid group.** A TLS 1.3 key exchange group that combines a classical exchange with ML-KEM, as defined in [RFC 10024](https://www.rfc-editor.org/info/rfc10024). The session stays secret if either component holds.
- **PQ group set.** `X25519MLKEM768` (4588), `SecP256r1MLKEM768` (4587), and `SecP384r1MLKEM1024` (4589).
- **`prefer` mode.** An endpoint offers the PQ group set and falls back to a classical group if the peer supports none.
- **`require` mode.** An endpoint completes a handshake only if the negotiated group is in the PQ group set.

### Phases

| Phase | Outcome | Target |
| --- | --- | --- |
| 1. Confidentiality | Sections A, B, and C are in production | 2027-03-31 |
| 2. Accounts | Section D is live on akashnet-2 mainnet | 2027-03-31 |
| 3. Validators | Section E is complete | Proposed 2027-09-30, subject to the gates in E.2 |
| 4. Solana | Section F.4 is complete | Within 90 days of Solana mainnet support |

Phase 2 is the schedule-critical item. It requires a network upgrade and new consensus-critical code, and its delivery route depends on a decision described in D.2.

### A. Key exchange on tenant channels

**A.1 Baseline.** In-scope channels MUST use TLS 1.3. Endpoints MUST offer `X25519MLKEM768` and MAY offer the other two groups of the PQ group set. Pure ML-KEM groups are not used.

**A.2 Channels.**

| # | Channel | Carries | Requirement |
| --- | --- | --- | --- |
| 1 | Tenant client to provider gateway (REST, gRPC, shell and log WebSockets) | Manifests with environment secrets, shell sessions, logs | `require` on both ends |
| 2 | Console provider proxy to provider gateway | The same | `require` |
| 3 | Browser to Console (web, API, provider proxy) | SDL secrets, tokens, and in mTLS mode the tenant's certificate private key | Edge MUST offer `X25519MLKEM768` |
| 4 | Clients to the AkashML API | Prompts and completions | Edge MUST offer `X25519MLKEM768` |
| 5 | End users to tenant workloads through provider ingress | Tenant application traffic | Provider ingress SHOULD offer `X25519MLKEM768` |
| 6 | TypeScript SDK and MCP server to provider gateway | The same as channel 1 | `require` available, and on by default at completion |
| 7 | Operator links (validator or reporter to KMS, public RPC, gRPC, and REST) | Signing requests and public chain data | MUST NOT disable hybrid groups |

**A.3 Provider gateway.**

- The gateway MUST be built with Go 1.26 or later and MUST NOT set `CurvePreferences` to a list that omits the PQ group set, or run with `GODEBUG=tlsmlkem=0`.
- A new setting, `--gateway-pq-kex`, takes `prefer` (the default at first) or `require`. In `require` mode the gateway sets `CurvePreferences` to the PQ group set, so a classical client fails during the handshake.
- The gateway MUST record the negotiated group of every handshake from `tls.ConnectionState.CurveID` and export it as a counter, `provider_gateway_tls_handshakes_total`, labeled by group.
- Ports 8443 and 8444 MUST stay TCP passthrough in the Helm charts. Any proxy that terminates TLS in front of the gateway MUST meet A.1 itself.

**A.4 Clients.**

- The Go provider client in `pkg.akt.dev/go` gains a key exchange mode option. In `require` mode it offers only the PQ group set, so no request bytes are sent to a server that cannot negotiate one. `provider-services` and `akt` expose it as `--provider-pq-kex`.
- The Console provider proxy, the TypeScript SDK (`chain-sdk`), and the MCP server MUST run on a Node.js release that bundles OpenSSL 3.5 or later, and MUST raise their `engines` floor to match. In `require` mode they offer only hybrid groups through the `ecdhCurve` option.
- Every client MUST be able to report the negotiated group, so a tenant can confirm what protected a session.

**A.5 Console and AkashML edges.** The teams that operate the public edges for channels 3 and 4 MUST confirm that the TLS terminator offers `X25519MLKEM768` and MUST add an external probe that alerts if it stops. Console SHOULD stop accepting the tenant certificate private key in provider proxy requests once JWT authentication covers every flow that uses it.

**A.6 Discovery.** A provider that runs its gateway in `require` mode, and whose ingress offers `X25519MLKEM768`, MAY advertise the attribute `capabilities/tls/pq-kex: true`. Tenants can select on it in the SDL placement attributes. The attribute is a claim. A client in `require` mode verifies it on every handshake.

**A.7 Measurement.** Console's provider monitoring MUST record the negotiated group for each active provider and publish the share of providers, and of active leases, that negotiate a hybrid group.

**A.8 Regression guard.** The `node`, `provider`, `chain-sdk`, and `console` repositories add a CI check that fails when code sets a TLS group list without a hybrid group or disables hybrid groups through a runtime flag.

**A.9 Rollout.**

1. Ship measurement and `prefer` mode. This changes no behavior.
2. Ship `require` mode as an opt-in for providers and clients, together with the attribute.
3. When at least 95 percent of active leases sit on providers that negotiate a hybrid group, clients default to `require`. An explicit `prefer` remains available for one further release.

### B. Stored secrets

No tenant secret stored by an Akash-operated service may depend on a classical asymmetric key for its confidentiality.

- The key that wraps per-user data keys in AEP-92 MUST be either a symmetric KMS key (AES-256) or a hybrid KEM that includes ML-KEM-768 or stronger.
- If AEP-92 has shipped with a classical asymmetric wrapping key, existing wrapped data keys MUST be re-wrapped. Only the data keys need re-wrapping. The stored secrets do not.
- The client-side seal in AEP-92 is not stored. It MAY stay on a standard JOSE algorithm, because channel 3 protects it in transit.
- Keyring files, key export armor, and encrypted certificate keys already use symmetric ciphers and need no change.

### C. Inventory and signature agility

**C.1 Inventory.** This table is the network's cryptographic inventory for signatures. It is maintained in this AEP until Phase 4 completes.

| Surface | Scheme today | Verified by | Disposition |
| --- | --- | --- | --- |
| Account transactions | secp256k1 (secp256r1, Ed25519, and multisig also accepted) | akashnet-2 ante handler | Phase 2 |
| Validator consensus votes | Ed25519 | CometBFT, the AEP-95 light client, IBC counterparties | Phase 3 |
| Provider API tokens (AEP-64) | ES256K with the account key | Provider gateway | Agile in Phase 1, ML-DSA-65 with Phase 2 |
| `x/cert` client and server certificates | ECDSA P-256 | akashnet-2 and the gateway | Stays classical, superseded by JWT |
| AKT sink light client (AEP-95) | Ed25519 through the Solana precompile | Solana program | Section F |
| Token portal claims (AEP-79) | secp256k1 (ADR-036) | AEP-79 token portal | Section F.5 |
| Solana accounts, multisig, and upgrade authority | Ed25519 | Solana runtime | Phase 4 |
| Oracle price attestations (Wormhole, Pyth) | secp256k1 | CosmWasm contracts | External |
| Release binaries | SHA-256 checksum in the upgrade plan | Cosmovisor and operators | Hash-based. Any detached signing keys are to be added to this table. |

**C.2 Agility requirements.**

- Every signed object that Akash defines MUST carry an algorithm identifier. A verifier MUST select the algorithm from that identifier, check it against a configured allow-list, and reject anything else.
- AEP-64 is amended so that the provider gateway accepts the JWT algorithms on its allow-list instead of ES256K alone. The allow-list starts as `ES256K`. `ML-DSA-65`, as registered by [RFC 9964](https://www.rfc-editor.org/info/rfc9964), is added with Phase 2.
- An ML-DSA-65 signature is 3,309 bytes, which is about 4.4 KB in a token. Gateways, proxies, and ingress controllers on the provider API path MUST accept an `Authorization` header of at least 8 KiB.
- No new message, account, or registry field may assume a 64 or 65 byte signature or a 32 or 33 byte public key.
- The Solana registries in AEP-79 that record a signing key with an algorithm field MUST reserve an identifier for ML-DSA-65.

### D. Accounts on akashnet-2

**D.1 Key type.** akashnet-2 accepts `ml_dsa_65` account keys as implemented upstream in Cosmos SDK v0.55: ML-DSA-65 in pure mode, a 1,952 byte public key, a 3,309 byte signature, and a verification gas cost set by the `SigVerifyCostMlDsa65` parameter. Legacy multisig keys MAY contain ML-DSA-65 members.

**D.2 Delivery route.** The direct route is a network upgrade to Cosmos SDK v0.55.x and CometBFT v0.40.x. As of 2026-12-03 that route is blocked: no released wasmd supports SDK v0.55, and ibc-go supports it only in release candidates.

- If final wasmd and ibc-go releases for SDK v0.55 exist by 2027-01-15, Phase 2 takes the direct route. This also delivers the validator mechanism of Section E.
- Otherwise Phase 2 backports the upstream `ml_dsa_65` account key type, its codec registration, and its ante handler gas cost to the Akash SDK fork on the v0.53 line. Account signatures are verified by the SDK alone, so this needs no CometBFT change. The backport MUST be byte-compatible with upstream, so that the later move to v0.55 removes the patch without a state migration. The size of this backport has not been measured, and measuring it is the first task of Phase 2.

**D.3 In-place rotation.** Upstream offers no way to change an account's key, so moving to ML-DSA upstream means a new address. On Akash that would strand deployments, leases, escrow, provider records, audited attributes, grants, and delegations, all of which are keyed by address. Akash therefore adds a rotation message, following the design of Cosmos SDK ADR-034 (Account Rekeying):

- `MsgRotateAccountKey` carries the new public key and a proof-of-possession signature made by the new key over the chain ID, the address, and the account sequence. The transaction is signed by the account's current key.
- The new key MUST be an `ml_dsa_65` key, or a multisig key in which the number of members that are not ML-DSA-65 is lower than the threshold. Rotation back to a classical key is rejected.
- After rotation the account's address is unchanged. The ante handler verifies signatures against the stored key and no longer requires that the key hash to the address.
- Rotation is available to base accounts, vesting accounts, and multisig accounts. Module accounts have no key and are unaffected.

**D.4 Keys and custody.**

- ML-DSA keys MUST be generated from a fresh mnemonic. Upstream derives the ML-DSA seed along the same path as the classical key, and open upstream issues track that weakness.
- No hardware wallet, browser wallet, or CosmJS release supports ML-DSA today. At launch, self-custody users rotate through the CLI.
- Holders who rely on a hardware wallet SHOULD rotate to a two-of-two multisig of the hardware-held secp256k1 key and a software-held ML-DSA-65 key. This keeps hardware protection against ordinary theft and adds post-quantum protection.
- Console rotates managed wallets on the server side without user action. This covers every Console user who has not connected a wallet of their own.

**D.5 Transaction size.** A transaction signed with ML-DSA-65 is about 5.2 KB larger when it includes the public key, which is roughly 50,000 additional gas at the default cost per byte. CLI and Console gas estimation MUST account for this, and upstream has an open fix for simulated signature size.

**D.6 Dependent services.** Provider gateways MUST run a build that knows the `ml_dsa_65` key type before Phase 2 activates, or they cannot verify a token signed by a rotated account. Indexers, explorers, and Console MUST parse the new key type.

### E. Validators on akashnet-2

**E.1 Mechanism.** Validators rotate with `MsgRotateConsPubKey` from Cosmos SDK v0.55, after governance adds `ml_dsa_65` to the `validator.pub_key_types` consensus parameter of CometBFT v0.40. Both ship upstream. Akash adds no consensus cryptography of its own.

**E.2 Gates.** The parameter MUST NOT change until all four hold:

1. **Dependencies.** akashnet-2 runs SDK v0.55.x and CometBFT v0.40.x.
2. **The AKT sink.** The AEP-95 light client is replaced or redesigned as described in F.1.
3. **IBC.** Every counterparty with an open channel to akashnet-2 runs a CometBFT version that verifies ML-DSA-65 headers. A counterparty that cannot verify them stops updating its Akash client, and the client then expires.
4. **Signers.** The remote signers that validators use are confirmed to sign ML-DSA-65 with their production key storage.

**E.3 Why a partial rotation is not possible.** The AEP-95 light client accepts a header only with Ed25519 signatures from more than two thirds of voting power. Consensus is safe against forged Ed25519 keys only when at least one third of voting power has moved to ML-DSA. Both cannot hold at once, so the sink must change before validators rotate.

**E.4 Cost.** With a 100-validator active set, commit signatures grow from about 6 KB to about 331 KB per block. At a six-second block interval that is about 4.8 GB per day of commit data for nodes that do not prune.

**E.5 Timing.** AEP-79 allows no state-layout-affecting upgrade of akashnet-2 between its gate G2 and the halt. The SDK v0.55 upgrade that Phase 3 depends on MUST land before G2.

### F. Solana and the AKT sink

**F.1 The sink.** Solana offers no native ML-DSA verification today, so the AEP-95 light client cannot follow validators that rotate. A revision to AEP-95 chooses between two designs:

- **Attestation keys.** Each validator registers a separate Ed25519 key on akashnet-2 and signs the height and app hash of each block with it. The Solana program verifies those attestations in place of commit signatures. Consensus becomes post-quantum. The sink's mint authorization stays classical until Phase 4, and its exposure to forged attestations is bounded by the transfer caps and the freeze behavior that AEP-95 already defines.
- **Verification in the program.** The Solana program verifies ML-DSA-65 commit signatures itself, which would make the sink post-quantum as well. The compute cost has not been measured and may not fit Solana's transaction limits.

**F.2 Upgradability.** Any Akash program on Solana that verifies a signature, pins a light client, or records a signing key MUST stay upgradable under the timelocked multisig until a post-quantum path exists for it. The immutability roadmap in AEP-79 MUST exclude those programs until then.

**F.3 Identifiers.** See C.2.

**F.4 Adoption.** When Solana mainnet activates a post-quantum signature that accounts or programs can use, a follow-on AEP MUST be published within 90 days. It covers the multisig and upgrade authority keys, the sink's verification, provider signing keys, and tenant tokens.

**F.5 Leaving akashnet-2.** An account that has rotated signs `MsgSink` with its ML-DSA key, so its exit to Solana is protected for as long as akashnet-2 produces blocks. For claims after the halt, the leading candidate in AEP-79 (its open question Q-47) authorizes a claim with the account's secp256k1 signature, which is classical. AEP-79 SHOULD let an account bind its Solana destination on akashnet-2 before the halt, so that a later claim for that account pays only that destination and needs no classical signature.

### G. Milestones for Phases 1 and 2

| Milestone | Date | Content |
| --- | --- | --- |
| M1 | 2027-01-15 | Measurement and `prefer` mode shipped (A.3, A.4, A.7). AEP-92 wrapping key decided (B). Delivery route for accounts decided (D.2). |
| M2 | 2027-02-15 | `require` mode, the provider attribute, and the CI guard shipped (A.6, A.8). Account keys and rotation running on a public testnet (D). AEP-64 amended (C.2). |
| M3 | 2027-03-31 | Clients default to `require` (A.9). Stored secrets re-wrapped (B). akashnet-2 upgrade with Section D live. AEP-79 and AEP-95 revisions for Section F opened. |

## Rationale

**Confidentiality first.** Recorded traffic is the only exposure that grows every day and cannot be repaired afterwards. It is also the work Akash can finish alone, without a network upgrade, because the TLS libraries already ship the hybrid groups.

**Hybrid, not pure ML-KEM.** A hybrid group stays secret if either component holds, which protects against an undiscovered flaw in a young algorithm or implementation. It is also what Go, OpenSSL 3.5, and browsers negotiate by default, so it is the fastest route. NIST accepts hybrids in which one component is approved, and ANSSI and BSI recommend them during the transition.

**ML-KEM-768 and ML-DSA-65, not the CNSA 2.0 levels.** The NSA's suite for National Security Systems specifies ML-KEM-1024 and ML-DSA-87. This AEP uses the category 3 parameter sets because they are what the TLS ecosystem and upstream Cosmos SDK ship, and NIST recommends ML-KEM-768 as the default. Providers that serve customers with CNSA requirements can offer `SecP384r1MLKEM1024`, which is in the PQ group set. There is no upstream ML-DSA-87 key type, and adding one would mean carrying consensus cryptography that nobody else maintains.

**Accounts before validators.** Account keys can move without touching the sink or IBC, and they protect funds directly. Validator keys are blocked by the two gates Akash does not control alone, so they follow.

**In-place rotation, not new addresses.** A new address is acceptable on a chain where an account is only a balance. On Akash the address owns leases, provider identity, audits, and stake, and recreating those is costly enough that most holders would not migrate.

**Upstream cryptography only.** Every post-quantum primitive in this AEP comes from the Go standard library, the TLS stack, or upstream Cosmos SDK and CometBFT. The one piece of new consensus logic is the rotation message, which changes which key the ante handler checks and adds no cryptography.

**Why not replace the CometBFT handshake.** The peer-to-peer and remote signer links carry data that is public within seconds. Replacing the handshake would be a protocol change across every node for no confidentiality gain, on a network that is scheduled to retire.

**Why not post-quantum `x/cert` certificates.** Certificates authenticate, and authentication cannot be attacked retroactively. JWT already replaces mTLS as the primary method, tokens become ML-DSA-signed as soon as the account key is, and `x/cert` is not ported to Solana.

## Backward Compatibility

- `prefer` mode changes nothing for existing clients and providers.
- `require` mode rejects peers that cannot negotiate a hybrid group. This includes Go clients built before Go 1.24 and Node.js clients on OpenSSL older than 3.5.
- A hybrid ClientHello spans two TCP segments. Middleboxes that inspect only the first segment can break the handshake, which is one reason the gateway ports stay TCP passthrough.
- Phase 2 is a consensus-breaking network upgrade. Accounts that do not rotate keep working unchanged.
- Rotated accounts cannot be used from wallets, SDKs, or indexers that do not know the `ml_dsa_65` key type.
- Phase 3 increases block size and requires IBC counterparties to have upgraded.

## Test Cases

1. A Go client in `require` mode connects to a server that offers only X25519. The handshake fails and no HTTP request bytes are sent.
2. A gateway in `require` mode receives a classical-only client. The handshake fails and the rejection is counted.
3. A gateway in `prefer` mode receives a hybrid client. `ConnectionState.CurveID` equals 4588 and the counter for that group increments.
4. The Console provider proxy on its pinned Node.js image negotiates `X25519MLKEM768` with a gateway.
5. `openssl s_client -groups X25519MLKEM768` succeeds against a `require` gateway, and `-groups X25519` fails.
6. The CI guard fails a change that sets a TLS group list without a hybrid group.
7. A gateway rejects a token whose algorithm is not on its allow-list, and accepts a valid token in an 8 KiB header.
8. Every wrapped data key in Console names a wrapping algorithm on the allowed list from Section B.
9. An account rotates to ML-DSA-65. Its address, deployments, leases, delegations, and grants are unchanged, a transaction signed with the old key is rejected, and one signed with the new key is accepted.
10. A rotation to a classical key, or to a multisig that can reach its threshold without an ML-DSA-65 member, is rejected.
11. A rotated account signs `MsgSink` and a provider API token, and both are accepted.
12. The upstream FIPS 204 test vectors pass against the key type as built into the Akash SDK fork.

## Implementations

| Repository | Work |
| --- | --- |
| `akash-network/provider` | Gateway key exchange mode, handshake metric, JWT algorithm allow-list, header size |
| `akash-network/chain-sdk` (`pkg.akt.dev/go` and TypeScript) | Client key exchange mode, negotiated group reporting, Node.js floor, `MsgRotateAccountKey` types |
| `akash-network/console` | Provider proxy `require` mode, edge probe, provider measurement, AEP-92 wrapping key, managed wallet rotation |
| `akash-network/helm-charts` | Passthrough guarantee for 8443 and 8444, ingress guidance for channel 5 |
| `akash-network/cosmos-sdk` | `ml_dsa_65` account keys (direct or backported), rotation in the ante handler |
| `akash-network/node` | Network upgrade for Phase 2, CI guard, later the SDK v0.55 and CometBFT v0.40 upgrade for Phase 3 |
| AEP-64, AEP-79, AEP-92, AEP-95 | The amendments named in C.2, B, and F |

## Security Considerations

- **Traffic already recorded stays exposed.** Nothing in this AEP protects sessions that were captured before `require` mode. Tenants SHOULD rotate long-lived secrets that were ever sent to a provider over a classical session.
- **`prefer` mode is not a guarantee.** It protects a session only when both ends happen to support a hybrid group. Only `require` gives a tenant something to rely on.
- **Authentication of TLS endpoints stays classical.** An attacker with a quantum computer could impersonate a gateway in a live session. That attack cannot be mounted retroactively, and it closes when certificate issuers and Solana offer post-quantum signatures.
- **Accounts that never rotate stay exposed.** Any account that has signed a transaction has published its public key. Rotation is voluntary, so Console and the CLI SHOULD prompt for it and the share of rotated stake and balances SHOULD be published.
- **Rotation is a new way to lose an account.** A stolen classical key can rotate the account to the thief's key. This grants nothing a stolen key does not already grant, but it makes the loss permanent. The proof of possession prevents rotation to a key nobody holds.
- **First-use exposure.** An account whose public key was never published reveals it in its rotation transaction. The window is the time that transaction waits for inclusion.
- **Validators and the sink stay classical until Phase 3 and Phase 4.** An attacker who can forge Ed25519 signatures from two thirds of voting power could finalize a conflicting block on akashnet-2 or present a forged header to the Solana light client. The sink's loss is bounded by the AEP-95 transfer caps.
- **Off-chain authentication is only as strong as the ledger key behind it.** A post-quantum token key registered on a chain whose accounts are classical can be replaced by whoever forges the account key.
- **Implementation maturity.** ML-KEM and ML-DSA implementations are younger than their classical counterparts. This AEP uses only the implementations in the Go standard library, the platform TLS stack, and upstream Cosmos SDK, and introduces none of its own.

## Open Questions

1. Whether the Phase 3 target of 2027-09-30 is acceptable, given that two of its gates depend on other networks.
2. Which of the two sink designs in F.1 to adopt.
3. Whether Cloud KMS offers a hybrid KEM that fits AEP-92, or whether the wrapping key becomes symmetric.
4. Whether any provider class should be required to offer `SecP384r1MLKEM1024` for CNSA-aligned customers.
5. How rotated keys are represented in the AEP-79 snapshot, if F.5 is adopted.

## References

- [FIPS 203](https://csrc.nist.gov/pubs/fips/203/final), Module-Lattice-Based Key-Encapsulation Mechanism Standard.
- [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final), Module-Lattice-Based Digital Signature Standard.
- [NIST IR 8547](https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf), Transition to Post-Quantum Cryptography Standards.
- [NSA press release](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/), 2 December 2026, and Cybersecurity Advisory [PP-26-4956](https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF), with a [summary by Quantum Computing Report](https://quantumcomputingreport.com/nsa-advises-immediate-acceleration-of-post-quantum-cryptography-transition-ahead-of-2027-cnsa-2-0-procurement-mandate/).
- [RFC 10024](https://www.rfc-editor.org/info/rfc10024), hybrid ECDHE and ML-KEM key agreement for TLS 1.3.
- [RFC 9964](https://www.rfc-editor.org/info/rfc9964), ML-DSA for JOSE and COSE.
- [Cosmos SDK v0.55.1 changelog](https://github.com/cosmos/cosmos-sdk/blob/v0.55.1/CHANGELOG.md) and [CometBFT v0.40.0 changelog](https://github.com/cometbft/cometbft/blob/v0.40.0/CHANGELOG.md).
- [Cosmos SDK ADR-034](https://github.com/cosmos/cosmos-sdk/blob/main/docs/architecture/adr-034-account-rekeying.md), Account Rekeying.
- [AEP-64](../aep-64), [AEP-79](../aep-79), [AEP-92](../aep-92), [AEP-95](../aep-95).

## Copyright

All content herein is licensed under [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0).
