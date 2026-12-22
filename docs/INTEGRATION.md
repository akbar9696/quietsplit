# QuietSplit → AnomaPay live integration plan

Status: **plan, not yet live.** The demo in this repo moves no funds. This document maps each QuietSplit screen to the official Anoma App SDK surfaces so a reviewer can see the path is real and short.

## Prerequisites (from official docs)

- `npm install @anomaorg/anoma-app-sdk wagmi viem`
- Access to AnomaPay backend, indexer and Envio endpoints — “contact Heliax for credentials” (Build a Simple App guide). Without `backendUrl`, shield/send/unshield cannot execute; that is why this submission ships demo mode instead of faking a live integration.

## Flow mapping

### 1. Identity — Pay Address
- Create/restore a private keyring (passkey-based derivation supported by the SDK `keys` module).
- Display the user's **Pay Address** (encodes the four public keys) as the “receive quietly” handle in QuietSplit. Register discovery keys with `IndexerClient` so incoming resources route correctly.

### 2. Shield — mint
- `TransferBuilder.init()` once (loads WASM), create mint resources, user signs a Permit2 authorization, submit via `TransferBackendClient.transfer()`.
- QuietSplit UI: “Move $X into your private balance” before a split or payout batch.

### 3. Split / payout — transfer (multi-receiver)
- Decode each receiver's Pay Address with `decodePayAddress`, `ParametersDraftResolver.addReceiver(...)` once per person, `PayloadBuilder` signs, backend generates the ZK proof per resource pair and submits.
- QuietSplit UI: the batch preview in this demo is exactly the receiver list passed to `addReceiver`. Change-back resources are created automatically when a resource exceeds the amount.
- UX detail from docs: estimate fee with `backend.estimateFee(...)` and proving time (~20s per resource pair) before asking the user to confirm — show both in the confirm sheet so privacy never feels like a hang.

### 4. Unshield — burn
- Withdraw to any EVM wallet when the user wants public money (exchange deposit, rent in fiat off-ramp, etc.).

## Safety / honesty rules for the live version

- Never ask for seed phrases; keyring stays client-side.
- Show fee + ETA before signing; abort if fee exceeds a user-set cap.
- Label demo vs live state in the UI at all times; no simulated “success” screens for real transactions.
- Privacy copy must not overclaim: shielding hides amount/parties on-chain per Anoma docs; deposit and withdrawal edges are still public EVM events, and the proving backend sees payment details it proves. Say so in-app.

## Sources

- BNB Chain hackathon announcement (track brief, dates, 4 submission links)
- HackQuest BNB Privacy Hackathon page (submission requirements)
- Anoma docs: SDK overview, Transfers, Build a Simple App
- Full URLs are recorded in the submission research note accompanying this repo.
