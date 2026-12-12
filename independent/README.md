# Relay independent curve

**Build status** · Compiled for Solana and exercised in a disconnected LiteSVM instance. No public deployment. No production safety audit. The local program ID has no deployment key. The separate [Raydium LaunchLab route](../launchpad/README.md) is still available.

## Use Relay

1. On a new checkout, first complete [Verification](#verification) below. Make `solders==0.29.0` available to `py.exe -3` on Windows or `python3` elsewhere. The worker also uses `.local-tools/vm` as a local Python package directory. Run `npm start --prefix launchpad` at the repository root.
2. For offline testing open [Local preview](http://127.0.0.1:4173/#vm) and check for **Local · No real SOL**. The two other routes can request mainnet wallet approvals. The VM uses random public addresses without private keys, 500 synthetic SOL per operator and an example metadata URL. It never fetches that URL. Local state is shared by tabs on this server. It resets when the worker or server restarts.
3. Choose **Fill example** or enter a new name and symbol. Check B and the curve reward fee. The default is 100 basis points (1%). Choose **Review launch** and **Apply in local VM**. Copy the mint from the launch record. **Open mint** recalls the latest address for this program in this browser tab.
4. Buy 10,000,000 tokens and review the pending rewards. Try a smaller sale, then **Use example** beside the new recipient and **Review reassignment**. Check the previous payout and compare the new recipient with the unchanged original creator. An empty recipient account needs a sufficient initial payout to meet rent.
5. Choose **Fill remaining**, review the buy and graduate once principal reaches 85 SOL. The UI offers a 0.4 SOL sponsorship budget plus token account rent and network fees. Check the pool address, settle pending rewards and try a voluntary contribution. All these actions remain local while the VM badge is visible.

The worker accepts unsigned Relay previews, then applies simulated account changes only for the latest review ticket. Another tab can supersede that ticket. This local ledger is for functional testing, with no proof of wallet ownership. The worker limits a session to 50 synthetic operators and 500 applied actions.

## Mainnet setup

The browser page runs on this computer. The Independent tab reads Solana mainnet and shows the one-time deployment cost until an actual release is verified. Token creation, token purchases and graduation are separate operations. Deployment does not include any of them.

1. Complete the build prerequisites under [Verification](#verification) and start Relay. Open [Independent](http://127.0.0.1:4173/#independent) in a browser with a Solana wallet that supports signing transactions in batches. The operator chooses **Wallet A**. This wallet pays for deployment and controls upgrades for all tokens using this program. Keep its keys in the wallet.
2. Select **Prepare release**. Relay derives the program address from A, the public seed `relay-curve-v1` and loader-v3. The compiler embeds the resulting public address for this build. It runs the lifecycle and deployment tests offline. No approval is requested while building. Check the program ID, digest, balance, one-time rent and network fees. A build is specific to A. Switching wallets changes the address.
3. To proceed with real SOL, review funding for the temporary account. Its balance is credited toward the cost of the final program data account. The service limits projected rent and transaction fees for the deployment to 0.80 SOL and reserves one extra network fee for recovery. It requests no priority fee. Network fees are irreversible. Review the wallet prompt for each batch. You can reduce the batch from 16 to 8, 4 or 1 if needed.
4. Deployment messages require Wallet A's signature. The browser and server both compare the serialized messages to the review. The server reserves fees in its journal before sending signed packets. An interruption can leave more fees reserved than were actually charged. Wait for pending transactions to confirm or expire. Reopen with the same wallet and prepare again to resume. The service compares the buffer against the saved binary and skips matching bytes. Keep the same checkout and server. Preserve the ignored `independent/target/relay-mainnet/` directory until completion. Deleting it loses retry accounting and can break recovery.
5. **Recover balance** is available after funding and before deployment. It closes the temporary account, returning its SOL to A. This discards the partial upload. After successful deployment the rent backs the on-chain program. This interface does not close a live program.
6. **Review deployment** appears after all bytes match. Relay verifies the finalized executable, program data address, digest and upgrade authority, then records the public release locally and opens the live launch controls. Select a distinct authorized B for a new token. Check Pump.fun only when the exact mint has a public record.

See Solana's [deployment instructions](https://solana.com/docs/core/programs/program-deployment), [rent RPC](https://solana.com/docs/rpc/http/getminimumbalanceforrentexemption) and [fee reference](https://solana.com/docs/core/fees). The initial estimate uses a reference binary. A prepared release uses its actual byte count. The cost limit is enforced by this Relay installation, not a wallet-level restriction on other activity.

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

For an already deployed and separately reviewed release, the Relay server can also accept three public values through the process environment, separate from Pinata settings. This overrides automatic detection. Keep the VM identifier reserved for offline use.

| Setting | Expected value |
|---|---|
| `RELAY_PROGRAM_ID` | Deployed program public key |
| `RELAY_PROGRAM_SHA256` | SHA-256 of the reviewed release binary, in hexadecimal |
| `RELAY_PROGRAM_BYTES` | Exact byte length of that binary before loader padding |

Incomplete configuration blocks the independent flow. For a configured deployment, the browser checks the mainnet genesis hash, finalized loader account, canonical program data address, release digest and zero padding. It repeats these checks before requesting wallet approval. The wallet sends the reviewed message only after confirmation. Relay checks the finalized transaction against that message, then reloads the program state. An upgrade after a check remains a risk. The live flow has not been exercised.

**Pump.fun check** · For a public independent mint loaded from the deployed program, choose **Check Pump.fun**. Relay compares a matching public DEV profile with the stored deployer A and original creator B. It reports another address separately. A new reward recipient never replaces the historical creator in this comparison. No public record means the result is unknown. Neither the AMM type nor the metadata creator forces a specific listing source or DEV label.
