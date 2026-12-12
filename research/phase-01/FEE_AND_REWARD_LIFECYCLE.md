# Fee and reward lifecycle

Fees in this system have several recipients and several units. A bonding-curve trade fee, CPMM creator fee, the proceeds of a locked LP position, a payment from the BONKfun reward program and a discretionary buyback are separate amounts. The evidence ledger preserves raw balances so that each one can be reconciled by mint, pool and transaction slot. [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) [CTO case evidence](CTO_EVIDENCE.json) [Raydium creator fees](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/user-flows/how-creator-fees-work.mdx)

## Ordinary token

```mermaid
flowchart TD
  A["Mint and pool initialization • rent plus transaction fee"] --> B["Curve trade • trader pays in the appropriate asset"]
  B --> Q["Base and quote vaults • update real reserves"]
  B --> P["Protocol fee accrual • protocol collection authority"]
  B --> F["Platform fee • pool or platform/quote vault by release"]
  B --> C["If configured • creator/quote vault"]
  C --> CW["Eligible creator signs curve claim"]
  F --> PW["Platform fee wallet claims"]
  Q --> M["Raise completes • authorized migration"]
  M --> CP["CPMM market • pool-specific config and creator"]
  M --> LP["Burned or locked LP • Fee Key for eligible locked position"]
  CP --> CF["CPMM creator-fee accrual in pool vaults"]
  CP --> T["LP trading fees, protocol and fund accounting"]
  T --> LP
  CF --> CR["CPMM creator or configured distributor"]
  LP --> CR
  CR --> R["If BONKfun distribution applies • collection then creator, platform or reserve legs"]
```

## Token with an approved delegated payout

```mermaid
flowchart TD
  P["Launch record • original creator, immutable transaction"] --> N["Curve creator vault where configured"]
  N --> O["Original creator native claim path"]
  P --> G["Graduated Raydium market"]
  G --> L["LP lock fee entitlement or CPMM creator entitlement"]
  Review["Community request and operator decision"] --> S["Signed assignment in BR336"]
  S --> D["Per-pool reward record • delegate B"]
  L --> E["Reward collection • distinct executor can pay"]
  D --> E
  E --> B["Community beneficiary B • observed credits"]
  E --> X["Other settlement legs • by policy and cohort"]
  E --> Tot["Update claim counters"]
```

The second diagram combines observed program relationships and policy-dependent branches. BUNKS supports the delegated payment branch. The evidence does not establish both branches paying both recipients on every token or in the same transaction. [CTO case evidence](CTO_EVIDENCE.json) [BUNKS assignment transaction](https://solscan.io/tx/HYT2uErMx9QMyHJaC2bkWMPCsTTBxXhwkWVRrGAbL8MgAwTPWTouCw4UgU8wQFSQRUUQt5UFh4FvSTheZSyVh2u) [August BONKfun announcement](https://api.fxtwitter.com/status/1958255422974124232)

| Lifecycle step | Accrual, authority and measurement |
|---|---|
| 1. Create | **CONFIRMED ON-CHAIN**. The payer funds transaction fees and new state. Check separate ATA/metadata/mint/pool rent, priority fees and optional initial buy. A transaction’s `meta.fee` does not contain every transfer. [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) |
| 2. Trade on curve | **CONFIRMED BY SDK SOURCE**. Exact-in/out buys and sells use the selected curve, asset decimals, integer rounding and optional Token-2022 transfer-fee adjustment. The economic rates derive from the applicable config. [SDK curve math](https://github.com/raydium-io/raydium-sdk-V2/blob/e7e5cabe9e3befbb80f96bb36f0a54f445dba029/src/raydium/launchpad/curve/constantProductCurve.ts) [SDK instruction source](https://github.com/raydium-io/raydium-sdk-V2/blob/e7e5cabe9e3befbb80f96bb36f0a54f445dba029/src/raydium/launchpad/instrument.ts) |
| 3. Raydium protocol | **CONFIRMED ON-CHAIN**. The sampled global configs have `trade_fee_rate = 2500` (0.25%). Protocol ownership, fee collection and migration-fee authority are separate. Read protocol accrual state and the dedicated instruction. [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) [December LaunchLab IDL](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/public/idl/launchlab/2026-12-07/raydium_launchpad.json) |
| 4. Platform | **CONFIRMED ON-CHAIN**. `fee_rate` is set per platform; `platform_fee_wallet` is the claim destination/authorized role. Older per-pool accounting and vault-based claim instructions coexist in the interface. Modern vaults aggregate by platform and quote. [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) [platform config reference](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/products/launchlab/platform-config.mdx) [December rollout](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/reference/changelog/2026-12-07-launchlab-fee-vault-migration.mdx) |
| 5. Creator on curve | **CONFIRMED ON-CHAIN** for the four present platform rates. FfYek and BuM6 currently set zero; 82NM sets 500 per million, or 0.05%. Creator/quote vaults aggregate applicable accruals across launches. The creator signs `claim_creator_fee`. One aggregate claim need not identify how much each mint generated. [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) [December LaunchLab IDL](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/public/idl/launchlab/2026-12-07/raydium_launchpad.json) |
| 6. Graduate | **CONFIRMED BY OFFICIAL SOURCE**. The raise reaches the pool-specific completion condition. Migration is a separate transaction. A migration fee, if configured, is independent of curve trading fees. [protocol reference](RAYDIUM_LAUNCHLAB_DEEP_ANALYSIS.md) [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) |
| 7. Migrate liquidity | **CONFIRMED ON-CHAIN**. Historic receipts bind the LaunchLab pool to a destination CPMM, config, LP mint and lock program. Liquidity can be burned and/or locked according to the effective scales. Read the actual receipt; platform config can change over time. [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) [August migration change](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/reference/changelog/2026-08-17-launchlab-cpmm-only-platform-config.mdx) |
| 8. Trade after migration | **CONFIRMED BY OFFICIAL SOURCE**. CPMM has a configured swap fee and optional creator fee and collection side. `pool_creator`, `enable_creator_fee`, fee-side settings, pool accumulators and `AmmConfig` determine entitlement. Protocol and fund shares of trading fees are portions of that fee, not percentages of gross volume to add twice. [October CPMM IDL](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/public/idl/cpmm/2026-10-30/raydium_cp_swap.json) [CPMM config API](https://api-v3.raydium.io/main/cpmm-config) |
| 9. Collect LP fees | **SUPPORTED BY TRANSACTION EVIDENCE**. BUNKS/MOMO examples contain LP-lock `CollectCpFees` and CPMM `Withdraw`. Locked position rights are represented by a Fee Key; actual authority depends on ownership/lock configuration. A burned LP share has no fee-key owner who can withdraw it. [CTO case evidence](CTO_EVIDENCE.json) [August migration change](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/reference/changelog/2026-08-17-launchlab-cpmm-only-platform-config.mdx) |
| 10. Distribute creator rewards | **SUPPORTED BY TRANSACTION EVIDENCE**. Bepe’s captured receipt used CPMM `CollectCreatorFee` and credited the original wallet 6,456,343 net lamports. A separate transaction payer initiated settlement. Direct SDK creator vault claims and BONKfun program collections are distinct routes. [CTO case evidence](CTO_EVIDENCE.json) [October CPMM IDL](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/public/idl/cpmm/2026-10-30/raydium_cp_swap.json) |
| 11. Distribute community rewards | **SUPPORTED BY TRANSACTION EVIDENCE**. Following BUNKS’s signed assignment, the next collection paid the new wallet in SOL and base tokens. A positive net balance is more informative than a UI estimate. Old accrual ownership or retroactive claims cannot be inferred from an assignment alone. [first BUNKS payout after assignment](https://solscan.io/tx/bwgjNxC9cf38wLDpJM7kibyVPKKMQnAJ5f8pz7TGHTbMNzQJ56wkErhL26R4D4RB9iEpUuu9rbpEj2twktMay5y) [CTO case evidence](CTO_EVIDENCE.json) |

## CPMM and allocation changes

**CONFIRMED BY OFFICIAL SOURCE**. `platform_cp_creator` makes a selected address the creator of a newly migrated CPMM under applicable rules. The destination’s creator trading-fee right is independent of owning LP or its Fee Key. The later CPMM `collect_creator_fee_permissionless` path separates payer from destination. A `CreatorFeeShare` override for (creator, AMM config) controls the protocol’s share of the creator fee. The sampled configs’ default rate is 50,000 per million of the *creator fee* (5%). This mechanism does not specify a list of community beneficiaries. [October CPMM IDL](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/public/idl/cpmm/2026-10-30/raydium_cp_swap.json) [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) [platform config reference](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/products/launchlab/platform-config.mdx)

**CONFIRMED BY OFFICIAL SOURCE**. Pre-August migrations could create separate creator/platform LP entitlements. Under the August 2026 update the combined lock shares go to the platform’s Fee Key for applicable new migrations. December introduces prefixed vault PDAs alongside legacy vaults during the announced transition. Historical entitlements need their original pool, vault seeds, Fee Key and release semantics. [August migration change](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/reference/changelog/2026-08-17-launchlab-cpmm-only-platform-config.mdx) [December rollout](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/reference/changelog/2026-12-07-launchlab-fee-vault-migration.mdx) [SDK PDA derivations](https://github.com/raydium-io/raydium-sdk-V2/blob/e7e5cabe9e3befbb80f96bb36f0a54f445dba029/src/raydium/launchpad/pda.ts)

## BONKfun policies in chronological order

| Cohort and date | Statement and limits |
|---|---|
| June 4, 2025 | **CONFIRMED BY OFFICIAL SOURCE**. The operator estimated $5,250 per $10m volume, described daily evaluation around $70k market cap, possible replacement of the deployer by the CTO team for eligible new pairs and a separate 400 SOL initiative. These were rules and estimates for that announcement. [June operator announcement](https://api.fxtwitter.com/status/1930287391584965098) |
| August 20, 2025 | **CONFIRMED BY OFFICIAL SOURCE**. BONKfun announced original-creator and CTO rewards could coexist, with up to 0.10% of swaps. The expanded announcement reports 0.05% for the original creator at the stated $10m volume and up to 0.10% absent a CTO in the specified meme setup. A universal two-wallet payout formula, enforcement date per mint and fee-base reconciliation remain **UNCONFIRMED**. [August BONKfun announcement](https://api.fxtwitter.com/status/1958255422974124232) [archived thread with rates](https://instalker.org/bonk_fun/status/1958255422974124232) |
| January–February 2026 | **CONFIRMED BY OFFICIAL SOURCE** for the attributed statements. The operator described Classic as having no creator fee or CTO route, new bonded Bonkers as paying creators/CTOs in USD1 only, and existing pairs as grandfathered. February’s new Bonkers policy directed 100% of a 0.5% creator fee to buybacks and the reserve. A follow-up described strategic use of bought-back tokens. This is cohort-specific. [operator’s Classic and Bonkers statement](https://w.twstalker.com/_shifti_) [February BONKfun announcement](https://api.fxtwitter.com/status/2020951315925565924) [reserve follow-up](https://api.fxtwitter.com/status/2022003421625331995) |
| September–December 2026 | **SUPPORTED BY TRANSACTION EVIDENCE**. Late receipts for MOMO, Valentine and Ani log `c bps: 7150` and `p bps: 2850` and show delegate credits. Bepe’s different path logs 3300/6700. These are settlement splits over a distributable amount after preceding steps; they cannot be multiplied by total exchange volume without a fee and asset reconciliation. [CTO case evidence](CTO_EVIDENCE.json) |

**UNCONFIRMED**. The universal effective schedule, unobserved policy switches, precise internal ledger for buybacks and proof of simultaneous original-plus-community payouts for every advertised generation are open. A new experiment should identify one mint, one policy cohort, one curve-derived original-creator accrual and a separate community payout, and reconcile them without counting LP proceeds twice. [open questions](UNRESOLVED_QUESTIONS.md) [case studies](CTO_REAL_WORLD_TRANSACTION_ANALYSIS.md)

## A USD1 case linking the two fee paths

**SUPPORTED BY TRANSACTION EVIDENCE**. Friendly Takeover (FTO, mint `CgryN6PvwKpzXH2NULHYDeLdWvnfcULsa9zRnAzsbonk`) launched February 27, 2026 under 82NM. The launch/initial-trade transaction increased the original creator’s legacy USD1 fee vault from 987,539 to 1,108,388 raw units. The increase was 120,849 raw units, or 0.120849 USD1. This vault is keyed by creator and quote. The launch provides transaction-specific accrual evidence; it does not establish a personal withdrawal. [Launch with vault balance delta](https://solscan.io/tx/B3E9hTQUaQyCF3aRkLsV6JrWNQ2TLexYwYeXbFaVB8kKgCSjc4v8tB7ANSVjjDUR22FqUjrAjtyEwT9DtgfDA2p)

**CONFIRMED ON-CHAIN**. At 20:50:08 UTC a signed BR336 instruction assigned `GFBr2Gcn185ApwYmMA4eYwegd7sS9ogcHo1r5wTNXDqk`. The preceding reward receipt credited the original wallet 0.410920 USD1. The following receipt credited the delegate 0.294845 USD1. Across 98 successful reward-address transactions, 64 credited the delegate in USD1. None credited both the original and delegate in USD1 in the same receipt. This February tech-platform example documents concurrent economic roles over a token’s life; it does not settle the August 2025 meme-config promise or prove a social CTO for FTO. [Previous receipt](https://solscan.io/tx/5AgDH7GjWq8C7A8sCk1iXi2BHcQtvXYGXV5LEmFndBc8MGyjovxSTksibQMdELkkUi64oLJic29JiXGgLes7NSkZ) · [Set delegate](https://solscan.io/tx/4Umnzx36HSMJcasmQxbGfsxiaKjU1Ntzf6f5pnnPAjAmULeJbtUtCnVAPtSfTuysJ7itruc5mFR9i8EGC5dFmEoG) · [Next credit](https://solscan.io/tx/bv4naWxmW43U3Rd71Sgxi9LX7NF1xyyDdG5V9aMoQJmT8MX9VrCHnXanHMWERj4DWT6rmAZxUxPzZC11xKkPPfn) · [Full USD1 ledger](CTO_EVIDENCE.json)

## Barron fee reconciliation

**CONFIRMED ON-CHAIN.** [The Barron audit](PRE_GRADUATION_CTO_BARRON_ANALYSIS.md) adds a legacy AMM V4 case. After 557 trades and the migration transfer, 4.538417160 WSOL remained. Platform and protocol claims account for that exact amount. The sole trade including the old creator vault credited it zero. The migration burned its issued LP. A separate Meteora position generated a 0.083361216 WSOL claim by its owner. Classify it by the position, pool and funding source. [Full ledger](ONCHAIN_EVIDENCE.json)
