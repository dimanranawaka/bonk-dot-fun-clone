# Independent program verification · 12 December 2026

The local test build used Anchor 0.32.1, the committed Cargo lockfile, Anza platform-tools 1.58, Python solders 0.29.0 and the [browser instruction encoder](../launchpad/src/curve.ts). The local VM binary SHA-256 was `d789dbbc5a93f9f8499b2788f10b2c9b55749ef5b279fe16bb0b3feda9c0aa35`. An owner-specific rebuild has a different hash.

| Public fixture | Finalized read slot | SHA-256 of program bytes |
|---|---:|---|
| [AMM V4](https://solscan.io/account/675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8) | 480625953 | `3bcf0828cf38e5f703adbf31dc1bf81f0a1254dcb176ca950ae52231c20e6d14` |
| [Metaplex](https://solscan.io/account/metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s) | 480625976 | `31f0a627dba051a938de650464e55cc5397a4be0fd496929c1f9cf02fe5e9011` |

The AMM configuration, fee destination and WSOL mint were read at slots 480625989, 480625995 and 480626001. Current public executable bytes can change after upgrades. [Raydium accounts](https://docs.raydium.io/reference/program-addresses) and [AMM V4 instructions](https://docs.raydium.io/products/amm-v4/instructions) specify the pool accounts. No mainnet state was modified.

| Local check | Observed result |
|---|---|
| Native arithmetic | Boundary cases and 10,000 cumulative pricing and round-trip checks passed. |
| Launch | 74,943 CU. Mint and freeze authorities absent after issuance. B initially unchanged, recorded unverified in metadata. |
| Trading | Buy and sell succeeded. Low price ceiling rejected. The final buy closed the curve at exactly 85 SOL excluding fees. |
| Reassignment | Unauthorized operator and substituted payout rejected. The old recipient received its balance before the new assignment. Historical creator unchanged. |
| Graduation | 163,182 CU. Real local AMM executable owned the resulting pool. Verified both vault balances, zero LP holdings and zero LP mint supply after burn. |
| Negative cases | Same-wallet initialization, premature or repeated graduation, trading after completion, substituted AMM program or fee destination, and insufficient sponsor budget rejected. |
| Payout | The new beneficiary received pending rewards after graduation and a separate voluntary reward deposit. |

These are in-memory program observations. No real mint, listing or mainnet transaction signature was produced.

## Relay browser verification

The browser and server use the compiled program above. A clean Chrome session exercised the interface at 320, 390, 751 and 1280 pixels. Run these checks in `launchpad/` with the server running in local mode, Node 24 and Chrome installed.

| Command | Observed result |
|---|---|
| `npm run build` | TypeScript and production browser bundle passed. |
| `npm test` | 17 checks passed, including the exact price curve, signer roles, malformed state and mocked deployment checks. The checks rejected the local ID on mainnet, an unexpected program data address, an incorrect release digest, nonzero padding and a different chain. |
| `npm run check:independent` | The offline browser rejected an excessive fee, cancelled one review, launched, bought and sold, reassigned rewards, graduated, paid out, accepted a voluntary contribution, paid out again and recovered the original A, B, beneficiary and pool after a page reload. External requests were blocked. |
| `npm run check:ui` | The original LaunchLab form, read-only mainnet configuration, metadata export, simulated publishing and RPC controls passed. |

**Attribution remains unverified.** A separate browser fixture intercepted all API requests and checked how a public listing would be presented for A, B and a third address. A different mint was rejected. These synthetic responses provide no evidence of how Pump.fun will classify an independent token. No independent wallet approval, live upload, deployment or live graduation was performed.
