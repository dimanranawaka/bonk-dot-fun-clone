# Working in this repository

Read the [Phase 1 progress register](research/phase-01/RESEARCH_PROGRESS.json) before continuing. Resume the outstanding investigations and preserve findings, attribution, source revisions and Git history.

Phase 1 permits public reads, local analysis, diagrams and documentation. Use read-only Solana RPC methods and public data. Keep wallet credentials and API keys out of the workspace and Git. Examples that create, sign, relay, claim or send transactions are source material only. Do not run them. The project owner reserves the architecture decision and Phase 2 approval.

Classify findings with the evidence labels in the research brief, pin source dates and commits, and distinguish declarations in an interface from observed behavior. Record unknowns explicitly. Preserve historical deployer, pool creator, metadata authority, beneficiary and community representative as distinct identities.

At each significant milestone, update the README, changelog and progress as applicable, commit descriptive changes and verify the push to the specified GitHub origin.

## Resuming the Phase 1 evidence review

Read the executive summary, progress register and unresolved questions before collecting more data. The evidence registers include capture slots, raw bytes, signed transactions and separate confidence grades for community testimony and economic assignments. The project remote is `https://github.com/dimanranawaka/bonk-dot-fun-clone.git`. Verify synchronization against the live branch at research milestones and preserve all existing commits.

## Phase 1.1 wallet roles

Wallet A deploys and executes. Wallet B passively receives redirected creator rewards. Preserve the original creator. Track initial creator selection, any later beneficiary assignment, and each payment separately. Check the mint, pool, slot, quote asset and program before attributing activity in a shared vault. Resume the Barron case from its [report](research/phase-01/PRE_GRADUATION_CTO_BARRON_ANALYSIS.md).

## Separate mainnet launchpad

The owner requested a [local launchpad](launchpad/README.md) for initial creator selection. Here A signs and pays, and B is the nonsigning LaunchLab creator. Keep this flow separate from the Phase 1.1 reward recipient investigation. Use original user-provided metadata for launches. Keep verification read-only through unsigned previews and local checks. Leave mainnet approval, submission and any public uploads to the owner. Keep server credentials outside the repository.

Relay supports server-only Pinata settings in ignored local environment files. Never print the values, bundle them into the frontend or include them in a commit. Use simulated upload responses in automated checks.

For external DEV labels, compare the public profile link and data source at the capture time against the transaction payer and stored LaunchLab creator. Preserve each observation separately from reward entitlement.

Check the [launch compatibility evidence](research/phase-01/RAYDIUM_LAUNCHLAB_DEEP_ANALYSIS.md#current-launch-compatibility) before changing migration settings. Distinguish a historical migration instruction from a supported destination for new pools.

## Independent protocol

The owner selected an independent curve with direct AMM V4 graduation. Use [the implementation guide](independent/README.md) and the unsigned LiteSVM suite. Keep the historical research, live LaunchLab path and independent program distinct. A build request does not authorize mainnet deployment, SOL costs, signing or broadcast.

The owner requested a mainnet deployment flow with a 0.80 SOL application cap and Wallet A approval. The Independent tab now opens mainnet setup. Only the owner approves deployment steps in their wallet. The local VM is available separately at `#vm`. Keep the VM identifier blocked from signing. Run `npm run check:deploy` and `npm run check:independent` in `launchpad/` with the server running. Preserve `independent/target/relay-mainnet/` during any outstanding deployment. Its public release and fee journal support resumption and recovery. Never commit local deployment records. Treat mocked listing comparisons as UI checks only. Record a real DEV observation only against a specific public mint, with the observation time, source and profile address.
