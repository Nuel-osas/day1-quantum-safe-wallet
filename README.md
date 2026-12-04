# Q-Wallet · Day 1

The class app for **Quantum-Safe Sui: Post-Quantum Keys and Moving Your Account Without Changing Its Address** at SuiHub Lagos.

One seed phrase gives you today's Ed25519 key and an ML-DSA-65 post-quantum key. You send with the post-quantum key, then move the classic account onto it with address aliases: same address, same balance, and the classic key stops working. A bonus card puts the ML-DSA-65 key in a 2-of-2 multisig.

Live: https://day1-quantum-safe-wallet.vercel.app

**Runs on Sui testnet by default.** ML-DSA-65 signing (`mldsa65_auth`) has been on for testnet since late November 2026 (protocol 143), and on devnet before that. It is still off on mainnet, which is targeted for early 2027. The header switches between testnet and devnet; the live check reads the flag from all three networks.

## Run it

Node 22+ and pnpm:

```sh
pnpm install
pnpm dev          # http://localhost:5292
pnpm build
pnpm e2e          # clicks through the whole flow in headless Chrome on testnet
```

No environment variables and no server code. The browser talks to Sui over gRPC-web and GraphQL, and to Sui's faucet directly (it sends CORS headers).

`pnpm e2e` options: `APP_URL=https://day1-quantum-safe-wallet.vercel.app` for the live site, `NETWORK=devnet` for devnet, `FAUCET=1` to fund through the app's Faucet button instead of the Sui CLI. Without `FAUCET=1` the script sends 0.2 SUI to the new classic address with `sui client send-funds` from the CLI's active address, which must be on the same network.

## The flow

1. **Create a new wallet.** A 12-word phrase derives two keys: Ed25519 at `m/44'/784'/0'/0'/0'` (what wallets use today) and ML-DSA-65 at `m/94'/784'/0'/0'/0'` (`MLDSA65Keypair.deriveKeypair`). You can also restore a phrase or import an existing testnet `suiprivkey` that already holds SUI.
2. **Fund.** Three ways: the Faucet button (the faucet's proof of work runs in the tab, then 1 SUI lands in the address balance), the faucet.sui.io link, or any wallet. Then fund the quantum-safe address from the classic one.
3. **Send with ML-DSA-65.** The serialized signature the validators check is 5,262 bytes (flag + 3,309-byte signature + 1,952-byte public key), against 97 bytes for Ed25519.
4. **Upgrade the classic account.** Turn on aliases and add the quantum-safe address (both signed by the classic key). Then send as the classic address and remove the classic key from its own alias list (both signed by ML-DSA-65).
5. **Prove the old key is dead.** The classic key is now refused: validators require a signature from the quantum-safe key.
6. **Bonus: quantum-safe multisig.** A 2-of-2 multisig of the classic and ML-DSA-65 public keys. Fund it from the quantum key, then send from it with both signatures (5,370 bytes).

## Verified on testnet, 4 December 2026

Protocol versions that day: testnet 144 (`mldsa65_auth` on), devnet 145 (on), mainnet 144 (off).

Full browser run through the app (`pnpm e2e`), classic `0xa011d455...a4156d`, quantum-safe `0x6690b9d0...c90050`, multisig `0xa1c47b9f...e1dfcd`:

| Step | Signed by | Digest |
|---|---|---|
| Fund the classic address, 0.2 SUI | Sui CLI | DuJzf8Qz54V6Pw6QLjL1J1HXwEgVrDj5FokzPmM9sURs |
| Fund the quantum-safe key | Ed25519 | 96Ar4NJKnrTg1u9S4K2FCgLFm4AmifpHgtMGHZfYFmpz |
| Send with ML-DSA-65 | ML-DSA-65 | 4nXdEGaQbGAsB9Y7AZC1kuJ14vVRLxD2t7cngSJiMSHJ |
| Turn on aliases | Ed25519 | 7jrrkUBJ3WvJC7y3BM6HHqQ73i7V4rbPQDXjFk21xgyt |
| Add quantum-safe key as alias | Ed25519 | 368LZJDFRggPZqT1aZvCdaaRoDD8Qvw3VuPpAyEaYzV8 |
| Send as the classic address | ML-DSA-65 | BVxDAi8tRmn4A7wefuuvPkKLKjEgeN6m3sc8ErwouqY |
| Retire the classic key | ML-DSA-65 | BdTqesVETiN9Tq2KW5pp8XfoVTnYruGV1vM5tPa2HbtG |
| Fund the 2-of-2 multisig | ML-DSA-65 | SK7uLSJDD1DGq7g5pANzcsGHmBFPHGWt6hafHsP3cTT |
| Send from the multisig | Ed25519 + ML-DSA-65 | DBgAs4p7PL56jbYyqpW6rckgn3curoC2JEdr4HaQ8paf |
| Classic key afterwards | Ed25519 | refused: "Required Signature from 0x6690b9d0... is absent" |

The same flow funded by the app's own Faucet button (`FAUCET=1`) also passed: faucet payout `84vE3fAATVfJqwcWtFfwxW8HiozX6dy5tP2QGeWiqsmZ`, then every step as above.

Also checked on testnet the same day with a script: a 1-of-2 multisig signed by the ML-DSA-65 member alone (`AyMhauDYCKNohTKSFAfZhPBs3nFMMivLQ3gyG66F9Vne`, 5,305-byte signature), and a send from an account whose SUI sits only in its address balance, which is how the faucet pays.

The November run on devnet is in the git history of this file (6 November 2026).

## Gotchas

- **Testnet and devnet only.** The same code fails on mainnet until `mldsa65_auth` is switched on there. The live check shows the flag per network.
- **The faucet wants a proof of work.** Sui's faucet (v3) hands out a puzzle first; the app solves it in a Web Worker so the page stays responsive, which took from 6 seconds (in Chrome) to two minutes (in Node) in testing, then pays 1 SUI. The old v2 endpoint answers "CI compatibility is disabled". In a full room, use faucet.sui.io, share one funded account per pair, or send SUI to each other.
- **Faucet SUI arrives as an address balance**, not a coin object. `splitCoins(tx.gas, ...)` still works: the gas is drawn from the address balance.
- **Size.** A post-quantum transaction is about 5 KB larger. Fine for a user transaction; think twice for anything that batches many signatures.
- **Signatures are randomized.** Signing the same bytes twice gives two different valid signatures (hedged signing).
- **Order matters.** `address_alias::enable` and `add` cannot share a transaction. Remove the classic key only after the quantum-safe key has signed successfully as the account.
- **Multisig in the SDK.** `MultiSigPublicKey.getSigner()` is typed for one signer although it takes several; the app builds `new MultiSigSigner(pk, [classic, quantum])` instead. Devnet also has `reject_mldsa65_in_legacy_multisig` on, which refuses ML-DSA-65 only in the legacy multisig format; the SDK builds the current one, and the full flow including the multisig passed on devnet on 4 December (multisig send `ALsbgE3EYCoVxU5DPmeM7xzK1WvCNKKcLe3Kz1cAzC9u`, funded by the in-app faucet in 42 seconds).
- **Same phrase, same addresses on both networks.** Switching network reloads the page; balances and aliases are separate per network.
- **Keys live in localStorage.** Fine for test networks, never for real funds. Clearing site data loses the phrase.

## Code map

- `src/lib/keys.ts`: one phrase, two keys; importing a classic `suiprivkey`
- `src/lib/sui.ts`: network choice (testnet default, devnet), gRPC client, alias helpers (`enable`, `add`, `remove`, derived `AddressAliases` id), `signAndRun`, the v3 faucet, the 2-of-2 multisig, live `mldsa65_auth` check over GraphQL
- `src/lib/faucet.worker.ts`: the faucet's proof of work, off the main thread
- `src/App.tsx`: the UI
- `scripts/e2e-browser.ts`: end-to-end run
- `teaching/`: the deck, speaker notes and renderer
