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

## Mainnet release preparation · 12 December 2026

The release build uses a wallet-derived public ID, size optimization, symbol stripping and no instruction-name logging. The dependency `crypto-common` retains optimization level 3 to avoid SBF stack diagnostics. The reference build for the offline loader fixture had 307,368 bytes and SHA-256 `73b194d8b15938075ec9e476a0b1f8f4428f7d46e3e36586035e517345d4c33b`. This public test ID and hash are not an owner deployment. Actual production builds are bound to the selected payer.

| Mainnet read or test | Result |
|---|---|
| Original size, slot 480637792 | 473,512 bytes. Program and data rent totaled 1.220161175 SOL. |
| Optimized size, slot 480639068 | Mainnet rent reads for 36 and 307,413 bytes returned 422,300 and 791,918,075 lamports. The temporary 307,405-byte account requires 791,897,475 lamports, reused at deployment. |
| Reference estimate | 314 writes of up to 980 bytes, one setup and one deployment. At 5,000 lamports per signature the estimate is 0.793920375 SOL including rent. No retries or priority fee included. |
| Offline loader and runtime | Unsigned loader simulation recovered the buffer, uploaded every chunk, deployed exact code and verified the expected authority and total debit in memory. The optimized build also passed the complete launch, reward and AMM V4 suite. |
| Unsigned mainnet simulation, slot 480641619 | Test01's historical payer lacked sufficient funds for the initial temporary account. System Program rejected instruction zero. No wallet signature or transaction submission. |
| Browser and regression | 22 tests passed. The deployment UI fixture tested insufficient funds, cap rejection, declined approval, resumed writes, recovery and final review at five screen widths. Both existing browser workflows passed. No real wallet signing or paid packet submission was tested. |

The deployment screen uses [mainnet rent reads](https://solana.com/docs/rpc/http/getminimumbalanceforrentexemption) and checks the [base fee](https://solana.com/docs/core/fees) before each approval. An unsigned simulation does not establish live deployment.
