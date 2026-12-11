# BONKfun system architecture

Evidence cut-off 12 December 2026, Asia/Colombo. The baseline is the public production client, Raydium’s published interfaces and finalized Solana accounts. A domain or program authority identifies a technical boundary. Legal ownership, hosting arrangements and database contents require separate evidence. [source registry](SOURCE_REGISTRY.json) [finalized mainnet evidence](ONCHAIN_EVIDENCE.json)

```mermaid
flowchart TD
  Wallet["User wallet • message signatures and transactions"] --> UI["BONKfun Vue client"]
  UI --> Identity["BONKfun authentication, profiles and social links"]
  UI --> Create["BONKfun upload and launch builder"]
  Create --> Store["Image and metadata storage / IPFS gateways"]
  Create --> Wallet
  Wallet --> RPC["Solana RPC / subscription provider"]
  RPC --> LL["Raydium LaunchLab • platform, pool and vault accounts"]
  LL --> Mint["SPL mint and metadata"]
  LL --> CP["Raydium CPMM • migrated liquidity"]
  CP --> LP["Raydium LP lock / Fee Key or burn"]
  LL --> Index["Raydium Launch Mint and History services"]
  CP --> Index
  Index --> UI
  Market["Market data, charting and chat providers"] --> UI
  Community["Community representative"] --> Review["BONKfun operator review • public contact observed"]
  Review --> Operator["Authorized reward assignment signer"]
  Operator --> BR["BR336… reward program • per-pool beneficiary"]
  Executor["Collection transaction payer"] --> BR
  LP --> BR
  CP --> BR
  BR --> Recipient["Creator or community reward wallet"]
  BR --> Rewards["BONKfun creator rewards view"]
  Rewards --> UI
```

Arrows show observed data or value dependencies. The link from review to transaction represents the BUNKS case. Private queues and the identity of the service that schedules collections are unresolved. [create view](https://www.letsbonk.fun/assets/CreateTokenView-Cr8UwPpM.js) [creator rewards view](https://www.letsbonk.fun/assets/CreatorRewardsView-D86QYzpH.js) [BUNKS team’s approval statement](https://x.com/SolBunks/status/1950478338297880984) [BUNKS assignment transaction](https://solscan.io/tx/HYT2uErMx9QMyHJaC2bkWMPCsTTBxXhwkWVRrGAbL8MgAwTPWTouCw4UgU8wQFSQRUUQt5UFh4FvSTheZSyVh2u) [finalized mainnet evidence](ONCHAIN_EVIDENCE.json)

| Component | Attribution and public interface | What was verified and what is open |
|---|---|---|
| Web client | BONKfun. Vue application, hashed entry and lazy-loaded views | **CONFIRMED BY OFFICIAL SOURCE**. Routes implement creation, coin detail, home, advanced discovery, profiles and rewards. A public asset identifies the shipped client version by SHA-256. Server framework and deployment topology are private. [BONKfun app entry](https://www.letsbonk.fun/assets/index-CgMZk6UN.js) [source registry](SOURCE_REGISTRY.json) |
| Wallet and login | Wallet provider, Solana, BONKfun account service | **CONFIRMED BY OFFICIAL SOURCE**. Client requests a challenge, signs a message, verifies with the service and uses a session token. Separately the wallet signs transactions for chain operations. Social OAuth and wallet keys have different roles. [BONKfun app entry](https://www.letsbonk.fun/assets/index-CgMZk6UN.js) [profile view](https://www.letsbonk.fun/assets/ProfileView-Cfni8JUi.js) |
| Creation, storage and address selection | BONKfun storage and launch services, Raydium program, external gateways | **CONFIRMED BY OFFICIAL SOURCE** for visible upload and build interfaces. The app uploads an image and metadata, receives identifiers/URLs and requests a transaction from the launch service. Actual deployments invoke LaunchLab, token and metadata programs. Gateway URLs in Raydium metadata include IPFS. Provider persistence and key management are private. [create view](https://www.letsbonk.fun/assets/CreateTokenView-Cr8UwPpM.js) [BONK mint demo](https://github.com/raydium-io/raydium-sdk-V2-demo/blob/e033dd14f597d3946b133135f634127f9127597c/src/launchpad/createBonkMintApi.ts) [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) |
| Discovery and indexing | BONKfun presentation, Raydium Launch Mint REST API | **CONFIRMED BY OFFICIAL SOURCE**. Mint lists, filters, search and by-mint lookups are distinct resources. The interface filters platform addresses. A launch being indexed and being featured by a branded client are separate outcomes. [home view](https://www.letsbonk.fun/assets/HomeView-DNtUOka6.js) [advanced view](https://www.letsbonk.fun/assets/AdvancedView-DfMI9Wuw.js) [Mint API](https://docs.raydium.io/api-reference/launch-mint-v1/overview) [platform configurations](BONKFUN_PLATFORM_CONFIGURATION.md) |
| Live updates and charts | Solana RPC subscriptions, Raydium History, charting library, quote data and a Birdeye-related route | **CONFIRMED BY OFFICIAL SOURCE**. The coin client subscribes to account changes, supplies candles/history to the chart and handles graduated pools. Discovery also refreshes via HTTP. A private market-data aggregation pipeline and universal latency guarantee are **UNCONFIRMED**. [coin view](https://www.letsbonk.fun/assets/CoinView-WcfbBssU.js) [advanced view](https://www.letsbonk.fun/assets/AdvancedView-DfMI9Wuw.js) [History API](https://docs.raydium.io/api-reference/launch-history-v1/overview) |
| Swaps and graduation | Raydium LaunchLab, configured migration actors and destination liquidity programs | **CONFIRMED ON-CHAIN**. Mint/pool/vault addresses bind the pre-graduation market. Finalized migrations create destination liquidity. A trade need not originate on BONKfun’s website. Historical destinations and current migration rules differ. [protocol reference](RAYDIUM_LAUNCHLAB_DEEP_ANALYSIS.md) [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) |
| User and creator experience | BONKfun profiles, public socials, favorites/watchlists, trading or comments interfaces; external services for selected routes | **CONFIRMED BY OFFICIAL SOURCE** for client affordances. Site records can vary independently of immutable mint metadata. Comment moderation, profile storage schema and data retention are **NOT PUBLICLY ACCESSIBLE**. [BONKfun app entry](https://www.letsbonk.fun/assets/index-CgMZk6UN.js) [profile view](https://www.letsbonk.fun/assets/ProfileView-Cfni8JUi.js) [coin view](https://www.letsbonk.fun/assets/CoinView-WcfbBssU.js) |
| Community review | BONKfun operator contact and participant announcements | **SUPPORTED BY TRANSACTION EVIDENCE** for the aftermath of BUNKS approval. A public intake/review API, standard form, reviewer console, quorum or appeal rules are **UNCONFIRMED**. [BUNKS team’s contact with BONKfun](https://api.fxtwitter.com/status/1948997779340050444) [BUNKS team’s approval statement](https://x.com/SolBunks/status/1950478338297880984) [CTO findings](BONKFUN_CTO_MECHANISM_DEEP_RESEARCH.md) |
| Beneficiary, settlement and rewards display | Separate Solana reward program, a signing authority, collection payers and BONKfun client | **CONFIRMED ON-CHAIN** for the signer, accounts and recipient movements. The client reads the program’s per-pool records. Attribution to BONKfun’s operational stack is corroborated by that client and community evidence. Private source code, signing arrangements and job scheduler are **NOT PUBLICLY ACCESSIBLE**. [creator rewards view](https://www.letsbonk.fun/assets/CreatorRewardsView-D86QYzpH.js) [rewards program](https://solscan.io/account/BR336QJpcFE9a5DEnMSmjG3kNPzto4fyp32xdjZFAVTx) [CTO case evidence](CTO_EVIDENCE.json) |
| Other services | BONKfun revenue dashboard, separate reward portal, trading competition and external social/chat/streaming services | **CONFIRMED BY OFFICIAL SOURCE** for public entry points. The public client references gated.chat, Kick, optional locking and competition integrations. Their presence in shipped code does not establish continuous availability or the identity of every backend operator. [BONKfun app entry](https://www.letsbonk.fun/assets/index-CgMZk6UN.js) [revenue dashboard](https://revenue.letsbonk.fun/) [bond reward pool](https://rewards.bonk.fun/) |

The on-chain edge of a BONKfun-branded launch is identifiable by its LaunchLab platform account. The stronger evidence for a distinct BONKfun-dependent layer is the combination of a different executable, its account schema in the rewards client, and a signed change followed by payment to the publicly named community. [finalized mainnet evidence](ONCHAIN_EVIDENCE.json) [creator rewards view](https://www.letsbonk.fun/assets/CreatorRewardsView-D86QYzpH.js) [BUNKS team’s approval statement](https://x.com/SolBunks/status/1950478338297880984) [first BUNKS payout after assignment](https://solscan.io/tx/bwgjNxC9cf38wLDpJM7kibyVPKKMQnAJ5f8pz7TGHTbMNzQJ56wkErhL26R4D4RB9iEpUuu9rbpEj2twktMay5y)

## Exposed service boundaries

| Host | Observed purpose | Observation |
|---|---|---|
| `api.letsbonk.fun` | Wallet authentication and user/profile features | First-party client reference; message-based sessions and on-chain transaction signatures are separate. |
| `storage.letsbonk.fun` | Media and metadata creation | Public bundle references `/upload/img` and `/upload/meta`. Public metadata samples resolve via IPFS gateway URLs. |
| `launch.letsbonk.fun` | Transaction construction | Public client references `/launchpad/createMint`. Server implementation and normalization of migration parameters remain private. |
| `launch-mint-v1.raydium.io` | Discovery, search, creator and pool details | Public GET examples include `/main/platforms`, `/main/configs`, `/get/list` and `/get/by/mints`. |
| `launch-history-v1.raydium.io`, `birdeye-proxy.raydium.io` | Trading history, candles and chart integrations | Public coin view selects data paths according to market state; historical provider retention is unknown. |
| `gated.chat`, Kick and Streamflow | Price/social, streaming and optional lock integrations | Client references establish integration points. Account-specific service contracts and operator arrangements were not observed. |

**CONFIRMED BY OFFICIAL SOURCE** for client references. **NOT PUBLICLY ACCESSIBLE** for the private service implementations. [App entry](https://www.letsbonk.fun/assets/index-CgMZk6UN.js) · [Create view](https://www.letsbonk.fun/assets/CreateTokenView-Cr8UwPpM.js) · [Coin view](https://www.letsbonk.fun/assets/CoinView-WcfbBssU.js)

**CONFIRMED BY OFFICIAL SOURCE** for the attributed developer statement. Graphite Protocol describes building technology for BONKfun and overhauling post-migration claims so new USD1 launches could settle on the quote side. The FTO receipts demonstrate that collection path. Attribution of any specific program upgrade key to a company or individual remains unverified. [Graphite developer statement](https://site.twstalker.com/GraphiteProto) · [USD1 fee evidence](FEE_AND_REWARD_LIFECYCLE.md)
