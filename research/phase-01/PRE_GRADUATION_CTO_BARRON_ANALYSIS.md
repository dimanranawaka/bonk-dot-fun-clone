# Barron before graduation

**Phase 1.1 · Q4 · Solana mainnet · 12 December 2026**
All timestamps are UTC. The takeover report is a lead. The public name of the token carries no claim of endorsement or control.

**The two wallets were already different at creation.** The payer signed for the launch and passed a separate, read-only creator account. The creator in the signed message, its creation event and the surviving curve account agree. A later takeover cannot explain that initial difference. A separate reward decision, transfer or enforceable entitlement would be needed to establish Wallet B. [Signed initialization](https://solscan.io/tx/4cWNXRrGPgzNNYJj4z16PLvFBqgWY4fvzWKqM8GF9RtBV1YmZnvXG9EnxcxEqQMw28CtEgCNNemGKbeLFW86Q92d) · [Finalized account bytes and instruction data](ONCHAIN_EVIDENCE.json)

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

[On-chain register](ONCHAIN_EVIDENCE.json) · [Sources and revisions](SOURCE_REGISTRY.json) · [Q4 and Q7](UNRESOLVED_QUESTIONS.md)
