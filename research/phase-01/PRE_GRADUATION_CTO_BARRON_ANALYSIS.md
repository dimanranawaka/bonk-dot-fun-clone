# Barron before graduation

**Phase 1.1 · Q4 · Solana mainnet · 12 December 2026**
All timestamps are UTC. The takeover report is a lead. The public name of the token carries no claim of endorsement or control.

**The two wallets were already different at creation.** The payer signed for the launch and passed a separate, read-only creator account. The creator in the signed message, its creation event and the surviving curve account agree. A later takeover cannot explain that initial difference. A separate reward decision, transfer or enforceable entitlement would be needed to establish Wallet B. [Signed initialization](https://solscan.io/tx/4cWNXRrGPgzNNYJj4z16PLvFBqgWY4fvzWKqM8GF9RtBV1YmZnvXG9EnxcxEqQMw28CtEgCNNemGKbeLFW86Q92d) · [Finalized account bytes and instruction data](ONCHAIN_EVIDENCE.json)

### Decision for Q4

| Question | Result |
|---|---|
| When did it graduate? | **CONFIRMED ON-CHAIN.** Curve complete on 26 July 2025 at 07:07:00 UTC. V4 migration at 07:07:06 UTC. |
| Was a beneficiary assigned or changed? | A distinct creator was declared at launch. A creator-reward entitlement at launch, its initial payee and any later Wallet B are **UNCONFIRMED**. |
| Where did the fees go? | All 557 trades reconcile. Platform and protocol claims consumed the remaining 4.538417160 WSOL after migration. A separate Meteora LP claimed its own fees. |
| Was BR336 involved? | No Barron match in 324 program receipts during the launch window. One receipt positively matches BUNKS. No Barron delegate record surfaced. |
| When was CTO approved? | **UNCONFIRMED.** No dated BONKfun or external decision was verified. The DEX profile order came after graduation. Q4 remains open. |

## 1. Establish the identities first

| Role | Public evidence |
|---|---|
| Asset | Official Barron Trump (Barron), [`A39FA7hysvEcHDRbN712ZzgMeqZ9YMo4124y8Eq9sy37`](https://solscan.io/token/A39FA7hysvEcHDRbN712ZzgMeqZ9YMo4124y8Eq9sy37). SPL Token, six decimals. |
| Active deployment wallet | `3NwWiCzRJHXQhqnZydqwxQvHZh3F2ssbKP19VyjvMeBr`. Fee payer, LaunchLab payer and message signer. The only other signer was the mint. |
| Original LaunchLab creator | `5e2qRc1DNEXmyxP8qwPwJhRWjef7usLyi7v5xjqLr5G7`. Initialize account 1, zero-based. Read-only nonsigner. Its lamports were unchanged at 9,613,917,313. |
| Curve | [`CKe7sttrojKAbdq5oiP6eR57Ce4StT6cH1jqFFvN3ACu`](https://solscan.io/account/CKe7sttrojKAbdq5oiP6eR57Ce4StT6cH1jqFFvN3ACu), LaunchLab pool for Barron and wrapped SOL. |
| Metadata | [Metaplex PDA](https://solscan.io/account/5VFiYxfYZ3JaAPVnWtJoh6N5aqQRVsWiJgbmQRZ3hcKX) records LaunchLab authority `WLHv2UAZm6z4KyaaELi5pjdbJh6RESMva1Rnn8pJVVh` as update authority. This authority minted the initial supply. |
| Graduated market | [`4jHRKc1K6zEym6Vc1meTXyqhtXjXTyQU3ND2duS2xVe4`](https://solscan.io/account/4jHRKc1K6zEym6Vc1meTXyqhtXjXTyQU3ND2duS2xVe4), 752 bytes, owned by AMM V4 `675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8`. The vaults trade this mint against WSOL. |

**CONFIRMED ON-CHAIN.** The outer `initialize` discriminator is `afaf6d1f0d989bed`. The self-CPI carries `PoolCreateEvent` and the creator at byte 48 including the event wrapper. In the 429-byte pool, global config, platform, mint and creator begin at offsets 141, 173, 205 and 333. [25 July SDK instruction](https://github.com/raydium-io/raydium-sdk-V2/blob/4e4699ee9161e615ae5a1a557329a9fbd39d8a71/src/raydium/launchpad/instrument.ts#L24-L115) · [Pool layout](https://github.com/raydium-io/raydium-sdk-V2/blob/4e4699ee9161e615ae5a1a557329a9fbd39d8a71/src/raydium/launchpad/layout.ts)

**SUPPORTED BY TRANSACTION EVIDENCE.** [Solscan](https://solscan.io/token/A39FA7hysvEcHDRbN712ZzgMeqZ9YMo4124y8Eq9sy37) associates creation with the payer. [Raydium](https://launch-mint-v1.raydium.io/get/by/mints?ids=A39FA7hysvEcHDRbN712ZzgMeqZ9YMo4124y8Eq9sy37) and [GeckoTerminal](https://api.geckoterminal.com/api/v2/networks/solana/pools/4jHRKc1K6zEym6Vc1meTXyqhtXjXTyQU3ND2duS2xVe4/info) name the declared creator. The same pair of keys also appears in a [different launch on 28 July](https://solscan.io/tx/2ZM4h4Pb1oEg6zXywQrt9GeYwruoWKA4w4JnCeaQFU8DVe2N1NTk1z8tpG9ibcPLNfECA9wwn14PZU7QHU7Yxx29). These observations establish the roles at initialization. They cannot establish consent, common control, community status or who earned a reward.

## 2. Reconstruct the launch configuration

**CONFIRMED ON-CHAIN.** The launch passed global config `6s1xP3hpbAfFoNtUNF8mfHsjr2Bd97JxFJRWLbL6aHuX` and platform `FfYek5vEz23cMkWsdJwG2oa6EphsvXSHrGpdALN4g6W1`. The [platform registration](https://solscan.io/tx/4Fc2ZZK7sRZ5bBGN9mhxh9Ka9LjsTuS8QmZWUj5MTSxTniGdT8B76w2h6CH376uzsEzgiRuGauJZsGj7yCH1J6Ne) was on 25 April 2025. The administrator’s public history before Barron returned ten signatures, including seven successful receipts from registration onward. Four contain LaunchLab instructions for this platform. The last was an [update on 1 June at 19:43:50](https://solscan.io/tx/8vFdtjyRKounLctgFJFoVZtjRhUCGa9vSw8dY52ZNv72mHDFYt5gQDjFFcRftvf9du8Qyv1UoTJvDCsUXWmqEba), slot 343967625. The register preserves the instruction bytes and intervening changes in `barron.admin_instructions`.

| Parameter | Last observed before launch | Later read at slot 480561000 |
|---|---|---|
| Name and fee wallet | letsbonk.fun · `YvWXoyyRpD5fPVZHZV6SY8NS1nuTFmyewxudD3mwuE3` | Same wallet |
| Platform fee | 10,000 ppm (1%) | 12,500 ppm (1.25%) |
| Platform / creator / burn LP scales | 350,000 / 0 / 650,000 | 1 / 0 / 999,999 |
| LP NFT wallet | `5jFLVBsJ6uVdFd89pqfG9eytCLjtqjwcGwTuwYu5ZKQu` | Same wallet |
| CPMM config | `D4FPEruKEHrG5TenZ2mpDGEfu1iUvTiqBxvpU8HLBvC2` | `GtdipqAcw8eAYxGcANs3vpN7UaN7UH7u89Kd8wPqLThd` |
| Explicit creator fee rate | The 262-byte update ends after its image URI | 0 |

**SUPPORTED BY TRANSACTION EVIDENCE.** The June payload is the last observed update through this administrator. A complete byte snapshot at the launch slot was unavailable. The [first successful buy](https://solscan.io/tx/CdeCwnegWg2DZCyWVjosjw2op7fBV1W936TsdjJHBLCmMnbspC5ZpNwATXcwAMZaNeRE275K9Uot8jFg8Krn1Zk) independently measures the July economics. For 1,000,000,000 raw WSOL input the event records 2,500,000 protocol, 10,000,000 platform and 987,500,000 net curve units. The first buyer, `XXvrUsudyDqoMj2EwoxfLWWmqpnW2jPioKtz3Y1mYWD`, is a third key. Current API configuration would overstate the historical platform rate. The platform's CPMM parameters do not determine the LP disposition of this AMM V4 launch.

## 3. Separate curve completion from graduation

| 26 July 2025 | Slot | Finalized evidence |
|---|---:|---|
| 06:57:15 | 355811365 | [Initialize](https://solscan.io/tx/4cWNXRrGPgzNNYJj4z16PLvFBqgWY4fvzWKqM8GF9RtBV1YmZnvXG9EnxcxEqQMw28CtEgCNNemGKbeLFW86Q92d) creates 1,000,000,000 tokens. The constant-product curve allocates 793,100,000 for sale, targets 85 WSOL and selects AMM migration type 0. No vesting is allocated. |
| 06:57:38 | 355811423 | [First buy](https://solscan.io/tx/CdeCwnegWg2DZCyWVjosjw2op7fBV1W936TsdjJHBLCmMnbspC5ZpNwATXcwAMZaNeRE275K9Uot8jFg8Krn1Zk) leaves the curve in trading status 0. |
| 07:07:00 | 355812842 | [Final buy](https://solscan.io/tx/3MSvugnXz2P6ujNJ8Gc2cXXdyXQE4ugkJPddRfBqmR4hXfJ16h1qnye2VYZsMnLfdj3kdZdXKMRmKXJdwJMpfQKP) advances to status 1 with 793,100,000 sold and 85,000,000,159 raw quote units raised. |
| 07:07:06 | 355812859 | [MigrateToAmm](https://solscan.io/tx/54sFCGQs3G1m1ixXSgeNrwRAyHs7MWytk1htnVrYiGtetH3Lgz5DZr12CBwGG3gD1kYghN5WqvrARxbV2axZkmuz) creates the supplied V4 market. The surviving curve reads status 2. |

**CONFIRMED ON-CHAIN.** The trading window from initialization to the last successful buy lasted 585 seconds. Graduation followed six seconds later. Migration signer `RAYzrepoBdjSFg7MZj2vy4XBSv2azKRXC72ztUMZMJB` moved 206,900,000 Barron and 85.000000159 WSOL into the AMM. It minted and burned all 4,193,625,119,827 issued LP units in the same transaction. [LP mint](https://solscan.io/account/A7DAbVX1EshtQhpefHPJoRoVdnaWzscutphMJwZ258Ve) supply was zero at slot 480561787. The migration establishes no creator-owned LP or Fee Key. The pool’s `open_time` of zero is not a graduation timestamp.

[On-chain register](ONCHAIN_EVIDENCE.json) · [CTO records](CTO_EVIDENCE.json) · [Sources and revisions](SOURCE_REGISTRY.json) · [Q4 and Q7](UNRESOLVED_QUESTIONS.md)

## 4. Where every unit of the curve fees went

**CONFIRMED ON-CHAIN.** The curve history returned 838 signatures through the capture. Of these, 277 failed and 561 succeeded. Every success was expanded through inner instructions. They comprise initialization, 557 trades, migration and two later fee collections. The trades consist of 384 exact-input buys, two exact-output buys and 171 exact-input sells. The 556 earlier trades end in status 0. The last trade ends in status 1. Of the two successful trades in slot 355812842, only transaction index 1400 completes the curve.

| Quote flow | WSOL | Verification |
|---|---:|---|
| Buyers paid into the curve | +225.445716311 | Sum of 386 inputs |
| Sellers received from the curve | −135.907298992 | Sum of 171 outputs |
| Balance at completion | 89.538417319 | [Quote vault](https://solscan.io/account/FpkGoGpV3SBvcgtEpu3WdjtBDQKqAKyiiJn5qV3gMp47) before migration |
| Sent to V4 at migration | −85.000000159 | The actual transfer exceeds the target by 159 raw units |
| Accrued fees remaining | **4.538417160** | Quote vault after migration |
| Platform claim, 27 July 2025 17:57:12 | −3.630733610 | [ClaimPlatformFee](https://solscan.io/tx/4kfpjo5YjZb8bwnBwyscVTmHRQjB4s7LTMTR6XVXFwpc9sK7KPe6SHvXDFCdGgEWwkLKuhzczScFWe8m6VX3Go4d), slot 356127988 |
| Protocol claim, 2 February 2026 14:08:21 | −0.907683550 | [CollectFee](https://solscan.io/tx/eikGycnPitp4S9FAqztD7DZrGG4ubTsGbjvtqbrcwvGrR6LBqBPZtAhkzvTVRZNJiRoM3RgyPHWge32hUAGjoWX), slot 397580444 |
| Remaining WSOL | **0.000000000** | No residual balance or unexplained outflow |

The platform claim credited token account `GqTbm2b7vdNwsysKAeEqUusrySDAwdZtSj1vZ4xzxqie` owned by `YvWXoyyRpD5fPVZHZV6SY8NS1nuTFmyewxudD3mwuE3`. Its balance moved from 6,610,412,407,871 to 6,614,043,141,481 raw WSOL units. The protocol claim credited `GMviEs83DCLtuYeKg3jsoWnmvisAK3cyanoQiHntFdk8` owned by `rayvTLcCMDs7P5tgpuoNA6ZYeLERegeCphdqLSgdKms`. Only the transfer from Barron's quote vault under outer index 3 belongs here. The protocol transaction includes other pools.

**SUPPORTED BY TRANSACTION EVIDENCE.** Each fee total equals the sum of its 557 trade-event entries. The quote reserve, token vaults and actual transfers balance in order after every trade. Neither launch wallet appears in any of these 557 transactions. No successful transaction on this curve changes the creator or pays a separate reward wallet. The two later collections settle protocol and platform fees. A subsequent discretionary transfer from a pooled treasury would require independent attribution. Two later `CollectExcessLamports` receipts touched only the quote vault among the curve accounts, with zero WSOL before and after.

### The creator vault reference 13 seconds before curve completion

**CONFIRMED BY SDK SOURCE.** The [July derivation](https://github.com/raydium-io/raydium-sdk-V2/blob/4e4699ee9161e615ae5a1a557329a9fbd39d8a71/src/raydium/launchpad/pda.ts#L58-L73) uses creator and quote mint as seeds. A second launch with the same creator and quote can share this address. The [later SDK](https://github.com/raydium-io/raydium-sdk-V2/blob/e7e5cabe9e3befbb80f96bb36f0a54f445dba029/src/raydium/launchpad/pda.ts) adds a prefix. Testing only that newer address would miss the most relevant receipt.

**CONFIRMED ON-CHAIN.** A [0.02 WSOL buy at 07:06:47](https://solscan.io/tx/4fxbH8KqdqkM1vVUmJptvKwUrjrSCb5svEp4zhMesRPtDaz6YBoKBUkzEq9B18a8mbnsAGzPdzfiMBbcAyRQK8dW), slot 355812809, was the sole successful curve trade including the two extra vault addresses. Its 18 LaunchLab accounts include the legacy creator vault `GYSwnSYL6BQs6jEkJCyHtR5ZpDZmXXdDGaG18pjMHmPS` and legacy platform vault `AMWjewk8jvQkqyrUv5cowmbQdoS2ChbJopXXPtVqKtch`. Neither had a funded account before or after. The creator address had no SPL balance entry and no token transfer. All 20,000,000 raw WSOL entered the curve quote vault. The event recorded 50,000 protocol and 200,000 platform units and status 0. Supplying an account meta establishes no payment.

A positive control rules out a misleading attribution. The same two launch keys initialized [a different token on 28 July](https://solscan.io/tx/2ZM4h4Pb1oEg6zXywQrt9GeYwruoWKA4w4JnCeaQFU8DVe2N1NTk1z8tpG9ibcPLNfECA9wwn14PZU7QHU7Yxx29), `ik8Fj36mCuHBFpdnEpThi3LjYhAur5iUgzNLxtuCcgo`. On 30 September its pool funded the shared vault in a [first trade](https://solscan.io/tx/3JXWmSuwu9H4E8QXS88LKcGQZgvLYf5DJSyjU3mTgVTxcXRKAFXyekPm195URSWD1yo9N3qqnc2kwBivi75BDNA8) and a [second trade](https://solscan.io/tx/2GMF2rHmvBjejndoJK2toeaKyBqjTsnDyMd7ELCeU4VHqyJCG4rGkteepujhskriVNBBcBHSG6K19scMnZAK4PYv), from 0 to 495,000 and then 983,565 raw WSOL. Neither transaction references Barron. The later vault snapshot contains 983,565 units. No part of that observed balance needs to be attributed to Barron.

## 5. A second pool existed while the curve was open

**CONFIRMED ON-CHAIN.** The mint had 840 signatures before migration. Six successful transactions referenced the mint outside the curve history, including a burn, two transfers, a market setup by the migration signer, and two transactions on [a Meteora DAMM V2 pool](https://solscan.io/account/2jofv9ZWje2v9vWUdhK1BnUK5PabLHtUhunuF3VwbKwD). This smaller market is important because it generated an observable fee for a third party.

| 26 July 2025 | Independent liquidity position |
|---|---|
| 07:06:02 | [A buyer](https://solscan.io/tx/5ebkShWfcPkH9SHiNSN84QDYjMZvA7A1xQ1fsg2THRkR8DMipeVpdPXyZmEASbnMGk31Nx2nKbT1nMmWPbGXnJSn), `GXkmAthsgyzANcE9xEe7YyMJKsic67Ldao4BMpoNAnu7`, paid 0.025 WSOL on the curve and received 78,361.524172 Barron. |
| 07:06:21 | [The same signer opened the pool](https://solscan.io/tx/tP6Hk9phJ8s8LWWAhWpFFk4gzzsMUe77uDN9amv5KJfPZ1jnw2MkgG79T2qq6aJNWAXJny3ooSf2WJkrAbqzvCu), depositing exactly those tokens and 0.025058762 WSOL. It received the position NFT. The surrounding LaunchLab trades still show status 0. |
| 07:07:05 | [A routed trade](https://solscan.io/tx/3LQeTiCq4e83EJ64nj6qWLMvAX1PUXYSo3e2ABVL3jWsVgepYfVQaG48oa65jUUg9AdDPxghPdAo9agTmR9Bb7rg) entered Meteora after the curve closed and one second before V4 migration. The swap event reports 99,900,000 raw WSOL in, 39,960,000 LP fee, 9,990,000 protocol fee and zero referral and partner fees. The router separately transferred 100,000 raw WSOL. |
| 07:47:32 | [The position owner claimed and closed](https://solscan.io/tx/3Up26Z8BftLUiKg1fsuUmUQy6ArZUaJfjwu3rUjLbuSEG8oLfYGdLjCKsoyhDMi1cmABg73ujxDGoPvFDSQxxKg1). `ClaimPositionFee` transferred 0.083361216 WSOL to that owner's account. `RemoveAllLiquidity` separately returned 47,583.370948 Barron and 0.041267416 WSOL. `ClosePosition` burned the NFT. |

**SUPPORTED BY TRANSACTION EVIDENCE.** The position account, its NFT mint and token account each returned just the opening and closing receipts. The owner signed the claim. This is a payment to a liquidity provider who bought tokens and funded an independent pool. Neither launch wallet, BR336, nor the LaunchLab fee vault is the source of that position fee. The claim covers the position's lifetime. Only the much smaller interval before V4 migration is relevant to Q4. [Meteora July IDL](https://github.com/MeteoraAg/damm-v2-sdk/blob/a9958761ed5c2ce29a6d7498c09b85eac5f28353/src/idl/cp_amm.json)

## 6. What the V4 route can pay

**CONFIRMED BY OFFICIAL SOURCE** and **CONFIRMED ON-CHAIN.** The [V4 layout](https://github.com/raydium-io/raydium-sdk-V2/blob/e7e5cabe9e3befbb80f96bb36f0a54f445dba029/src/raydium/liquidity/layout.ts) and [fee specification](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/products/amm-v4/fees.mdx) match the account's swap ratio 25/10,000 and PnL ratio 12/100. On the AMM swap path the nominal 0.25% fee corresponds to 0.22% for liquidity and 0.03% for the protocol, subject to integer rounding and PnL accounting. V4 has no native creator-fee line. Its administrative owner is separate from the token creator.

In [one post-migration V4 swap](https://solscan.io/tx/5E4P3bH81CiPYrjZ7x26QU5UuUeNhiKguFEXPsSeh5LV6B6Qg35M3Q4UhtRGT2biJakjET53WoBMPyDzBXBymUYV) 50,000,000 raw WSOL went in and 319,456,983,442 raw Barron came out. The two pool transfers show no direct creator distribution. Migration burned all LP issued to LaunchLab. There is no evidence of a transferable creator fee right left from that migration. Any independent incentive for this route would need a demonstrated source of funds and an allocation rule. Applying the percentages of a CPMM Fee Key to V4 volume would invent a payment.

### Reproduce the reconciliation

[ONCHAIN_EVIDENCE.json](ONCHAIN_EVIDENCE.json) contains `barron` for creation and `barron_fee_audit` for the trade ledger, gross flows, actual withdrawals, paired vault controls and independent liquidity position. Expand signatures with finalized `getTransaction`, parsed JSON and all inner instructions. Use the complete list of account keys including lookup tables. The trade table records raw integers with the column order above it.

1. Sort by slot and transaction index. Match the 146-byte LaunchLab self-CPI prefix and the pool at offset 16. Decode little-endian protocol and platform amounts at 120 and 128. Preserve the trailing value at 136. Direction and status are at 144 and 145. Later event layouts have different lengths.
2. Link each pair of before and after reserves to the adjacent trade. For each trade the signed quote-vault change equals the real quote change plus protocol and platform fees. Check the opposite movement in the Barron vault. A failed trade contributes no settled amount.
3. Match the migration outflow and both fee transfers to the same source vault. Then isolate other markets by program, pool and position. A token symbol or creator/quote vault alone is insufficient.

## 7. Did BR336 handle Barron?

**SUPPORTED BY TRANSACTION EVIDENCE.** BR336 was active during the launch. Its public history before the migration signature reached below the launch slot in one page. All 324 in-window transactions succeeded, between 07:01:56 and 07:02:39. Each had one `00` instruction with 33 accounts and invoked the CPMM and LP-lock programs. There was no `01` delegate assignment. Across all account keys, including lookup-table keys, **zero** transactions referenced this mint, either launch wallet, the curve, its token vaults, either version of the creator vault, the V4 market, or the secondary pool.

The positive control is unusually direct. At [07:02:02 in that same window](https://solscan.io/tx/8xWq2qoded8kWT6aff8ZzJrN4EwbsQX8L95Lz78ukkvbgdtdg9LLmiFz6tnMgXB7RXKgq41RCEE88FyDbjaS4T8), slot 355812094, BR336 processed **BUNKS**. Its known record, CPMM pool and mint appear together. Original BUNKS creator `9MRo1TPWvYVPKGjPNDgcoKnoHVi1zxo4DLkGTM2fM3we` moved from 123,933,087 to 283,419,043 lamports. The later beneficiary was absent. This ties a genuine collection to its own market during the exact period being tested.

**CONFIRMED ON-CHAIN.** The BR336 program is `BR336QJpcFE9a5DEnMSmjG3kNPzto4fyp32xdjZFAVTx`. Eight finalized `getProgramAccounts` checks at slots 480561227–480562157 returned zero matches for BR336. The queries tested Barron as either mint at offsets 73 and 105, then each of the supplied V4 and LaunchLab pool addresses at offset 41. Each check ran with the 266-byte restriction and without it. The earlier 507-record delegated snapshot also contains no Barron mint or pool. [Client record schema](https://www.letsbonk.fun/assets/CreatorRewardsView-D86QYzpH.js) · [Window receipts, filters and identifiers](CTO_EVIDENCE.json)

These results exclude a BR336 assignment during this observed interval and identify no surviving record under the known layout. They cannot exclude a subsequently closed record, a different record layout, or a transfer from a pooled treasury without a public reference to the mint. We did not classify ordinary swaps, a platform wallet's entire balance or third-party LP income as creator rewards.

## 8. What might have looked like a CTO?

| Observation | Finding |
|---|---|
| A metadata transaction at 07:02:38 | **CONFIRMED ON-CHAIN.** [The receipt](https://solscan.io/tx/3ggms3HwVwa5hRHcAycMuj3aLyY7u9oX64TdagDV7fZVSMj2xFNfMjTF9jV8tzkUPwYowgxoqeWeQpLhGJAbKRBT) contains only Metaplex `Collect`, byte `0x36` (decimal 54), over 27 accounts. It took 10,000,000 lamports from this metadata account. The instruction collected metadata fees. [Pinned Metaplex decoder](https://github.com/metaplex-foundation/mpl-token-metadata/blob/23aee718e723578ee5df411f045184e0ac9a9e63/clients/js/src/generated/instructions/collect.ts) |
| Transfers into the two launch wallets | **CONFIRMED ON-CHAIN.** Between initialization and migration, the creator had six successful one-lamport credits and the payer had one 357-lamport credit. Only System Program transfers appeared in those receipts. No mint or fee-vault linkage was found. [Wallet observations](CTO_EVIDENCE.json) |
| External profile | **CONFIRMED BY OFFICIAL SOURCE** for the [DEX Screener order](https://api.dexscreener.com/orders/v1/solana/A39FA7hysvEcHDRbN712ZzgMeqZ9YMo4124y8Eq9sy37). The sole approved `tokenProfile` payment was 07:12:14.875 UTC on 26 July, 308.875 seconds after migration. There was no `communityTakeover` order in this response. Payment time gives no approval time. |
| Public announcement | **UNCONFIRMED.** The [launch metadata](https://moccasin-permanent-landfowl-572.mypinata.cloud/ipfs/bafkreiatzmfapxjrmvscqk2z6sxfmqubygojn3wnvtanxlkeribd4a4qxi) names letsbonk.fun. The [archived site asset from 27 July](https://web.archive.org/web/20250727080506id_/https://officialbarrontrump.us/assets/index-CgczcDYy.js) contains the exact mint. Neither supplied a dated takeover or beneficiary designation. The later domain content points to a different mint. |
| BONKfun, GMGN or another tracker | **UNCONFIRMED.** Exact-address and title/date searches, including indexed X and Telegram posts, surfaced no attributable designation. The [pair response](https://api.dexscreener.com/token-pairs/v1/solana/A39FA7hysvEcHDRbN712ZzgMeqZ9YMo4124y8Eq9sy37) supplied no social handles. The [public GMGN page](https://gmgn.ai/sol/token/A39FA7hysvEcHDRbN712ZzgMeqZ9YMo4124y8Eq9sy37) supplied no verifiable dated label in the returned HTML. A historical label, deleted post or private decision remains possible. |

The [June operator statement](https://x.com/SolportTom/status/1930287391584965098) describes daily evaluation and discretionary community reward routing for eligible pairs. It supplies no Barron-specific decision or accounting entry. No first-party CTO date, external designation date, original creator-reward payee or redirected Wallet B can be established for Barron. The public evidence is compatible with no such creator payment.

## 9. What Barron and BUNKS establish for the independent launchpad

| Question | Barron | BUNKS |
|---|---|---|
| Initial roles | Active payer and separate nonsigning creator from the first instruction | Payer and recorded creator were the same key |
| Graduation | [V4 and complete LP burn](https://solscan.io/tx/54sFCGQs3G1m1ixXSgeNrwRAyHs7MWytk1htnVrYiGtetH3Lgz5DZr12CBwGG3gD1kYghN5WqvrARxbV2axZkmuz) | [CPMM on 25 July](https://solscan.io/tx/4J5JDDiZ9pyg2HTz7Sfs8oFYcBBJXHEz2xhyi8ncXYMknUc42otdXU1XqWhStVuy23XVPJ3vfbQwbRW6YyWSfHS1) |
| Authority and timing | No recognized setter or public decision | [BR336 `01` assignment](https://solscan.io/tx/HYT2uErMx9QMyHJaC2bkWMPCsTTBxXhwkWVRrGAbL8MgAwTPWTouCw4UgU8wQFSQRUUQt5UFh4FvSTheZSyVh2u) on 28 July 2025 at 16:00:28 UTC after graduation |
| Economic result | Platform, protocol and independent liquidity-provider flows identified. No creator entitlement or reassignment verified. | [Following receipt at 20:03:37](https://solscan.io/tx/bwgjNxC9cf38wLDpJM7kibyVPKKMQnAJ5f8pz7TGHTbMNzQJ56wkErhL26R4D4RB9iEpUuu9rbpEj2twktMay5y) credits `8yL85StAwGgYExYo2jbBk9sUwEhhUNGyC21yxrs9g6Zv` 12,371,847 lamports and 71,077,218,203 raw token units without that recipient signing. The [community statement](https://x.com/SolBunks/status/1950478338297880984) names the wallet. |

**INFERRED design implications.** Preserve Wallet A's deployment and execution history. Model an initial creator as a separate field. A later economic assignment should identify the fee source, old payee, new passive Wallet B, approving authority, effective slot and scope of accrued but unpaid fees. Record a public label separately. Test three times independently — approval, economic effect and payment. A payment executor can sign while B merely receives funds. On a burned-LP V4 route, a promised reward needs an explicit funding source. On a CPMM route, verify who can collect before assuming who ultimately receives it. No architecture choice is made here.

**Q4 remains open.** Barron resolves a narrower question about distinct payer and creator at initialization. BUNKS establishes later fee delegation. A causal claim about pre-graduation redirection still requires a named beneficiary or binding decision while the same curve was trading, plus a traceable payout or an authoritative deferral rule and matching settlement. The later platform claim alone cannot establish that decision.
