# Relay independent curve

**Build status** · Compiled for Solana and exercised in a disconnected LiteSVM instance. No public deployment. No production safety audit. The local program ID has no deployment key. The separate [Raydium LaunchLab route](../launchpad/README.md) is still available.

## Custody and authority

* A pays for the new mint and is the permanent administrator for this mint's reward assignments. A and the fresh mint sign. B is a distinct, read-only wallet. B's address is the original creator and first beneficiary. The immutable Metaplex creator entry is unverified because B does not sign. A is publicly identifiable. Only designate an authorized B.
* One curve, one system-owned SOL vault and one SPL inventory account are derived from the mint. Each uses a different PDA seed. Mint authority is revoked after issuance, freeze authority is absent, and the metadata cannot be updated. The program stores the original creator separately from the current beneficiary.
* Buyers request exact token quantities with a maximum SOL debit. Sellers specify a minimum SOL credit. The cumulative cost of selling a total of `s` raw units is `ceil(30_000_000_000 × 85 × s / (115 × SALE − 85 × s))` lamports. The difference of two such balances prices each trade. The fee rounds up separately. A sale cannot cross the end of the curve.
* Of 1 billion six-decimal SPL tokens, 793.1 million are for sale. At 85 SOL of principal the curve closes for both directions. Anyone can then sponsor an atomic [Raydium AMM V4 Initialize2](https://docs.raydium.io/products/amm-v4/instructions) using the remaining 206.9 million tokens and 85 WSOL. The sponsor supplies the migration costs separately. The program caps the budget at 0.5 SOL, returns unused budget and preserves pending fees. Associated token account rent and network fees are separate.
* All received LP tokens are burned in the same instruction. This is irreversible. The curve stops earning trade fees. [AMM V4 LP fees](https://docs.raydium.io/products/amm-v4/fees) stay in the pool. There is no automatic creator fee from these swaps. The separate `fund_rewards` instruction accepts voluntary SOL funding before and after graduation, bound to the expected recipient.
* Creator fees are immutable for the mint, between 0 and 200 basis points. The program keeps them separate from curve principal. Anyone may trigger `settle`, but only the recorded recipient can receive them. Only A can `reassign`. Outstanding fees go to the previous recipient atomically before switching. If payment cannot complete, assignment fails. A recipient without an existing account may need enough accrued rewards to meet Solana's rent minimum. There is no independent community adjudication or multisig in this version.

## Verification

Use a Solana SBF toolchain, Node 24 and Python with `solders==0.29.0`. From the repository root, install the existing launchpad dependencies with `npm ci --prefix launchpad --ignore-scripts`. The reference build used Anza platform-tools 1.58 with its bundled Cargo and Rust compiler on PATH.

```sh
cargo build --locked --manifest-path independent/Cargo.toml --target sbpf-solana-solana --release
rustc --edition=2021 --test independent/src/math.rs -o independent/target/curve-math
independent/target/curve-math
python independent/test/fetch_public_programs.py
python independent/test/vm.py
```

The fixture fetcher reads finalized public program data, the wrapped SOL mint and AMM configuration. It writes only under the ignored target directory. The test then runs without a network. It uses real serialized unsigned browser messages with synthetic accounts, disabled signature and blockhash checks, and explicit application of simulation results to an in-memory ledger. It exercises program account constraints and CPI execution. Real wallet signing, deployed authority, chain throughput and discovery by third parties remain unverified. See [test results](VERIFICATION.md).

## Deployment boundary

A real deployment needs a fresh owner-controlled program address, a rebuild and review against that public address, explicit funding and separate deployment approval. Keep deployment keys and the upgrade authority outside Git. The program must be independently reviewed before real funds are entrusted to it. An upgrade authority can change these guarantees. This program does not own a BONKfun configuration or imply a Pump.fun listing, developer label or reward right.
