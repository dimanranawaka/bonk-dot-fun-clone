# BONKfun protocol research

**[Set up the independent launchpad on mainnet](http://127.0.0.1:4173/#independent)** · The Independent tab prepares a wallet-specific release and quotes its one-time cost. Wallet A approves deployment in batches under a 0.80 SOL application limit and retains upgrade authority. The [local preview](http://127.0.0.1:4173/#vm) remains separate. See the [deployment guide](independent/README.md#mainnet-setup) and [verification results](independent/VERIFICATION.md). No live independent deployment or new Pump.fun observation has been verified.

**[Raydium LaunchLab mainnet guide](launchpad/README.md)** · Run `npm ci --ignore-scripts` and `npm start` in `launchpad/` with Node 24, then open [LaunchLab](http://127.0.0.1:4173/#launchlab). Wallet A approves and pays. B is the initial LaunchLab creator without signing. This route has no CTO reassignment or automatic reward routing. Only a wallet approval can authorize the paid launch.

**[Token images and metadata](launchpad/README.md#metadata)** · Set `PINATA_JWT` in the ignored root `.env.local` and refresh Relay. **Upload image & metadata** publishes both files to IPFS after confirmation and fills the launch form. Public JSON links and manual export also work without Pinata.

**Phase 1 is partially complete.** This repository documents how BONKfun launches tokens on Solana and how creator, payer and community reward roles behave across a takeover. The 12 December 2026 evidence snapshot includes all 19 requested research deliverables. The [executive summary](research/phase-01/PHASE_1_EXECUTIVE_SUMMARY.md) answers all twenty review questions and identifies the critical open mechanisms.

**Phase 1.1** · [Barron before graduation](research/phase-01/PRE_GRADUATION_CTO_BARRON_ANALYSIS.md) verifies a branded launch with separate payer and creator accounts and reconciles all 557 curve trades with the two subsequent fee withdrawals. The 324 BR336 receipts during the launch include BUNKS and no Barron match. A pre-graduation economic CTO remains unverified. Wallet A deploys and executes. Wallet B is a passive beneficiary of redirected rewards.

| Start here | Evidence and decisions |
|---|---|
| [System architecture](research/phase-01/BONKFUN_COMPLETE_ARCHITECTURE.md) | Public services, wallet and data flows, ownership boundaries and external dependencies. |
| [Protocol and SDK](research/phase-01/BONKFUN_PROTOCOL_AND_SDK_RESEARCH.md) · [LaunchLab reference](research/phase-01/RAYDIUM_LAUNCHLAB_DEEP_ANALYSIS.md) · [Platform configurations](research/phase-01/BONKFUN_PLATFORM_CONFIGURATION.md) | Dated SDK/IDL sources, all 29 December instruction entries, four signed platform registrations and their fee configurations. |
| [CTO mechanism](research/phase-01/BONKFUN_CTO_MECHANISM_DEEP_RESEARCH.md) · [Transaction case studies](research/phase-01/CTO_REAL_WORLD_TRANSACTION_ANALYSIS.md) | Eleven signed recipient changes and later credits. BUNKS, Capybara and Sleepless have public statements attributing the reward change to BONKfun. |
| [Wallet roles](research/phase-01/CREATOR_AND_WALLET_ROLE_ANALYSIS.md) · [External indexing](research/phase-01/CREATOR_ATTRIBUTION_AND_INDEXING.md) | Two genuine StonkFun launches separate payer A from program-owned creator B. One shows different creator labels for the same genesis transaction. |
| [Fee lifecycle](research/phase-01/FEE_AND_REWARD_LIFECYCLE.md) | Ordinary and delegated flow diagrams, LP and CPMM creator rights, historic reward policies and a USD1 reconciliation. |
| [Feature parity](research/phase-01/BONKFUN_FEATURE_PARITY_MATRIX.md) · [Architecture options](research/phase-01/PROPOSED_SYSTEM_ARCHITECTURE.md) · [Security and authority](research/phase-01/SECURITY_AND_AUTHORITY_MODEL.md) | Features, four implementation options, relative scope, costs and authorities. |
| [Open questions](research/phase-01/UNRESOLVED_QUESTIONS.md) · [Proposed Phase 2 roadmap](research/phase-01/PHASE_2_IMPLEMENTATION_ROADMAP.md) | Missing evidence and tests for owner review. Phase 2 requires explicit approval. |

## Evidence and handoff

[Current launch compatibility](research/phase-01/RAYDIUM_LAUNCHLAB_DEEP_ANALYSIS.md#current-launch-compatibility) · Of four unsigned mainnet previews, only `initialize_v2` with CPMM passed. Relay shows the selected route before approval. A verified receipt supports a separate public Pump.fun DEV lookup.

[Pump.fun DEV comparison](research/phase-01/CREATOR_ATTRIBUTION_AND_INDEXING.md#pumpfun-dev-attribution) · The displayed profile matched the payer on three launches and the separate LaunchLab creator on Barron. Use the finalized initialization and pool to verify creator assignment.

The [source registry](research/phase-01/SOURCE_REGISTRY.json) records public URLs, capture dates, hashes and revisions. [On-chain evidence](research/phase-01/ONCHAIN_EVIDENCE.json) includes account bytes, deployment transactions, signer roles, migration and upgrade receipts. [CTO evidence](research/phase-01/CTO_EVIDENCE.json) includes the 507-record delegated-account snapshot and complete per-account ledgers for BUNKS and the USD1 comparison. Each case has its own evidence limits.

Continue from the [research progress register](research/phase-01/RESEARCH_PROGRESS.json). The [changelog](CHANGELOG.md) and Git history record the research checkpoints. All protocol investigation in Phase 1 used public read-only sources. The architecture decision remains with the project owner.
