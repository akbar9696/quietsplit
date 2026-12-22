# QuietSplit

**Private splits & creator payouts, explained in 60 seconds.**
Built for the BNB Chain Privacy Hackathon — AnomaPay track (“Onchain Privacy Made Easy”, $10,000 pool).

Your paycheck is public. It doesn't have to be.

## What it does

1. **Split a bill, quietly** — split any total between 2–12 people with exact-cent math, then flip between “Public transfer” and “Shielded (AnomaPay)” to see precisely what each mode reveals: sender, receiver, amount, balance history.
2. **Pay your team in one private batch** — build a payout list (editor, designer, moderator…) and preview it as one atomic multi-receiver shielded transfer, the pattern the Anoma App SDK supports via `addReceiver`.
3. **Privacy-leak check** — a 60-second local self-check that scores common exposure habits and gives concrete fixes.

## Honest status

This is a working **educational prototype in demo mode**: no wallet connection, no real funds, no network calls. It is intentionally honest about that on the page itself.

A live version integrates `@anomaorg/anoma-app-sdk` and needs AnomaPay backend / indexer / Envio access issued by Heliax (per the official “Build a Simple App” docs). The integration plan, exact SDK surfaces, and flow mapping (mint → transfer → burn) are in [`docs/INTEGRATION.md`](docs/INTEGRATION.md).

## Run it

No build step, no dependencies:

```bash
# open index.html directly, or serve statically:
npx serve .
# tests (node >= 18):
npm test
```

## How AnomaPay maps to QuietSplit

| QuietSplit moment | AnomaPay operation | What stays private |
|---|---|---|
| Friend pays their share | Shielded transfer to a Pay Address | Amount + parties on-chain |
| Creator pays 3 collaborators | Multi-receiver atomic transfer | Each amount + the whole price list |
| Cashing out to an exchange | Burn (unshield) to an EVM wallet | Everything before the exit |

Per Anoma docs, a shielded transfer moves value from the sender's private resource to a new resource encrypted to the receiver; neither the amount nor the parties are visible on-chain.

## Why this fits the track

The AnomaPay brief asks for projects that make onchain privacy easier to use **or understand**, explicitly welcoming technical, LLM-assisted and non-code entries, with examples including splitting bills, private payouts for creators/communities, simplified onboarding, and educational tools. QuietSplit is all four in one page a non-crypto friend can understand in a minute.

## License

MIT
