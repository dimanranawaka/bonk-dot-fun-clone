# Real-world takeover evidence and controls

Eleven mints have a finalized, successful BR336 beneficiary assignment and a later positive credit to the assigned wallet. Three communities explicitly describe BONKfun involvement: BUNKS, Capybara and Sleepless. BUNKS and Capybara also identify the exact assigned wallet. BELIEFLESS independently identifies its assigned treasury in a community whitepaper. The remaining cases have different levels of social and economic corroboration. Five separately attested official BONKfun decisions could not be established from public sources. [CTO case evidence](CTO_EVIDENCE.json) [BUNKS team’s approval statement](https://x.com/SolBunks/status/1950478338297880984) [Beliefless whitepaper, p. 2](https://thebelieflesscoin.com/Whitepaper.pdf#page=2)

## How much public evidence identifies the community?

| Public evidence | Mints | What can be attributed |
|---|---|---|
| Participant identifies BONKfun involvement and exact beneficiary wallet | BUNKS, Capybara | The signed payout destination matches the published community wallet. BUNKS explicitly reports approval; Capybara reports working with BONKfun and submitting the request. |
| Participant reports completed BONKfun redirection, and chain shows a switch | Sleepless | Community participation is explicit. The post itself does not name the wallet. |
| Community publication identifies exact treasury used on-chain | BELIEFLESS | The whitepaper wallet matches the signed assignment. The private approval correspondence was unavailable. |
| Public community description plus signed change | MOMO, Valentine | Both communities identify a takeover and both markets have signed beneficiary routing. The reason for the particular change and the approval date are not independently documented. |
| Economic change with weaker public attribution | Ani, CryBaby, Company/SOL, just memecoin, Friendly Takeover/USD1 | These are signed changes with payments. A DEX order, project name or unexplained setter does not identify a BONKfun review decision. |

Evidence for each tier is linked in the individual case files. [Case evidence](CTO_EVIDENCE.json)

## BUNKS from launch to payment

| UTC | Event and evidence |
|---|---|
| July 25, 2025 06:18:55 | Pool initialized for `67Gcb2zHQZKAv7kLXhNkDQRvP6MYW6MZRAcahKjybonk`. Fee payer/original creator `9MRo1TPWvYVPKGjPNDgcoKnoHVi1zxo4DLkGTM2fM3we` and mint signed. Graduation also occurred that day. [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) |
| July 25 09:19:01 | DEX Screener lists an approved communityTakeover order with this payment time. It precedes the project’s contact and the reward-assignment date. [DEX Screener BUNKS orders](https://api.dexscreener.com/orders/v1/solana/67Gcb2zHQZKAv7kLXhNkDQRvP6MYW6MZRAcahKjybonk) |
| July 26 | @SolBunks announced a community takeover and separately described contact with @solportskg for rewards. [BUNKS team’s contact with BONKfun](https://api.fxtwitter.com/status/1948997779340050444) |
| July 28 13:03:47 | Previous collection credited the original creator 19,719,463 net lamports and 70,682,183,537 raw BUNKS units. [CTO case evidence](CTO_EVIDENCE.json) |
| July 28 16:00:28 | Authorized signer set the delegate to `8yL85StAwGgYExYo2jbBk9sUwEhhUNGyC21yxrs9g6Zv`. Zero payout to the new wallet in this instruction. [BUNKS assignment transaction](https://solscan.io/tx/HYT2uErMx9QMyHJaC2bkWMPCsTTBxXhwkWVRrGAbL8MgAwTPWTouCw4UgU8wQFSQRUUQt5UFh4FvSTheZSyVh2u) |
| July 28 20:03:37 | Next collection credited that delegate 12,371,847 net lamports and 71,077,218,203 raw BUNKS units. The recipient did not sign. [first BUNKS payout after assignment](https://solscan.io/tx/bwgjNxC9cf38wLDpJM7kibyVPKKMQnAJ5f8pz7TGHTbMNzQJ56wkErhL26R4D4RB9iEpUuu9rbpEj2twktMay5y) |
| July 30 | @SolBunks published the matching wallet and explicitly credited BONKfun with approving the request. [BUNKS team’s approval statement](https://x.com/SolBunks/status/1950478338297880984) |
| Finalized observation | Reward record `9WwTWjimpoo3tioNVkcHowNnqxmJrqpJPKgKdbUVDYpQ` names the delegate. LaunchLab, Raydium Mint API and the Solscan creation record identify the historical creator. [CTO case evidence](CTO_EVIDENCE.json) [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) [Solscan BUNKS](https://solscan.io/token/67Gcb2zHQZKAv7kLXhNkDQRvP6MYW6MZRAcahKjybonk) |

**SUPPORTED BY TRANSACTION EVIDENCE**. All 85 signatures returned for this reward address were expanded and checked. There were 84 `00` collections and one `01` assignment. The JSON ledger records transaction signature, slot, UTC, signer, native and token deltas for both wallets for each receipt. A zero-delta collection is retained. This coverage is for the identified reward address; other routes and unrelated wallet activity fall outside its scope. [CTO case evidence](CTO_EVIDENCE.json)

## Comparison method

Select a BONKfun pool by mint and platform ID, resolve the official creation from its metadata/account history, and check its initializer against the deployed program. Join the migrated pool and the BR336 record by exact pubkeys. Page the reward account’s finalized signatures, find the transition to the currently recorded wallet, inspect both adjacent transactions, then compare the current LaunchLab creator and metadata. Search the mint, treasury and community handles for independent documentation. DEX order times are recorded as payments. A same-symbol token is a different case if its mint differs. [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) [CTO case evidence](CTO_EVIDENCE.json) [Solana RPC reference](https://solana.com/docs/rpc/http/gettransaction)

**CONFIRMED ON-CHAIN** applies to the launches, signed assignments, post-assignment receipts and observed authority fields below. **UNCONFIRMED** applies to an approval relationship if the cited public evidence only describes a community, records a DEX order or shows an administrative change. The USD1 case also has all 98 reward-address transactions expanded. For the other nine mints we inspected the change and surrounding activity; we did not expand every collection. The recorded earliest/latest activity, signature counts, assignment, neighboring observations and recent claim allow independent continuation. [CTO case evidence](CTO_EVIDENCE.json)

## Negative and ordinary controls

- **CONFIRMED ON-CHAIN**. BEPE has a present delegate equal to the original creator and a receipt crediting that wallet. A nonempty delegate field cannot by itself establish a takeover. [CTO case evidence](CTO_EVIDENCE.json)
- **CONFIRMED ON-CHAIN**. The USD1 Company mint has a reward record with no delegate in the targeted query. The project claims a CTO and reserve buybacks and has a DEX order. Its distinct SOL namesake has a signed assignment to a different wallet. [USD1 project](https://bonkcompany.fun/) · [CTO case evidence](CTO_EVIDENCE.json)
- **SUPPORTED BY TRANSACTION EVIDENCE**. Let’s BONK is an early graduated AMM case. A community account publicly labels itself as a CTO. Targeted reads for either mint position returned no matching BR336 reward record at the captured slots. GMGN displays both a DEX-paid CTO label and the historical developer. [Community account](https://ngntipkolamrenang.twstalker.com/Lbonkonsol) · [GMGN token](https://gmgn.ai/sol/token/CDBdbNqmrLu1PcgjrFG52yxg71QnFhBZcUE6PSFdbonk) · [CTO case evidence](CTO_EVIDENCE.json)
- **CONFIRMED ON-CHAIN**. FOOLCOIN and PUNCHFOREV were in funding status 0 and had conventional payer/creator attribution. Neither appeared in the delegated sample. These are ordinary controls at the captured slots. They cannot exclude a future or private community request. [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) [CTO case evidence](CTO_EVIDENCE.json)

## Historical visibility

Standard RPC transaction metadata supplies signers, writable flags, inner instructions, logs and native/SPL balance changes. It does not supply arbitrary program-account byte images immediately around old slots. The observed claims and read-only accounts in the setter constrain what changed. They do not recover private correspondence, the old record’s padding or the application’s historical display. Preserve this distinction in any replay. [Solana RPC reference](https://solana.com/docs/rpc/http/gettransaction) [CTO case evidence](CTO_EVIDENCE.json)

## Per-token receipts

The “next credit” column is the beneficiary’s net native lamports in the following reward-record transaction. Amounts in other SPL tokens and both wallets’ deltas appear in the JSON. Chain dates are UTC. The last column links three separate receipts for each mint.

| Project | Assignment UTC | History length | Next credit, lamports | On-chain sources |
|---|---|---:|---:|---|
| Bunks (BUNKS) | 2025-07-28 16:00:28 | 85 | 12,371,847 | [Launch](https://solscan.io/tx/46MkCE5kxZxAJWiDGoDiLaCQsVGeuAWnaY7djmmvnToH7XTA8WToEbvaHPiHkEB9bZfQgxf3891HQy29vzQrBzw4) · [Assignment](https://solscan.io/tx/HYT2uErMx9QMyHJaC2bkWMPCsTTBxXhwkWVRrGAbL8MgAwTPWTouCw4UgU8wQFSQRUUQt5UFh4FvSTheZSyVh2u) · [Next payment](https://solscan.io/tx/bwgjNxC9cf38wLDpJM7kibyVPKKMQnAJ5f8pz7TGHTbMNzQJ56wkErhL26R4D4RB9iEpUuu9rbpEj2twktMay5y) |
| Beliefless Coin (BELIEFLESS) | 2025-11-26 06:28:59 | 73 | 18,985,359 | [Launch](https://solscan.io/tx/5S19EDKRoq6xJyup4VBxbe9w1YJrCuPj8J2QjsAoKq9Z9jnHZZKR2wbV8DRubDwvSH8i2jmKWeQBuj4xH8BPQw3C) · [Assignment](https://solscan.io/tx/3KjAKu3zrnFoCViV9T3GwQm3NSWf4qJJhyEPfzqL1byPT67XpY3DQuyqAzBjqMTmCwWqw9sELeJwFSMvgC9kTe92) · [Next payment](https://solscan.io/tx/4YVNtJYKYn7N3b7mtQ9ikRnC1NrMe3Ad9cor5K9U1WTPdwEEh8siEL59yJWC6uiuNdXJ5Ufkkud2gVrteGFoMuMv) |
| Momo (MOMO) | 2025-10-04 12:06:58 | 3,622 | 11,965,508 | [Launch](https://solscan.io/tx/CGTpoqev5noackifpCgF8h7QH8Mv5gUYwcwYXUmmd8L4SmjA6rSwJt5WrejEFXAu5WDMCkvvPeeytVC8AAK8VGZ) · [Assignment](https://solscan.io/tx/4C99MB1SMkE4jsZvaDhuEhirzQsTKC2SmBqarknHj737AouvvRmiW7g9PSDEFYAmoNXRgx649SjyvZHEupQJ5vHg) · [Next payment](https://solscan.io/tx/2hATSuTce26q4KHoyYV1ZNxnU2rHpy2A2Tc3LCVDxTApsjLJ1jSK3MnCCobiuuWKYWhJxaW3tZF9J9EFycsHG7X9) |
| Valentine Grok Companion (Valentine) | 2025-08-21 16:42:19 | 1,317 | 12,082,310 | [Launch](https://solscan.io/tx/4dzeciwEp58T7JgdEEqBGKA9NULKS4aFFTZRwuRwnnAdVqw6F5U496sCU2QRFdssKN3LweVm7GAJ9mA62ygxrXXH) · [Assignment](https://solscan.io/tx/3q19KjuwLoxQw7qbCLtQrECNJmQDeKG2mDN8nEo2GuxDHp41HQVhR5hctFy28afP4AbooxB7tcqzJmPKKTFNj33m) · [Next payment](https://solscan.io/tx/6S3SzV7aNhxL677NBgA1NwUMFkHaFwmgkzSJ3KZQWgToXPYbR1K37iunAp7opYufHfLHo7DupXNaBbR7PLFNhuJ) |
| Ani Grok Companion (Ani) | 2026-04-21 17:29:30 | 2,677 | 118,797,721 | [Launch](https://solscan.io/tx/4nrSS7AZG1kLrbvopvvXvxQcddxvYRsN8jTwSH1ds6yzW9iuLpx5SnDk1CcYyeP5bk1BhtPUfwtq9BwvqUPjm6iE) · [Assignment](https://solscan.io/tx/5aEA3V8DaAgp59CN6eVzHDgQDZokrbT5KJqKDxZwncioGwiXgTxV2HAmRzRPLRshtrcWiPBij8MqqbHwtb1MmBea) · [Next payment](https://solscan.io/tx/3wYRhuCwHiUJRw5WjAvy6Vwg6rbPJEXmbKXmz8CgYrfm74udjDoDatszCYm5hG6MNHqpAwscwgk6bi4RxHzcRfew) |
| CryBaby (CryBB) | 2025-10-04 06:50:58 | 2,144 | 12,945,652 | [Launch](https://solscan.io/tx/56jSzr8uyQ8JnTsJbwE7ESJrk1nQLBoEYZi9ayigG2j4d3zpCD8gpWrvSFtspXjwUqPpto9c1T89jVVZeLoT8zwG) · [Assignment](https://solscan.io/tx/2BQJ1MAuLN6GdEUJzEvfTseKkqAb9z2XtHNL1tv528tNwE9tsguUaSSekqLZ4bk6eAXeyTVn63AdrGDWSCJqnUBD) · [Next payment](https://solscan.io/tx/4exCGot5MwY3rABSWhnZpeW9hSRMMon4GYcxNR3ALNjwEBeYeU2M5EqySfV3vX2oABihJ3Na4SKMwD8zqfmq21gC) |
| Company (Company) | 2025-08-15 20:09:05 | 1,628 | 13,725,718 | [Launch](https://solscan.io/tx/648Au8YHiVvEp7GGcZgGtSQPKrnJjvdFZWe8QfNd7c5KNRYtAuwAXz4edb2bi56qaN6mnyFHE55HrBeCjEzkErVt) · [Assignment](https://solscan.io/tx/5Ddv6suGvEtHPeUSmvsvEma8M7qsrje5myJAvELB62LScieEP4PX1aHvKGcygSnjrvUGeZAw5MXuUVyLDfDzmRhk) · [Next payment](https://solscan.io/tx/3DncKELPcVMJsBjw2vcwHPVckTTzk4dkHa9vtKtNu3TBVkRdU6j4SCEkrDdT5rKFhbnJ4DAhqigzrsehDBnKHK24) |
| just memecoin (memecoin) | 2025-07-08 18:38:53 | 2,658 | 190,087,992 | [Launch](https://solscan.io/tx/4TkgGz8j4Z42ztz8vfu66oey7qtpmAWbaKiKnWK79t3HiybKanQZuThyqSquEfQi68SrF4YWmPjEfyuDsAuHLAmF) · [Assignment](https://solscan.io/tx/2auuixdnqdPknrRAKU5C75THTqKYg2XP2Zy74rFR1E3nPdiBG9CM9eAxxKgmoqSFrCLETVW24kyQAZVM9jegynki) · [Next payment](https://solscan.io/tx/9hLHbn8rZZuHDiuXBu2CRvXXt3yBFETSkLi3jSaTYnEwF7YCx4jte77nUk2WKYGiy52bY83csMcqxRQHhXiPbGT) |
| Capybara (CAPY) | 2025-07-18 18:40:25 | 1,700 | 8,204,532 | [Launch](https://solscan.io/tx/s69z6fdkVGyq5ooUq2udh8BJnP4bAszZ3i42hPUvQBwBYkeUK7dXxqUY2HqykdsBoRwbi516FCiRsyqwjp8qe9x) · [Assignment](https://solscan.io/tx/4ztBSxQGszBfg22JNAW5JKqrQtLz1AcwPUkeFiSw6Tcmsj8p7878Lxew9MaN6cpRZYiH9EwvjsTm7H5wK5hLx8At) · [Next payment](https://solscan.io/tx/41GFyvpeduYNAJUZmfFoFvroxqwyh4cNzHBePvAFScgaGnaT6mD1aLkXfB6ZfwJvnW2FAmKXuYvTJzgDxo9UtBXr) |
| SLEEPLESS COIN (SLEEPLESS) | 2025-07-22 21:37:35 | 361 | 15,794,413 | [Launch](https://solscan.io/tx/2JwqNuDKtEGptBeyS9G3uSkfrxcd7kQwaSzGEAvBjxUEoMRaJXQFkVswGreR4yDR6DRi6SSqXQSdkJExCPrNAKPp) · [Assignment](https://solscan.io/tx/5qSx2hQNriDZupFuf4PyFmATuJT2HJwucnVi6t5Ck1KeVJVuWjrMdZrSdctYj2Ys7HtrJaaFoNvLD8xNZPmy6KAg) · [Next payment](https://solscan.io/tx/29mvoY1dcv4XfZbM9HhsRV2XZAw3QrEYNKjMxwcQ93CwKxmyDPqscXD62szzCfGaFaY3eutMjdmgyQtxmnbPtBpZ) |
| Friendly Takeover (FTO) | 2026-02-27 20:50:08 | 98 | 0 (USD1 credit below) | [Launch](https://solscan.io/tx/B3E9hTQUaQyCF3aRkLsV6JrWNQ2TLexYwYeXbFaVB8kKgCSjc4v8tB7ANSVjjDUR22FqUjrAjtyEwT9DtgfDA2p) · [Assignment](https://solscan.io/tx/4Umnzx36HSMJcasmQxbGfsxiaKjU1Ntzf6f5pnnPAjAmULeJbtUtCnVAPtSfTuysJ7itruc5mFR9i8EGC5dFmEoG) · [Next payment](https://solscan.io/tx/bv4naWxmW43U3Rd71Sgxi9LX7NF1xyyDdG5V9aMoQJmT8MX9VrCHnXanHMWERj4DWT6rmAZxUxPzZC11xKkPPfn) |

### Case files

Each linked launch transaction supplies the original payer and creator. “Delegate” is the wallet named by the signed assignment and the sampled reward record. “Migrated” means LaunchLab status 2 plus a matching destination pool.

#### Bunks (BUNKS)

Mint `67Gcb2zHQZKAv7kLXhNkDQRvP6MYW6MZRAcahKjybonk`. Launched 2025-07-25 by `9MRo1TPWvYVPKGjPNDgcoKnoHVi1zxo4DLkGTM2fM3we`. Migrated. Current BR336 delegate `8yL85StAwGgYExYo2jbBk9sUwEhhUNGyC21yxrs9g6Zv`. [Mint](https://solscan.io/token/67Gcb2zHQZKAv7kLXhNkDQRvP6MYW6MZRAcahKjybonk) · [Pool](https://solscan.io/account/JB3LuuMbnV5t3LK8kWaJJEyfiWNhpjyTrHXbzh8hGxCT)

Participant explicitly credits BONKfun approval and publishes the assigned wallet. Public representative: @SolBunks. [Source 1](https://x.com/SolBunks/status/1948985673567928728) · [Source 2](https://x.com/SolBunks/status/1948997779340050444) · [Source 3](https://x.com/SolBunks/status/1950478338297880984)

DEX Screener community order payments: approved 2025-07-25. [DEX orders](https://api.dexscreener.com/orders/v1/solana/67Gcb2zHQZKAv7kLXhNkDQRvP6MYW6MZRAcahKjybonk)

Reward address `9WwTWjimpoo3tioNVkcHowNnqxmJrqpJPKgKdbUVDYpQ`. First observed activity 2025-07-25, most recent 2026-01-03. [Previous activity](https://solscan.io/tx/2gcPqm6N93VKDra9Y1W7SVvhA5aS9wVZ5dD518njMTok1nitF8knhZuU6erRv1TjPJbamKdqurP9FVUm92ZGrrB2) · [Collection at snapshot](https://solscan.io/tx/pEaninFhCBhnhQgR7wh1wssWFd2AXG4PfDqNnfBpGhnECryDT3PmpNvLTEvbTnPytLUTnp9AZ8UdfzKGKVaQUch) · [Verified migration](https://solscan.io/tx/4J5JDDiZ9pyg2HTz7Sfs8oFYcBBJXHEz2xhyi8ncXYMknUc42otdXU1XqWhStVuy23XVPJ3vfbQwbRW6YyWSfHS1)

#### Beliefless Coin (BELIEFLESS)

Mint `5XZBbACeyyhTH2NdkwbARQJiKRCT97LCmQGGmFx9bonk`. Launched 2025-08-10 by `ArfVe1K5gt5zsxzRCWSQeWc1rJSJjZzuuYxmvRh71mMQ`. Migrated. Current BR336 delegate `D4ABi8msCabnJzjm5PX22kcB3xk5TFMbYik8D7PyHBsR`. [Mint](https://solscan.io/token/5XZBbACeyyhTH2NdkwbARQJiKRCT97LCmQGGmFx9bonk) · [Pool](https://solscan.io/account/BEig3L2BMKd6bBCQ4b9Nbw3A2YGRfGw895Ve3z5nVttY)

Published treasury address matches assigned wallet. The whitepaper documents community takeover. Approval correspondence was not located. Public representative: Beliefless Coin community treasury. [Source 1](https://thebelieflesscoin.com/Whitepaper.pdf#page=2)

DEX Screener community order payments: no matching order in this response. [DEX orders](https://api.dexscreener.com/orders/v1/solana/5XZBbACeyyhTH2NdkwbARQJiKRCT97LCmQGGmFx9bonk)

Reward address `4LdXbWxrAmG3rAiWY6V3SkT4wgsB9ViSc3QN2Rq5EM73`. First observed activity 2025-11-25, most recent 2026-01-14. [Previous activity](https://solscan.io/tx/2EnF4zACkwuvZ8ZJzt4i4EkTToUnBXGnpDtxjbmSAxQFWZjFzKyMozRyRrLGq89yrgExeQfengG1uRCB9KSti4ym) · [Collection at snapshot](https://solscan.io/tx/2CYZTv87oP4QRyeqqVwtZg86PvtSFK1rqbxfysFRc9J5x1ywhgWjgy4Lit67M8fA2gcSLNb8UytVs6gSUuhvmL46) · [Verified migration](https://solscan.io/tx/3nSwkpcoeboV3LtZKRCBLoe25p7NYPHpK42uQr7Jm5HWyPhmHMtU6pjBipy2pTFv34pt6Nm19ybFXWt6LheLHqJS)

#### Momo (MOMO)

Mint `G4zwEA9NSd3nMBbEj31MMPq2853Brx2oGsKzex3ebonk`. Launched 2025-07-07 by `h28VBbXEVKWk1MvTJiNQNhfwjBZRoW3SLx3WnAxNJnD`. Migrated. Current BR336 delegate `63P1LP58N8fZkEvBfMwfvtvMzrqT3hgq5ZSrAzUUQrvw`. [Mint](https://solscan.io/token/G4zwEA9NSd3nMBbEj31MMPq2853Brx2oGsKzex3ebonk) · [Pool](https://solscan.io/account/EPVwQEJCnenVSNYECMA2955BGTqJk2ptXuggrvtiFFG2)

Public project describes a CTO. December narrative/order predates neither the July pool nor the October delegated-wallet assignment. Approver and identity of the delegate remain unverified. Public representative: MOMO community, individual unverified. [Source 1](https://opensea.io/token/solana/G4zwEA9NSd3nMBbEj31MMPq2853Brx2oGsKzex3ebonk) · [Source 2](https://alphagrowth.io/ko/spaces/looks-good-send-it-bonk-szn-ep-39-w-momo)

DEX Screener community order payments: approved 2025-12-15. [DEX orders](https://api.dexscreener.com/orders/v1/solana/G4zwEA9NSd3nMBbEj31MMPq2853Brx2oGsKzex3ebonk)

Reward address `4mezWTd8CGyBjmP2qP6V1xV3KZ1V7wcTBxzTeDfdLAEQ`. First observed activity 2025-07-07, most recent 2026-12-11. [Previous activity](https://solscan.io/tx/26bSqQe6pmH1AAY2vSB8PPUq7644vMmYcnZxngWJne9vr5wnPC8uSQuijAxonNbhyWwE8U9VRwFer7E7hpk3CWsn) · [Collection at snapshot](https://solscan.io/tx/53GLPGCibUUUEaBEDQnrnYCQGNuCh84z7cTfvG7Ue1dVtK6ngaVXz96jANg8Uqqd9DHmyZTgfDBhQLENk9dja5HJ)

#### Valentine Grok Companion (Valentine)

Mint `9GtvcnDUvGsuibktxiMjLQ2yyBq5akUahuBs8yANbonk`. Launched 2025-07-16 by `B8WicPqBgrGmAa8QMQgdJCFFFAAaPbSxzLUG9dW6WstF`. Migrated. Current BR336 delegate `B7vEr7Geo9opCsffYX8ytP7YzphVEdCvPzMfCf9u14ps`. [Mint](https://solscan.io/token/9GtvcnDUvGsuibktxiMjLQ2yyBq5akUahuBs8yANbonk) · [Pool](https://solscan.io/account/44goD5iUuiUK5xuGHDnW4jPHehADwtYnxr8qxGi2XYsR)

Project page and DEX order corroborate a community claim. Two signed beneficiary assignments are evidenced. Public representative: Valentine community, individual unverified. [Source 1](https://link.me/valentinesol)

DEX Screener community order payments: approved 2025-08-13. [DEX orders](https://api.dexscreener.com/orders/v1/solana/9GtvcnDUvGsuibktxiMjLQ2yyBq5akUahuBs8yANbonk)

Earlier observed change: [2025-07-20](https://solscan.io/tx/5MDd7nzPS4NbddekP1H8sgk4Nrh8tqLdyLh4PX1SjbbSGiot1tRzD3Wq7PqxEKg2vXt3RdFvywcpmzP85EiAA11w) to `7H6WFWbtQQ2v1Mx869z7SwonEUwhzHf8pdy3vQc5zeMh`.

Reward address `6bEHcukMWF2HFNjj9JiLf6xSJMwK4HDXQkqmZ5tfHcVp`. First observed activity 2025-07-16, most recent 2026-12-07. [Previous activity](https://solscan.io/tx/34xyiHyU1zTNtogypZVCvimbVDQaaL4Ch19Xq8QtkhTd4s74R3f7czBPpqQeCYF3bK1SK2qjyhcuS6ibaAncgbma) · [Collection at snapshot](https://solscan.io/tx/2mXaDip78h2fuqqvpVZhzvgtN6ZtBLPuggNVqXC9FqCAkyN2cUi7rC2TRNS2UaXBucA25A8M2WasrEHaXbUPtGmy) · [Verified migration](https://solscan.io/tx/dDdHPCHhDubsGbc7ryFijumv8i9m2jM4r5uL9zQfce5EKMUWWZy1ALsDZemHQbnNyuzS9SiFPVgyMbsev2YuNMX)

#### Ani Grok Companion (Ani)

Mint `9tqjeRS1swj36Ee5C1iGiwAxjQJNGAVCzaTLwFY8bonk`. Launched 2025-07-14 by `Gj4s6v2LRLnhkDgZ7MAEU8VTgqygBFVJJh2odKNdGqWZ`. Migrated. Current BR336 delegate `EunuT42mpekuFtCBp88h7ra4hZpTEYWArLkR3SE4WDDc`. [Mint](https://solscan.io/token/9tqjeRS1swj36Ee5C1iGiwAxjQJNGAVCzaTLwFY8bonk) · [Pool](https://solscan.io/account/8ujpQXxnnWvRohU2oCe3eaSzoL7paU2uj3fEn4Zp72US)

DEX profile/order supports community label. On-chain assignment occurred later. No original BONKfun approval notice recovered. Public representative: Unverified. [Source 1](https://www.codeflex.si/cto/9tqjeRS1swj36Ee5C1iGiwAxjQJNGAVCzaTLwFY8bonk/)

DEX Screener community order payments: approved 2025-07-14. [DEX orders](https://api.dexscreener.com/orders/v1/solana/9tqjeRS1swj36Ee5C1iGiwAxjQJNGAVCzaTLwFY8bonk)

Reward address `GL2Wtmgs73bPQ7yJz9udmxx8MkSW1fUH1mnJ4YFYdVff`. First observed activity 2025-07-14, most recent 2026-12-11. [Previous activity](https://solscan.io/tx/4bTStuHQgL6QqDwiiV6Q7JRcD6q3oZ3DyzycpvcfRjDPPwG9NaQXiBDfevhcYF7Rkj2WZKaRRt98WFh9xSJupWgn) · [Collection at snapshot](https://solscan.io/tx/3dFzZDZMe9S7FnL5w9rknTLBHUC94MkKRNhvfKtEbgm3aswY36DyJd8Z4VhHfQUQZVZnhAbJUjvTnQcE2pvY9G2V)

#### CryBaby (CryBB)

Mint `FP2XnGpqP5opNZujB6KPpXYWSAwq7BbTUVUnRij1bonk`. Launched 2025-06-09 by `Crytp7oEtbA4gkh6B6Mgvx5Yz28AKEdTLvKFj2apMALQ`. Migrated. Current BR336 delegate `CxE8x6ZRvZhHtBuRL6VkA3dkZkcJUFz2MhwZeSg1sXvL`. [Mint](https://solscan.io/token/FP2XnGpqP5opNZujB6KPpXYWSAwq7BbTUVUnRij1bonk) · [Pool](https://solscan.io/account/2tsj3yf94wPE83weh13V7WW7wJshgz6zP4ZSDkhzd82N)

DEX approved community order with a payment after the signed assignment. No independent wallet-identifying acceptance notice recovered. Public representative: Unverified. [Assignment](https://solscan.io/tx/2BQJ1MAuLN6GdEUJzEvfTseKkqAb9z2XtHNL1tv528tNwE9tsguUaSSekqLZ4bk6eAXeyTVn63AdrGDWSCJqnUBD)

DEX Screener community order payments: approved 2025-10-16. [DEX orders](https://api.dexscreener.com/orders/v1/solana/FP2XnGpqP5opNZujB6KPpXYWSAwq7BbTUVUnRij1bonk)

Reward address `2miiCAtqeYNVvd8tYw3N9PVfCXZkg9LuQ5FpsTJESm3y`. First observed activity 2025-06-10, most recent 2026-09-13. [Previous activity](https://solscan.io/tx/8C8HQTfhYtVcRL58L69qNHAWuuhF24ge33oJW6Jer1SNbP8ozfUhMah7Pz98hTn1noqrkgEEdLZbjaAvYc9aVQZ) · [Collection at snapshot](https://solscan.io/tx/2V1rxVqZz7AJsksxT4N3e4yzbXxZA4oWEJFatKdN4YipdDUBoL5pNXQRKZMRZJdmVbXiTBHcNX8RUtQBSLhB4GGs) · [Verified migration](https://solscan.io/tx/3o1LCuobBThrC2tYcBrAwJ1yVSFrGSJe7JKE7L2P7BSdK7d8dRAE1AsngRqaWy4mhL4stTp37UReBHcoTjivrfMC)

#### Company (Company)

Mint `Hv69wUkD225TYq111eAar9CtjhNpzBTRFpHkpY3pbonk`. Launched 2025-07-02 by `DVuSekWTCbxS9GfoeQiHf18RuH9bHLT6WoSi6uSifE4G`. Migrated. Current BR336 delegate `FxnyFij3vscKjvFrKg24FqhFWvnjg2tFj22tHbtT3QKW`. [Mint](https://solscan.io/token/Hv69wUkD225TYq111eAar9CtjhNpzBTRFpHkpY3pbonk) · [Pool](https://solscan.io/account/EdnK98rDXiRVW5Lr5Ru75xD4jgCviDHfeRbTzbmbbDvU)

DEX has both approved and cancelled community orders. SOL mint is distinct from the later USD1 Company project. No BONKfun decision document recovered. Public representative: Unverified. [Assignment](https://solscan.io/tx/5Ddv6suGvEtHPeUSmvsvEma8M7qsrje5myJAvELB62LScieEP4PX1aHvKGcygSnjrvUGeZAw5MXuUVyLDfDzmRhk)

DEX Screener community order payments: cancelled 2025-07-04, approved 2025-07-03. [DEX orders](https://api.dexscreener.com/orders/v1/solana/Hv69wUkD225TYq111eAar9CtjhNpzBTRFpHkpY3pbonk)

Reward address `648sv4YeHaFpDS6XxtMTPBbHjjJv25dThwoCp4QYBga2`. First observed activity 2025-07-02, most recent 2026-09-30. [Previous activity](https://solscan.io/tx/64hviZpcq26adNM198oijyFK5YHDNTTDXAedAutqqxo5upWvgd8bc9MZA4KvNEKfBSt6Y2ErsQG5vAAzvPchrBtA) · [Collection at snapshot](https://solscan.io/tx/5fQc5nRjTGQn6YyusEM9gsqtStj2KNYTgt1jLjayf3eXpEdRZyXe3aqLvJ8p4JLCb58xftUiihKtZp4gbLcKGAjd)

#### just memecoin (memecoin)

Mint `4daoTLufDmV3ods48Zh8rymaZKBLtgEvuH9qALYLbonk`. Launched 2025-04-30 by `9k7FuqBkVVwfKQ3EpEHGRVnGchpeXKtWYhzPajUPXg98`. Migrated. Current BR336 delegate `93Zj8tbqZ5qwVJxQKJNcKnqwNuyGEka9dyEYPJwqPVip`. [Mint](https://solscan.io/token/4daoTLufDmV3ods48Zh8rymaZKBLtgEvuH9qALYLbonk) · [Pool](https://solscan.io/account/2kv6hkaAiJ9vC7XHL8PfZxELcFeKJW9o8zx3XL155gM3)

On-chain delegation candidate. Publicly available evidence did not identify a community decision or a corresponding DEX order. Public representative: Unverified. [Assignment](https://solscan.io/tx/2auuixdnqdPknrRAKU5C75THTqKYg2XP2Zy74rFR1E3nPdiBG9CM9eAxxKgmoqSFrCLETVW24kyQAZVM9jegynki)

DEX Screener community order payments: no matching order in this response. [DEX orders](https://api.dexscreener.com/orders/v1/solana/4daoTLufDmV3ods48Zh8rymaZKBLtgEvuH9qALYLbonk)

Reward address `DBuu6QdNjieFDQYKaFQD1JsjSN9maXqj39jo15452uii`. First observed activity 2025-07-04, most recent 2026-12-02. [Previous activity](https://solscan.io/tx/NhePm6GrcDCxug8WPULwvcWLV73fq1eQQVha91Uqfb1BF2E6vXUgdU1SA7EWECGM748A55ftyTKzMFRd2CdRDhg) · [Collection at snapshot](https://solscan.io/tx/2LJ74jW1t73JokqXorT36F2di8iHtyQ3PDiYHAJmuT56w6DMqBMwr4ziKD8f2aan3M2pSR9cZmq8MMFFfd7dM4iq)

#### Capybara (CAPY)

Mint `7VENy6wCjBChAMGpjPQCPYJDeYJGFr5NZUxk7uQ7bonk`. Launch 2025-07-08 12:57:48 UTC, payer and creator `EaW68tDG8GKZFHjFJzd1hP4WwV8jYoeBR6MgbLKt9rs3`. Graduated CPMM `9grDkuZggLTSapbdcmSFBpqGZb3iP4ZiSDAiQeeW9D3R`. Original creator still recorded on LaunchLab. [Launch](https://solscan.io/tx/s69z6fdkVGyq5ooUq2udh8BJnP4bAszZ3i42hPUvQBwBYkeUK7dXxqUY2HqykdsBoRwbi516FCiRsyqwjp8qe9x) · [Pool](https://solscan.io/account/Aru3p7qQTcNHkTXy8rfpV7LWWqLiB7ruMACuam4TayoH)

The project reports working with BONKfun to reroute creator rewards, announces its submitted request and publishes the exact community multisig matched by the setter and following payment. Public representative: @thecapytoken; project named @bobdotjpg, @cryptoklotz and @008Nate as multisig signers. On-chain multisig threshold and signer list unverified. [Public source 1](https://ngntipkolamrenang.twstalker.com/GerladC_)

Reward record `BYCqCvcweAEnJ9jYQ4r4vyxkeiiMtSp6bZwfDihL4For`, delegate `GWYGwTnNppAgbN4dYrDtC8toTQ1nzi23dUCEfTRfRNM6`. Activity from 2025-07-08 through 2026-12-10. Latest tracked recipient assignment 2025-07-18 18:40:25 UTC. [Previous receipt](https://solscan.io/tx/4fWnz7rpUTpYeBA7tnhptQAVubwRKi4DyxYmFwgQSxPCTFhe7GQg6hLMRYmEaPgnqSKVrTGKWeiCMH8sT4gjUaQy) · [Assignment](https://solscan.io/tx/4ztBSxQGszBfg22JNAW5JKqrQtLz1AcwPUkeFiSw6Tcmsj8p7878Lxew9MaN6cpRZYiH9EwvjsTm7H5wK5hLx8At) · [Next receipt](https://solscan.io/tx/41GFyvpeduYNAJUZmfFoFvroxqwyh4cNzHBePvAFScgaGnaT6mD1aLkXfB6ZfwJvnW2FAmKXuYvTJzgDxo9UtBXr) · [Collection](https://solscan.io/tx/mS9fhqWkHZbK6QEmFykA3MLruJXB1utqymcXYQQP2SqKMQz3PVigEH8QpzEySPYwofKprijZucBncGkD6oLbNev)

#### SLEEPLESS COIN (SLEEPLESS)

Mint `4SngaZ3N9ELjCqh6P3MeA3r4Hi2Dx1MDn2H4ijcDbonk`. Launch 2025-07-19 08:29:57 UTC, payer and creator `5SHDP8NgLMegGCKSAQF775DR6JaQa2XxjkXq9xhGEd6`. Graduated CPMM `HtmCNaEGiZiafkaPM1AV639V1cgHZQPeTHb9o69WQSGc`. Original creator still recorded on LaunchLab. [Launch](https://solscan.io/tx/2JwqNuDKtEGptBeyS9G3uSkfrxcd7kQwaSzGEAvBjxUEoMRaJXQFkVswGreR4yDR6DRi6SSqXQSdkJExCPrNAKPp) · [Pool](https://solscan.io/account/GQ8z4YUJvsx9G7x4FyEyQU4LYgWbkw9XTxVBUEHYGqMG)

The community reports a completed BONKfun reward transfer after two days of contact. The identified Sleepless coin has a signed change and a subsequent payment. The published statement did not specify its wallet. Public representative: @996gang (archived community statement) [Public source 1](https://ngntipkolamrenang.twstalker.com/cryptor_jj) · [Public source 2](https://www.coingecko.com/en/coins/sleepless-coin)

Reward record `6njxaqjGqVcs6xLhdGHYVFHnUzqBvqSWYmSS7JVMTMQs`, delegate `SLph93GMShb8FH3ymJFML5K4hUEYDFxVoRbRDfEfkb4`. Activity from 2025-07-19 through 2026-06-29. Latest tracked recipient assignment 2025-07-22 21:37:35 UTC. [Previous receipt](https://solscan.io/tx/22epoFoDLPn8QgFQsk99rxTNFpGSG2Ry9Hs3WaVVE37Qk6EYHYAVQYsf4uv8fVV9pdheNkn5ToZJQ9muaMoYTVkN) · [Assignment](https://solscan.io/tx/5qSx2hQNriDZupFuf4PyFmATuJT2HJwucnVi6t5Ck1KeVJVuWjrMdZrSdctYj2Ys7HtrJaaFoNvLD8xNZPmy6KAg) · [Next receipt](https://solscan.io/tx/29mvoY1dcv4XfZbM9HhsRV2XZAw3QrEYNKjMxwcQ93CwKxmyDPqscXD62szzCfGaFaY3eutMjdmgyQtxmnbPtBpZ) · [Collection](https://solscan.io/tx/5GJUqAMeMQYEvKnSDpNkAz8wTp8XXZrMmp6WoabTUMJ1s7xghMtYM8NXDht6dQSZE2VeMpQ5Vh3Bi7EYhvNiwY2M)

#### Friendly Takeover (FTO)

Mint `CgryN6PvwKpzXH2NULHYDeLdWvnfcULsa9zRnAzsbonk`. Launch 2026-02-27 19:15:07 UTC, payer and creator `F5Ue6NKAZwRqhHjRN3u6feLdEuuXqV2q6bhMuaB9w1Jk`. Graduated CPMM `DocNy8vwmWa1PuqLC5dPXythKFdNm2SsU7LC1Pjo6Sqb`. Original creator still recorded on LaunchLab. [Launch](https://solscan.io/tx/B3E9hTQUaQyCF3aRkLsV6JrWNQ2TLexYwYeXbFaVB8kKgCSjc4v8tB7ANSVjjDUR22FqUjrAjtyEwT9DtgfDA2p) · [Pool](https://solscan.io/account/Ax8kLpoVyZsrChv6ng4TVLqPMiJs6SXxZQHPwTcHuCLR)

Confirmed signed assignment and USD1 payout; public community approval not established. The token name is not evidence for a CTO. Public representative: Unverified [Public source 1](https://launch-mint-v1.raydium.io/get/by/mints?ids=CgryN6PvwKpzXH2NULHYDeLdWvnfcULsa9zRnAzsbonk)

Reward record `2c2DzbrCy2KawKCvYsmz6AS44tXujmApamhatVEkdW9y`, delegate `GFBr2Gcn185ApwYmMA4eYwegd7sS9ogcHo1r5wTNXDqk`. Activity from 2026-02-27 through 2026-05-28. Latest tracked recipient assignment 2026-02-27 20:50:08 UTC. [Previous receipt](https://solscan.io/tx/5AgDH7GjWq8C7A8sCk1iXi2BHcQtvXYGXV5LEmFndBc8MGyjovxSTksibQMdELkkUi64oLJic29JiXGgLes7NSkZ) · [Assignment](https://solscan.io/tx/4Umnzx36HSMJcasmQxbGfsxiaKjU1Ntzf6f5pnnPAjAmULeJbtUtCnVAPtSfTuysJ7itruc5mFR9i8EGC5dFmEoG) · [Next receipt](https://solscan.io/tx/bv4naWxmW43U3Rd71Sgxi9LX7NF1xyyDdG5V9aMoQJmT8MX9VrCHnXanHMWERj4DWT6rmAZxUxPzZC11xKkPPfn) · [Collection](https://solscan.io/tx/5C3tt4exADGTni7dYHu36wYkGsGTncqRCA1eTu5v98Pzwg6186qK6Cfez1VLCRDh1UNbZdiQHmGA5Bcri5Kt9aKd)

The December 19, 2025 approval testimony by @wassplol is a separate lead. Its public text links to a recognition poll but omits a mint. The attachment was not verified, so it is excluded from all token counts. [Poll](https://x.com/wassplol/status/2001872551447007396) · [Approval statement](https://x.com/wassplol/status/2002140168569151750)

## Reproduce one primary receipt

This PowerShell request reads the BUNKS setter directly from Solana mainnet. Expected slot 356326745, one top-level signer, and one BR336 instruction whose base58 data `2` decodes to the single byte `01`. In the successful reply the rewards account is writable, both pools and the new delegate are read-only. The network fee is 5,000 lamports. [Solana RPC contract](https://solana.com/docs/rpc/http/gettransaction)

```powershell
$receiptRequest = @{
    jsonrpc = '2.0'
    id = 1
    method = 'getTransaction'
    params = @(
        'HYT2uErMx9QMyHJaC2bkWMPCsTTBxXhwkWVRrGAbL8MgAwTPWTouCw4UgU8wQFSQRUUQt5UFh4FvSTheZSyVh2u'
        @{ encoding = 'jsonParsed'; commitment = 'finalized'; maxSupportedTransactionVersion = 1 }
    )
}
$receiptBody = $receiptRequest | ConvertTo-Json -Depth 6
$receiptReply = Invoke-RestMethod -Method Post -Uri 'https://api.mainnet-beta.solana.com' -ContentType 'application/json' -Body $receiptBody
$receiptReply.result.transaction.message.accountKeys | Select-Object pubkey, signer, writable
$receiptReply.result.transaction.message.instructions | Where-Object programId -eq 'BR336QJpcFE9a5DEnMSmjG3kNPzto4fyp32xdjZFAVTx'

```

For a payout use the following signature from the case table and compare pre/post native lamports and SPL balances by account owner and mint. For the public state snapshot, decode `data_base64` in [ONCHAIN_EVIDENCE.json](ONCHAIN_EVIDENCE.json) and compare its SHA-256. Each account has its own context slot. ProgramData snapshots retain the 45-byte loader header rather than the complete executable binary.

## Q4 control — Barron

[The Barron investigation](PRE_GRADUATION_CTO_BARRON_ANALYSIS.md) is recorded separately under `barron` in [CTO evidence](CTO_EVIDENCE.json). It does not increase the count of confirmed assignments. It demonstrates how two initial wallet roles, a shared creator vault and independent LP fees could be confused with a takeover. See the contemporaneous BUNKS collection in the same window for comparison.
