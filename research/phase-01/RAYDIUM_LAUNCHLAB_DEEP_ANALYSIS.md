# Raydium LaunchLab on mainnet

## Current launch compatibility

**CONFIRMED BY OFFICIAL SOURCE.** Raydium disabled the old `initialize` entry point. The current SPL and Token-2022 routes require CPMM for new launches. AMM V4 migration remains available to eligible historical pools. See the [LaunchLab instructions](https://docs.raydium.io/products/launchlab/instructions), [September upgrade](https://docs.raydium.io/reference/changelog/2026-09-09-launchlab-anchor-1-and-excess-lamports) and [pinned interface notes](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/products/launchlab/instructions.mdx).

**Unsigned mainnet simulation · 12 December 2026.** The four previews used the same payer, nonsigning creator, fresh mint, blockhash, FfYek platform, SOL curve, placeholder metadata and no purchase. The original AMM V4 preview matched the 18 account roles and the 50 bytes after the metadata strings in the [historical Barron initialization](PRE_GRADUATION_CTO_BARRON_ANALYSIS.md). Only the instruction format and migration choice varied between previews. [Recorded RPC results](ONCHAIN_EVIDENCE.json) are in `launch_route_simulations`. No transaction was signed or broadcast.

| Instruction | Migration | Simulation slot | Result |
|---|---|---|---|
| `initialize` | AMM V4 | 480599709 | 6000 · NotApproved |
| `initialize` | CPMM | 480599719 | 6000 · NotApproved |
| `initialize_v2` | AMM V4 | 480599711 | 6007 · MigrateTypeNotMatch |
| `initialize_v2` | CPMM | 480599715 | Passed. Returned pool recorded B and migration type 1. |

A new launch can match the historical platform, SOL curve, payer and creator roles, supply and graduation target. Graduation follows curve completion. The [Pump.fun profile and source fields](CREATOR_ATTRIBUTION_AND_INDEXING.md#pumpfun-dev-attribution) come from a separate provider. Its choice of DEV is **UNCONFIRMED** for a future mint.

**CONFIRMED ON-CHAIN**. LaunchLab, CPMM and the app’s rewards program are distinct upgradeable executables. The first two ProgramData accounts have upgrade authority `FytDrVzDybM1TwFQPGb8qaxZR7dBCzNeqT3vtQsceZQK`. The latest deployment times recovered were 7 December 2026 12:54:51 UTC for LaunchLab and 31 October 2026 02:37:24 UTC for CPMM. See the evidence for executable and ProgramData bytes, header slice range, account owner, slot and loader receipts. [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) [December LaunchLab IDL](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/public/idl/launchlab/2026-12-07/raydium_launchpad.json) [October CPMM IDL](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/public/idl/cpmm/2026-10-30/raydium_cp_swap.json)

## State and arithmetic

**CONFIRMED BY OFFICIAL SOURCE**. A global config sets allowed supply, fundraising, curve type, quote mint, fee/vesting bounds and migration wallets. A platform config supplies branding, fee recipients, LP allocation, CPMM configuration and optional constraints. A pool binds its creator, two mints, vaults and selected config accounts at initialization. Off-chain metadata URI, mint authority, pool creator and reward beneficiary refer to different records. [December LaunchLab IDL](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/public/idl/launchlab/2026-12-07/raydium_launchpad.json) [platform config reference](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/products/launchlab/platform-config.mdx) [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) [wallet roles](CREATOR_AND_WALLET_ROLE_ANALYSIS.md)

**CONFIRMED BY SDK SOURCE**. Constant product uses effective reserves `X = virtual_base − real_base` and `Y = virtual_quote + real_quote`. For an exact-input buy of net quote `q`, base output before end-of-curve clamping is `floor(Xq/(Y+q))`. For exact base output `b` the required net quote is `ceil(Yb/(X−b))`. A sell adds base to X and withdraws quote from Y. Swap mode, integer rounding, trading fees and token transfer-fee extensions determine the amounts actually debited or credited. All source quantities are raw token units. Market-cap charts additionally require supply, decimals and a price conversion. [SDK curve math](https://github.com/raydium-io/raydium-sdk-V2/blob/e7e5cabe9e3befbb80f96bb36f0a54f445dba029/src/raydium/launchpad/curve/constantProductCurve.ts) [SDK launch builder](https://github.com/raydium-io/raydium-sdk-V2/blob/e7e5cabe9e3befbb80f96bb36f0a54f445dba029/src/raydium/launchpad/launchpad.ts)

**CONFIRMED BY OFFICIAL SOURCE**. Types 1 and 2 are fixed price and linear marginal price. The former converts amounts at the stored ratio. For the latter the cumulative quote for sold base x uses the ceiling of `slope_x128 × x² / 2¹²⁹`. After December 7 the low and high halves of the slope occupy the two virtual fields. Quotes must apply the version at execution slot. The sampled global accounts used constant product. [Curve specification](https://docs.raydium.io/products/launchlab/bonding-curve) · [December rollout](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/reference/changelog/2026-12-07-launchlab-fee-vault-migration.mdx) [finalized mainnet evidence](ONCHAIN_EVIDENCE.json)

**CONFIRMED BY OFFICIAL SOURCE**. Initialization fixes a base-sale allocation and fundraising target subject to the global bounds. A completing buy moves the pool out of funding, with documented special treatment for Token-2022 dust. A separate, authorized migration funds destination liquidity, allocates LP rights and records migrated status. The IDL enum uses `Fund`, `Migrate`, `Trade` for values 0, 1 and 2. A status-1 pool and a completed migration are different observations. USD market cap alone cannot establish graduation. BUNKS and BELIEF each have finalized migrations in the evidence. [December LaunchLab IDL](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/public/idl/launchlab/2026-12-07/raydium_launchpad.json) [December rollout](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/reference/changelog/2026-12-07-launchlab-fee-vault-migration.mdx) [finalized mainnet evidence](ONCHAIN_EVIDENCE.json)

## Addresses and signatures

| Account | Seeds or authority relation | Purpose |
|---|---|---|
| Launch authority | `vault_auth_seed` | Program-derived signer for internal mint/vault operations. |
| Global | `global_config`, quote mint, u8 curve type, big-endian u16 index | Select the precise quote/program configuration. |
| Platform | `platform_config`, registration administrator | Distinguishes protocol authority from fee-wallet and NFT-wallet destinations. |
| Pool and vault | `pool`, base, quote in that order. `pool_vault`, pool, mint | Each pool has independent vaults. Preserve base/quote order through migration. |
| Vesting | `pool_vesting`, pool, beneficiary | Vesting schedule and claim state. |
| Fee vaults | Legacy owner and quote. Current `platform_fee_vault_seed` + platform + quote, or `creator_fee_vault_seed` + creator + quote | Separate authority PDAs use `platform_fee_vault_auth_seed` and `creator_fee_vault_auth_seed`. Transition is slot-dependent. |
| Access, allow and rule | `platform_global_access`, `platform_allow_config` or `platform_curve_rule`, followed by platform and global config | Check which constraint account applies to a given release and platform. |
| Event authority | `__event_authority` | Program event CPI account. |

**CONFIRMED BY SDK SOURCE**. Seeds are literal UTF-8 strings unless marked numeric or public keys. The December instruction and account tables below are generated from the pinned IDL. In actual sample deployments the transaction payer and mint signed and the creator equaled the payer. The role-level signer bits allow more cases than were observed in this sample. [SDK PDA derivations](https://github.com/raydium-io/raydium-sdk-V2/blob/e7e5cabe9e3befbb80f96bb36f0a54f445dba029/src/raydium/launchpad/pda.ts) [SDK instruction source](https://github.com/raydium-io/raydium-sdk-V2/blob/e7e5cabe9e3befbb80f96bb36f0a54f445dba029/src/raydium/launchpad/instrument.ts) [December LaunchLab IDL](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/public/idl/launchlab/2026-12-07/raydium_launchpad.json) [finalized mainnet evidence](ONCHAIN_EVIDENCE.json)

## Program and interface changes

| Period | Effect and evidence classification |
|---|---|
| 2025 launches and May 2026 standalone IDL | **CONFIRMED ON-CHAIN** for successful legacy initialization and historical migrations. **CONFIRMED BY OFFICIAL SOURCE** for May’s exported interface. Do not retrospectively apply V2 restrictions or current CPMM config values. [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) [May LaunchLab IDL](https://github.com/raydium-io/raydium-idl/blob/e7e0c96fe77bcf6a020b84a44c47a722aac8e359/raydium_launchpad/raydium_launchpad.json) |
| August 17, 2026 | **CONFIRMED BY OFFICIAL SOURCE**. New pools use CPMM. Combined platform/creator LP lock allocation goes to the platform Fee Key for new migrations under the changed rules, while existing entitlements continue on their original path. Global restriction moves toward platform-managed allow configuration. [August migration change](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/reference/changelog/2026-08-17-launchlab-cpmm-only-platform-config.mdx) |
| August 24–31 | **CONFIRMED BY OFFICIAL SOURCE**. Token-2022 quote support, platform rate ceiling of 5%, withheld-transfer-fee authority handling, and platform-specific curve-rule accounts were documented across separate releases. Quote token program flags matter to instruction construction. [source registry](SOURCE_REGISTRY.json) [December LaunchLab IDL](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/public/idl/launchlab/2026-12-07/raydium_launchpad.json) |
| September 9 | **CONFIRMED BY OFFICIAL SOURCE**. Legacy `initialize` remains listed but is disabled. `initialize_v2` and Token-2022 initialization are current paths. Excess lamport collection is an administrative action. The AMM migration interface remains relevant to eligible historical pools. [September interface change](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/reference/changelog/2026-09-09-launchlab-anchor-1-and-excess-lamports.mdx) [December LaunchLab IDL](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/public/idl/launchlab/2026-12-07/raydium_launchpad.json) |
| December 7 | **CONFIRMED BY OFFICIAL SOURCE** and a matching deployment date **CONFIRMED ON-CHAIN**. Transition to prefixed fee vaults, temporary admin migration instruction, Q128 slope storage, creator rate cap 1%, dust handling and bounded vesting. The published December 21 13:00 UTC enforcement and later cleanup are future milestones as of this report. [December rollout](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/reference/changelog/2026-12-07-launchlab-fee-vault-migration.mdx) [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) |

## Independent platform registration

**CONFIRMED BY OFFICIAL SOURCE**. The administrator funds `create_platform_config`, supplies the platform fee/NFT wallets, CPMM config and system program, plus the interface’s extension/vesting accounts. The program creates a platform PDA derived from that administrator. Configure allowed fees, LP scales which total one million, branding and migration choices within program limits. The IDL exposes updates for wallets, branding, CPMM selection, restrictions and curve-rule management. Field availability and authority constraints depend on release. The read-only investigation recovered four successful branded registration transactions. [registration demo](https://github.com/raydium-io/raydium-sdk-V2-demo/blob/e033dd14f597d3946b133135f634127f9127597c/src/launchpad/createPlatform.ts) [platform config reference](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/products/launchlab/platform-config.mdx) [finalized mainnet evidence](ONCHAIN_EVIDENCE.json)

**CONFIRMED ON-CHAIN**. The read-only rent query returned 2,760,400 lamports for 944 bytes, 1,434,275 for 429, 540,750 for 82 and 754,475 for 165. A 944-byte account represents 0.002760400 SOL rent at this snapshot. These are individual account examples. Registration also incurs transaction fees, while mint/pool/ATA/metadata creation adds distinct rent items; mint extensions can change sizes. Sample CPMM configs record a 150,000,000-lamport pool creation fee. Permissioned migrations and fee exemptions require inspection of the actual receipt. RPC, media, indexing, staffing and audit costs are outside protocol rent. [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) [CPMM config API](https://api-v3.raydium.io/main/cpmm-config)

**INFERRED**. Minimal independent operation needs a funded platform admin, supported quote/global config, wallet transaction construction, a source of metadata and RPC access. Branded discovery, support, historical fee accounting and community adjudication require additional services. Choosing infrastructure vendors or obtaining placement on a third-party site is outside on-chain registration. [platform registration](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/products/launchlab/platforms.mdx) [system map](BONKFUN_COMPLETE_ARCHITECTURE.md) [indexer comparison](CREATOR_ATTRIBUTION_AND_INDEXING.md)

## December interface catalogue

The entries below give lowercase discriminator hex, named arguments and the instruction-level signer metas in order. Transaction fee payer, CPI signers and optional remaining accounts are separate. **CONFIRMED BY OFFICIAL SOURCE**. [Pinned IDL](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/public/idl/launchlab/2026-12-07/raydium_launchpad.json)

| Instruction | 8-byte discriminator | Named arguments | Signer metas |
|---|---|---|---|
| buy_exact_in | faea0d7bd59c13ec | amount_in u64, minimum_amount_out u64, share_fee_rate u64 | payer |
| buy_exact_out | 18d3742869039938 | amount_out u64, maximum_amount_in u64, share_fee_rate u64 | payer |
| claim_creator_fee | 1a618acb84ab8dfc | None | creator |
| claim_platform_fee | 9c27d0874ced3d48 | None | platform_fee_wallet |
| claim_platform_fee_from_vault | 75f1c6a8f8da501d | None | platform_fee_wallet |
| claim_vested_token | 3121681ebd9d4f23 | None | beneficiary |
| close_platform_allow_config | 52cd24d81006f0d7 | None | platform_admin |
| close_platform_curve_rule | c272522d8858a99f | None | curve_rule_authority |
| collect_excess_lamports | 1cbd1328a4b07611 | None | collect_lamports_wallet |
| collect_fee | 3cadf767045d8230 | None | owner |
| collect_migrate_fee | ffba96dfeb76c9ba | None | owner |
| create_config | c9cff3724b6f2fbd | curve_type u8, index u16, migrate_fee u64, trade_fee_rate u64 | owner |
| create_platform_allow_config | 4547a807d6fa6b66 | None | platform_admin |
| create_platform_config | b05ac4affd71dc14 | platform_params PlatformParams | platform_admin |
| create_platform_curve_rule | 9447b4887a903b15 | None | curve_rule_authority |
| create_platform_vesting_account | 9247ad4562130f6a | None | platform_vesting_wallet |
| create_vesting_account | 81b2020dd9ace6da | share_amount u64 | creator |
| initialize | afaf6d1f0d989bed | _base_mint_param MintParams, _curve_param CurveParams, _vesting_param VestingParams | payer, base_mint |
| initialize_v2 | 4399af27da102620 | base_mint_param MintParams, curve_param CurveParams, vesting_param VestingParams, amm_fee_on AmmCreatorFeeOn | payer, base_mint |
| initialize_with_token_2022 | 25be7ede2c9aab11 | base_mint_param MintParams, curve_param CurveParams, vesting_param VestingParams, amm_fee_on AmmCreatorFeeOn, transfer_fee_extension_param option<TransferFeeExtensionParams> | payer, base_mint |
| migrate_fee_vault | 98a477f0d5ebfc15 | None | admin |
| migrate_to_amm | cf52c091fecf91df | None | payer |
| migrate_to_cpswap | 885cc8671cda908c | None | payer |
| remove_platform_curve_rule | ec4d9a8a20917fdb | group_id u16 | curve_rule_authority |
| sell_exact_in | 9527de9bd37c981a | amount_in u64, minimum_amount_out u64, share_fee_rate u64 | payer |
| sell_exact_out | 5fc8472208090ba6 | amount_out u64, maximum_amount_in u64, share_fee_rate u64 | payer |
| update_config | 1d9efcbf0a53db63 | param u8, value u64 | owner |
| update_platform_config | c33c4c81922d438f | param PlatformConfigParam | platform_admin |
| update_platform_curve_rule | 5a64cec43675788b | group_id u16, constraints vec<ParamConstraint> | curve_rule_authority |

## Account layouts

Fields are in serialization order after the eight-byte discriminator. Arrays show their fixed element counts. The dated IDL defines nested structures and enums. Sampled bytes and decoded values are in [ONCHAIN_EVIDENCE.json](ONCHAIN_EVIDENCE.json).

| Account | Discriminator | Ordered fields |
|---|---|---|
| GlobalConfig | 95089ccaa0fcb0d9 | epoch u64, curve_type u8, index u16, migrate_fee u64, trade_fee_rate u64, max_share_fee_rate u64, min_base_supply u64, max_lock_rate u64, min_base_sell_rate u64, min_base_migrate_rate u64, min_quote_fund_raising u64, quote_mint pubkey, protocol_fee_owner pubkey, migrate_fee_owner pubkey, migrate_to_amm_wallet pubkey, migrate_to_cpswap_wallet pubkey, padding_alignment u8[8], padding u64[15] |
| PlatformAllowConfig | f839228adeeeba4b | bump u8, platform_config pubkey, global_config pubkey, padding u64[8] |
| PlatformConfig | a04e8000f853e6a0 | epoch u64, platform_fee_wallet pubkey, platform_nft_wallet pubkey, platform_scale u64, creator_scale u64, burn_scale u64, fee_rate u64, name u8[64], web u8[256], img u8[256], cpswap_config pubkey, creator_fee_rate u64, transfer_fee_extension_auth pubkey, platform_vesting_wallet pubkey, platform_vesting_scale u64, platform_cp_creator pubkey, restrict_global_config u8, restrict_curve_param u8, curve_rule_manager pubkey, padding u8[78] |
| PlatformCurveRule | 0c147aa9f79b68ea | bump u8, version u8, platform_config pubkey, global_config pubkey, epoch u64, padding u64[8], groups vec<CurveRuleGroup> |
| PoolState | f7ede3f5d7c3de46 | epoch u64, auth_bump u8, status u8, base_decimals u8, quote_decimals u8, migrate_type u8, supply u64, total_base_sell u64, virtual_base u64, virtual_quote u64, real_base u64, real_quote u64, total_quote_fund_raising u64, quote_protocol_fee u64, platform_fee u64, migrate_fee u64, vesting_schedule VestingSchedule, global_config pubkey, platform_config pubkey, base_mint pubkey, quote_mint pubkey, base_vault pubkey, quote_vault pubkey, creator pubkey, token_program_flag u8, amm_creator_fee_on AmmCreatorFeeOn, platform_vesting_share u64, padding u8[54] |
| VestingRecord | 6af3ddcde67e5553 | epoch u64, pool pubkey, beneficiary pubkey, claimed_amount u64, token_share_amount u64, padding u64[8] |

Events in this interface include ClaimVestedEvent, CreateVestingEvent, DustFinalizedEvent, PoolCreateEvent, TradeEvent. The IDL specifies 32 program errors. Logs, emitted events and RPC account ownership can be cross-checked at the transaction slot. [Published interface history](https://docs.raydium.io/reference/idl/launchlab)

## Observed upgrade and token-standard boundaries

**CONFIRMED ON-CHAIN**. The CPMM loader receipt at slot 463522946 matches the latest deployment slot in its header and contains an actual program upgrade. LaunchLab loader events include August 17 and 24, September 2 and 11, and December 7. A documentation date and a deployment date should be recorded separately; the public ledger alone does not map every Git change to a unique binary. [CPMM upgrade](https://solscan.io/tx/3uC1smBDLJumaqjLcHJ6Hht73xLK76Jq4a5fsZpU4QEQmsdZYo5gnnhmAu2jTh1Cb2NsdCV2eVLhKA1epZ22f8uY) · [Loader event table](ONCHAIN_EVIDENCE.json)

**CONFIRMED ON-CHAIN**. In both positive StonkFun comparisons the public transaction invoked LaunchLab via CPI, and the token program initialized a Token-2022 mint and metadata pointer. This is deployed compatibility evidence for the base token, independent of whether a BONKfun UI offers that launch configuration. [First launch](https://solscan.io/tx/2sXZiB6UeSJv9JVMHhCdtRh9LMQB7iLGo7jPDPELbHfcuu3zMxwvmz3yaL4UYgp5XJww6esaiwj5nmkZiQKbkALV) · [Second launch](https://solscan.io/tx/34gpGbx56gTaX1YZuu4QQikvFy9sfQZWQnK2SipqtR5i3ej7ZBRYzWNqSMvfmAN5WZs8wBUT3EgwGdwT4pXVjaAB) · [Solscan creator field](https://solscan.io/token/9uKKRcc5KbdrnG3Ap3QTSu7y7EHbZx8281AnsoJ9eRN2) · [Raw accounts and indexer fields](ONCHAIN_EVIDENCE.json)
