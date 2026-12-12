# Relay · Solana launchpad

[Independent](http://127.0.0.1:4173/#independent) opens [mainnet setup](../independent/README.md#mainnet-setup) for an Anchor bonding curve with reward reassignment and Raydium AMM V4 graduation. It can request wallet approvals that spend real SOL. The [local preview](http://127.0.0.1:4173/#vm) stays in an offline VM with synthetic balances. [LaunchLab](http://127.0.0.1:4173/#launchlab) continues to use the existing Raydium program on mainnet.

## LaunchLab on mainnet

Relay creates a **new token** through Raydium LaunchLab. Wallet A approves the launch and pays the SOL costs. **Wallet B is the recorded LaunchLab creator** and supplies only a public address. A fresh mint key signs in the browser. The app asks for no wallet secrets.

This is an independent local interface. Use it only with a creator address you control or have permission to designate. A remains the visible payer and signer. Explorer labels can differ. The creator field makes no claim about who owns the project, earns an incentive or controls its metadata.

## Open the launchpad

Use Node.js 24 and a desktop browser with a Solana wallet that supports signing and sending on mainnet. From the repository root run

```sh
cd launchpad
npm ci --ignore-scripts
npm start
```

Open [Relay on this computer](http://127.0.0.1:4173/) in the browser with your wallet extension. The server binds to loopback. If it is already running, just open the link.

1. Enter a new name and symbol. Choose **Upload image & metadata** to create a public JSON link, or paste your own. The form starts empty. The limits used here are 32, 10 and 200 UTF-8 bytes for the name, symbol and URI respectively.
2. Connect **Wallet A** and enter **Wallet B**. Use a distinct Solana public address. Verify every character. Off-curve addresses require control through their program. The interface accepts unused addresses and ordinary empty-data system accounts.
3. Select **Review launch**. This creates an unsigned preview with a fresh mint. Check A, B, mint, metadata, fees and estimated SOL debit. Refreshing the review generates a different mint.
4. To proceed, confirm the details and choose **Launch on mainnet**. Check the wallet request before approving. Approval can spend real SOL and create a permanent public token. A failed transaction can still cost a network fee.
5. Open **Launches** to check the result. Wait for **Launch verified**. If the wallet disconnects or the result is uncertain, look up the mint before retrying. A second launch creates a separate token.
6. On a verified receipt, select **Check Pump.fun** to compare the public DEV profile with Wallet A and Wallet B. This optional read sends only the public mint to the listing site through the local server. It displays the observed source, program and platform when the coin data and DEV link agree. A missing listing or changed page format can prevent a match. Reopen the receipt for a fresh on-chain graduation check.

## Metadata

Use your own public HTTPS or IPFS link. Relay checks the link format. Open the link yourself to verify its contents, availability and artwork before approving. The URI is public on-chain. Use a permanent host and keep credentials and temporary sharing links out of it.

- **Pinata setup** — The local server reads `PINATA_JWT` or `LAUNCHPAD_PINATA_JWT` from its process environment, then `launchpad/.env.local`, then the repository root `.env.local`. The first configured value wins. Use an ignored local file and refresh the page after editing it. The browser receives only an upload availability flag. Keep the JWT out of the form and Git.
- **Upload image & metadata** — Choose or drop a PNG, JPEG or WebP file up to 3 MB, check the preview, enter a description and confirm publication. Select **Publish image & metadata**. The [Pinata upload API](https://docs.pinata.cloud/files/uploading-files) stores the original file publicly and then the JSON with its public image link. Remove sensitive embedded details from your image first. This uses Pinata storage independently of any token launch. If JSON publication fails, the image can remain public.
- **Review** — Relay fills the metadata URI and shows links to the image and JSON. Check both. Changing the token name or symbol clears the generated URI so you can publish a matching version. Existing public versions remain on IPFS.
- **Export JSON** — Select this tab or use **Create metadata** when Pinata is unavailable. Supply an existing public image URL, download `metadata.json`, host it and paste its public link into the form.
- The server reads `LAUNCHPAD_RPC_URL` from its process environment if you supply a dedicated HTTPS mainnet endpoint. The default is Solana's public mainnet endpoint. The selected RPC sees the proposed public transaction during simulation. Keep all credentials outside the project.

## What gets created

New launches start on the bonding curve. [Raydium's current instructions](https://docs.raydium.io/products/launchlab/instructions) require CPMM for new pools. The original `initialize` call and new AMM V4 destinations both failed [unsigned mainnet checks](../research/phase-01/RAYDIUM_LAUNCHLAB_DEEP_ANALYSIS.md#current-launch-compatibility). Relay cannot preset graduation or ask Pump.fun to display a particular wallet, source, program or platform. If your launch depends on B appearing as DEV there, do not approve a paid launch on that assumption.

The app uses the [Raydium LaunchLab instruction layout](https://github.com/raydium-io/raydium-sdk-V2/blob/e7e5cabe9e3befbb80f96bb36f0a54f445dba029/src/raydium/launchpad/instrument.ts#L135-L242) and [December 7, 2026 IDL](https://github.com/raydium-io/raydium-docs-v1/blob/2d040c47b2a5c8117c030102798c9ed9660b7f22/public/idl/launchlab/2026-12-07/raydium_launchpad.json). It constructs two compute budget instructions and one `initialize_v2` locally.

| Setting | Value |
|---|---|
| Program | `LanMV9sAd7wArD4vJFi2qDdfnVhFxYSUg6eADduJ3uj` |
| letsbonk.fun platform | [FfYek5vEz23cMkWsdJwG2oa6EphsvXSHrGpdALN4g6W1](https://solscan.io/account/FfYek5vEz23cMkWsdJwG2oa6EphsvXSHrGpdALN4g6W1) |
| SOL curve configuration | `6s1xP3hpbAfFoNtUNF8mfHsjr2Bd97JxFJRWLbL6aHuX` |
| Supply | 1 billion SPL tokens, 6 decimals, 79.31% offered on the curve |
| Graduation | 85 SOL target, CPMM migration selected |
| Purchases and vesting | No initial purchase or vesting |

On December 12, 2026 the live curve rates were 1.25% platform, 0.25% protocol and **0% creator**. Relay reads them again for each review. Selecting B at creation does not assign a CTO delegate, transfer an existing creator identity, or arrange automatic rewards. There is no guarantee of BONKfun listing or any particular Solscan label.

## Verification and limits

- Before approval Relay checks the network, route, two required signers, B's read-only status, the simulated pool creator, supply, vaults, mint and the payer's balance change. It rejects estimated debits over 0.04 SOL. This application limit applies to the simulation. Final on-chain costs can differ.
- For token launches the wallet handles authorization and submission. The general RPC endpoint permits allowlisted reads and unsigned simulations. The separate independent deployment endpoint relays only wallet-signed messages matching its own one-time build review. The in-memory mint key stays in the browser. The last 30 LaunchLab public receipts are local to the browser and origin.
- A verified receipt requires a successful finalized transaction, the expected initialization accounts and the matching LaunchLab pool. RPC outages or unavailable historical state can prevent verification.
- An unsigned mainnet browser preview at slot `480586054` estimated 0.0153906 SOL in total including 0.000014 SOL in network and priority fees. No real wallet approval, broadcast, paid launch or live IPFS upload was performed during development.

Run `npm test` for offline checks of encoding, roles, receipts, configuration and Pinata requests. With the app running, `npm run check:ui` uses installed Chrome in a clean profile. When uploads are enabled, it intercepts the publish request locally to test the file picker, drag and drop, consent, preview and automatic URI entry. Neither command uploads files to Pinata, signs or submits transactions.
