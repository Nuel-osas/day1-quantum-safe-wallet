# Day 1 Speaker Notes: Quantum-Safe Sui

Day 1, SuiHub Lagos, December 2026. Deck: teaching/Day1_Quantum_Safe_Sui.pptx (21 slides, rebuilt with `pnpm slides`). App: https://day1-quantum-safe-wallet.vercel.app. Repo: https://github.com/Nuel-osas/day1-quantum-safe-wallet.

Tell it as a story: the panic (a warning on 8 October, the Anthropic lattice papers on 30 November, the NSA on 2 December, a crash on 3 to 5 December), what is actually true, how Sui answered while everyone argued, the line, then build. The line to say: "Bitcoin's answer is: we can upgrade someday. Sui's answer is: it is already on testnet, and you keep your address."

Framing to keep all day: quantum computers threaten the elliptic-curve keys every major chain uses. No machine can do it today. Sui is early with a way out; it is not at risk because of something it did.

Two cautions. The crash prices on slide 2 are real (CoinGecko), but the cause is what posts said; some crash posts repeated unconfirmed rumours such as "P-256 is broken". And if anyone says the SDK cannot derive a post-quantum key from a seed phrase: it can now, and Q-Wallet does exactly that.

What changed since the November class, for anyone who was there: post-quantum signing moved from devnet to testnet (protocol 143, late November), an ML-DSA-65 key now works as a multisig member (card 03 in the app), and the faucet asks for a proof of work, which the app solves in the tab.

## Before class

- Run `APP_URL=https://day1-quantum-safe-wallet.vercel.app pnpm e2e` on the morning of class. It funds a fresh classic address with 0.2 testnet SUI from your Sui CLI (the CLI must be on testnet with some SUI), then clicks every step. If anything differs from slide 19, paste the new digests from scripts/.e2e-result.json and rebuild the deck.
- Check the flag: the network check card in the app, or the protocolConfigs query on slide 14. On 4 Dec 2026: testnet 144 on, devnet 145 on, mainnet 144 off.
- Students need Node 22+, pnpm and a browser. No wallet extension and no environment variables.
- Funding a full room: the Faucet button takes from a few seconds to two minutes per request (6 s and 42 s in our runs) and the faucet limits by IP. Plan pairs, point people at faucet.sui.io, and keep a few SUI on your CLI to send with `sui client send-funds --to <address> --amount 200000000 --from-address-balance` to anyone stuck.

## Run of show (about two hours)

| Slides | Minutes | Part |
|---|---|---|
| 1 to 5 | 15 | Part 1: the panic, what the agencies said on 2 December, the AI papers, the calm and the déjà vu |
| 6 to 8 | 15 | Part 2: what is true: what a quantum computer is, what breaks and who is exposed, when to act |
| 9 to 15 | 25 | Part 3: how Sui answered, what it built, key types, sizes, "can upgrade" against upgraded, where it is live, two questions |
| 16 | 2 | The line |
| 17 to 19 | 30 | Part 4: Path A (new key), Path B (keep the address), proof, live in the app |
| 20 | 30 | Everyone runs Q-Wallet in pairs on testnet, then the multisig card; the gotchas as they hit them |
| 21 | 5 | Take home, Day 2 preview |


## 01. q-wallet: Quantum-Safe Sui

EXPLAIN
Today is a story in four parts. One: the panic, from a warning in October through an AI paper and an NSA advisory to a crash last week. Two: what is actually true about quantum computers and keys. Three: how Sui answered, step by step, while everyone else argued. Four: we build it, a quantum-safe key and a wallet that moves onto it without changing its address. Say early and plainly: this is not about Sui being at risk. Every major chain uses the same curves, and Sui is early with a way out. For anyone who came in November: it has moved from devnet to testnet, and an ML-DSA-65 key can now sit in a multisig; both are in the app.

SHOW / DO
Open https://day1-quantum-safe-wallet.vercel.app on the projector and leave it on the onboarding screen. Ask everyone to clone https://github.com/Nuel-osas/day1-quantum-safe-wallet and run pnpm install while you talk. Node 22 or newer and pnpm.

ASK THE ROOM
Who has an address they would hate to change? An exchange deposit address, a payroll address, a treasury, a name people know?

EXPECTED ANSWER
Most of the room. Moving to a new address breaks every place it is written down, so a good fix keeps the address.

TRANSITION
Start with the story. Ten weeks ago, one post started a panic.

REFERENCES
https://day1-quantum-safe-wallet.vercel.app ; https://github.com/Nuel-osas/day1-quantum-safe-wallet

## 02. Ten weeks from a warning to a crash

EXPLAIN
Tell it as a story, one card at a time. 8 October: Crypto Rover posts that Justin Drake of the Ethereum Foundation warns new AI models could break the cryptography securing Bitcoin and Ethereum within months, and tells people to move to fresh, unused wallets. 616,000 views. Drake is a co-author of the 2026 Google paper on breaking elliptic curves we come back to later. 28 October: Nic Carter on Natalie Brunell's show: AI breaking public-key encryption would throw Bitcoin "into total disarray". 24 November: Scott Aaronson writes on his blog that he has heard "many, many rumors" that OpenAI or Anthropic is "sitting on Factoring in P", and that he does not know how much to credit it. 30 November: Anthropic publishes four papers with a quantum attack on lattices, the math under the new post-quantum standards, found with unreleased Claude models. 2 December: the NSA tells national security systems to "immediately accelerate" to post-quantum cryptography, citing discoveries disclosed by AI companies. Then the market: Bitcoin was near $59,000 on 2 December and touched about $41,300 on 5 December, around 30% in three days; Ether fell from about $1,660 to $1,280.

SHOW / DO
Read the six cards in order, like a timeline. Pause on the last one.

ASK THE ROOM
Was Bitcoin hacked last week?

EXPECTED ANSWER
No. No attack on Bitcoin was shown. Prices fell on fear. Treat the cause as what posts said, not a proven fact: some crash posts repeated rumours, such as P-256 being broken, that nobody has confirmed.

TRANSITION
What did the agencies actually say on 2 December?

REFERENCES
https://x.com/cryptorover/status/2108032540707856580 (8 Oct, 616K views) ; https://x.com/natbrunell/status/2115454826246979798 (28 Oct) ; https://x.com/brianskellenger/status/2125744801379123441 (Aaronson, Shtetl-Optimized, 24 Nov) ; https://www.tenable.com/blog/anthropics-lattice-cryptography-papers-what-they-mean-for-post-quantum-security (Anthropic papers, 30 Nov) ; https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/ ; https://x.com/smckapildev/status/2129094849773391900 and https://x.com/_Fort_Knox/status/2129324415749865642 (5 Dec) ; https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=14 (and /coins/ethereum/), read 7 Dec 2026

## 03. 2 December: what the agencies said

EXPLAIN
This is the day that turned rumours into headlines. The NSA told owners of national security systems to "immediately accelerate" their move to post-quantum cryptography. A joint statement from the White House cyber office (ONCD), the NSA and CISA said American AI companies had disclosed discoveries that impact the security of some cryptography in use, and in the same breath that these "do not present an immediate and widespread threat". No algorithm was named and no details are public. Within hours, Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI and Oracle said they "strongly support" moving to NIST's post-quantum standards "as soon as possible". The NSA's action list says to flag anything not approved under its CNSA suites, "including DSA, EdDSA, elliptic curves other than P-384 or P-521". That covers Ed25519, which the Sui CLI and most Sui wallets use, and P-256, the curve behind passkeys. Be precise: CNSA never approved those for national security systems; what is new is the word immediately. Filippo Valsorda read the advisory as pointing at P-256 and the Curve25519 family; that is one cryptographer's reading, not a published break.

SHOW / DO
Point at the right card. Then ask the room which of those keys they used today.

ASK THE ROOM
If the agencies say it is not an immediate threat, why does the NSA say immediately?

EXPECTED ANSWER
Because migrations take years. Not urgent today and urgent to start today are both true. That is Mosca's rule, which we will do in a few slides.

TRANSITION
And the AI papers themselves?

REFERENCES
https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/ ; https://therecord.media/cisa-oncd-nsa-cryptography-warnings-quantum-resistance-guidance ; https://breachnews.com/research/nsa-cisa-oncd-ai-cryptography-discoveries-post-quantum/ ; https://x.com/LLFOURN/status/2129084629642891521 (22.7K views) ; https://x.com/fromanshu/status/2128978218405564575 ; https://x.com/investgeek/status/2128378341283782863 ; https://x.com/Tibetan_Diviner/status/2128202447965565345

## 04. The AI papers hit the backup plan, on paper

EXPLAIN
On 30 November Anthropic published four theoretical papers on lattice cryptography, found with unreleased Claude models and shared in draft with outside cryptographers and the US government first. The main one is called "Galactic quasi-polynomial quantum algorithms for integral and module lattices". Module lattices are the math under ML-KEM and ML-DSA, the new post-quantum standards, and ML-DSA-65 is the key we use today. Galactic means faster than known attacks only for sizes far beyond anything deployed. The paper says so itself: "the algorithms are not practical for the parameter sets of ML-KEM and ML-DSA". One step at rank 1,024 prepares about 2^840 copies of a quantum state; the observable universe has about 2^266 atoms. The review group estimates more than 2^1000 quantum operations even against the smallest standard, ML-DSA-44. It does not touch elliptic curves, hash-based signatures or RSA. One post put it best: "They don't touch your Bitcoin. They touch Bitcoin's backup plan", because Bitcoin's draft plan lists lattice schemes too.

SHOW / DO
Write 2^840 and 2^266 on the board, one above the other.

ASK THE ROOM
If the attack is useless in practice, why did it move markets?

EXPECTED ANSWER
Because "AI found a new attack on post-quantum crypto" is a headline, and "galactic" is a footnote. It also came two days before the NSA statement, so people joined the dots.

TRANSITION
Not everyone panicked.

REFERENCES
https://www.tenable.com/blog/anthropics-lattice-cryptography-papers-what-they-mean-for-post-quantum-security ; https://cryptobriefing.com/anthropic-faster-attacks-lattice-encryption/ ; https://x.com/DA1CUHK/status/2128412263631802390 ; https://x.com/hypeorhelp/status/2127765527841890752 (1 Dec)

## 05. The calm, and the déjà vu

EXPLAIN
On 3 December, the day after the NSA, as the price fell, Michael Saylor posted: "Bitcoin can upgrade its cryptography, and developers are already preparing for the post-quantum era. No practical AI or quantum attack on Bitcoin's cryptography has been publicly demonstrated." 2.6 million views, more than every panic post on the last slide together. On 8 October, the same day as the Drake post, RektUSD posted a timeline of quantum doom headlines going back to 2019. Both are true at once: nobody has broken Bitcoin, and the headlines keep coming. Hold on to Saylor's words "can upgrade". We will come back to them.

SHOW / DO
Point at "can upgrade" on the left card.

ASK THE ROOM
If the doom headlines have been wrong since 2019, why should a builder care now?

EXPECTED ANSWER
Because "wrong so far" is not a plan. Keys live for decades, and once a public key is onchain an attacker only has to wait. The question is not whether the headline is right this year; it is how long your switch would take.

TRANSITION
So what is actually true? Start with what a quantum computer is.

REFERENCES
https://x.com/saylor/status/2128496979781058717 (3 Dec, 2.6M views) ; https://x.com/RektUSD/status/2108230221472375123 (8 Oct)

## 06. Quantum computers: one kind of math

EXPLAIN
Back to Drake for a moment: his name is on this paper. A classical bit is 0 or 1. A qubit can hold a blend of both, and many qubits together can represent a huge space of possibilities. The trick is not trying every answer at once; it is interference: the algorithm is arranged so wrong answers cancel and the right one gets stronger. That only works for problems with special structure. Two algorithms matter to us. Shor finds periods, which breaks factoring and discrete logarithms: RSA and every elliptic curve signature. Grover speeds up brute-force search, but only by a square root, so a 256-bit hash keeps about 128 bits of security. The Google Quantum AI paper (2026) puts a 256-bit curve at under 1,200 logical qubits, or minutes on under half a million physical qubits; no machine today can run it.

SHOW / DO
Write two lines on the board: Shor: exponential speedup, breaks public-key signatures. Grover: square-root speedup, weakens hashes and AES a little.

ASK THE ROOM
If quantum computers are so powerful, why will they not replace your laptop?

EXPECTED ANSWER
They are only faster on problems with the right structure. For spreadsheets, games or a web server they offer nothing, and they need extreme cooling and error correction.

TRANSITION
So what exactly breaks, and what does not?

REFERENCES
https://research.google/pubs/securing-elliptic-curve-cryptocurrencies-against-quantum-vulnerabilities-resource-estimates-and-mitigations/ (Babbush, Zalcman, Gidney, Drake, Boneh and others, 2026) ; https://x.com/BaldNotBroke/status/2128370882443718820 ; https://x.com/boozippy/status/2129570183735902696

## 07. What breaks and what does not

EXPLAIN
Shor breaks signatures; Grover only weakens hashes. A Sui address is BLAKE2b-256 of the scheme flag and the public key. Grover only halves a hash, so the address itself is fine. What breaks is the signature scheme behind it: Ed25519, secp256k1 and secp256r1, which passkeys use. zkLogin is elliptic-curve math too: a Groth16 proof plus a short-lived classical key. Mysten's own blog says the exposure is "concentrated almost entirely in signatures rather than hashing". Repeat the framing: this is every chain, not a Sui problem.

SHOW / DO
Ask the room to name what they sign with today: wallet extension, passkey, Google login, hardware wallet. Map each to a row.

ASK THE ROOM
If the address is safe, why can an attacker still take the funds?

EXPECTED ANSWER
The chain only checks signatures. Every transaction you sign publishes your public key, and it stays onchain for anyone to collect; with Shor, the attacker derives the private key from it and signs as you. That is why Charles Hoskinson keeps pointing at Satoshi's coins: about 1.1 million BTC in early outputs whose public keys have been visible since 2009, and nobody can move them.

TRANSITION
So what does quantum safe actually mean?

REFERENCES
https://www.sui.io/blog/suis-post-quantum-signature-schemes ; Sui address derivation: BLAKE2b-256(flag || public key) ; https://x.com/scamtopsy/status/2127595833889878382 ; https://x.com/cryptosatred/status/2128601166628155668 ; https://x.com/Bency1749379/status/2125777899886158270 ; https://x.com/oct_gems/status/2128801064870695339 (Hoskinson on Satoshi's P2PK coins)

## 08. What quantum safe means, and when to act

EXPLAIN
Drake says months. Saylor says no attack has been shown. Mosca's rule works without knowing which of them is right. Quantum safe, or post-quantum, means signatures built on problems Shor does not help with: lattices for ML-DSA, hash functions for SLH-DSA. NIST ran a public competition from 2016 and published FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA) in August 2024. Falcon, FIPS 206, is still not final, which is one reason Sui chose ML-DSA. Mosca's rule decides timing: X is how long your keys must stay safe, Y is how long migrating takes, Z is how long until a capable quantum computer. If X plus Y is more than Z, you are already late.

SHOW / DO
Do Mosca's rule with the room for a treasury: it must be safe for 10 years, migrating every signer takes 3 years. Nobody knows Z, so the honest answer is start now.

ASK THE ROOM
A meme coin wallet and a 20-year treasury. Which one needs to move first?

EXPECTED ANSWER
The treasury. Its X is large. The meme wallet may be empty long before Z arrives.

TRANSITION
Part three: while the timeline argued, Sui shipped. Here is how it answered.

REFERENCES
https://csrc.nist.gov/pubs/fips/204/final ; https://csrc.nist.gov/pubs/fips/205/final ; https://www.sui.io/blog/suis-post-quantum-signature-schemes (Falcon not final)

## 09. While the timeline argued, Sui shipped

EXPLAIN
Same months, other story. 6 August: Sui announces its plan, ML-DSA-65 for everyday accounts and SLH-DSA for high-value vaults, with address aliases to move accounts over. 9 October, the day after the Drake post: Adeniyi Abiodun, Mysten co-founder, posts that post-quantum accounts go live on devnet next Monday, "well ahead of schedule". 13 October: Kostas Chalkias, Mysten's chief cryptographer, reports Sui's first native quantum-safe transaction on devnet. 15 October: Adeniyi again, "The first post-quantum $BTC transaction will happen on #Sui": our reading is Hashi, which we built on in November, plus an ML-DSA-65 account. Late November: testnet switches it on with protocol 143. Mainnet is targeted for early 2027.

SHOW / DO
Read it left to right, top to bottom, then go back to slide 2 and compare the dates.

ASK THE ROOM
On 8 October the timeline said move to fresh wallets. What did Sui ship that week?

EXPECTED ANSWER
Post-quantum accounts on devnet, and a way to move an existing account onto them without a new address. Moving to a fresh wallet still leaves you on the same breakable curve.

TRANSITION
What exactly did Sui build?

REFERENCES
https://x.com/BSCNews/status/2085359273953886453 (6 Aug) ; https://theblock.co/post/410968/sui-post-quantum-signature-scheme ; https://x.com/EmanAbio/status/2108622958348444001 (9 Oct, 46K views) ; https://x.com/DefiantNews/status/2109981477735903255 (13 Oct) ; https://x.com/EmanAbio/status/2110780503628681233 (15 Oct, 64K views) ; GraphQL protocolConfigs on testnet, 4 Dec 2026

## 10. How Sui solves it

EXPLAIN
This is the plan from August, and what shipped. Sui adds ML-DSA-65 as a native key type, derived from the phrase people already have (the plan promised that, and it shipped: MLDSA65Keypair.deriveKeypair in @mysten/sui, which Q-Wallet uses; if a student read that the SDK cannot do it, that was true early on and is not now), and address aliases let an existing address accept the new key and drop the old one. It is opt-in: nothing moves until the owner signs. For the most valuable assets, Mysten plans SLH-DSA vaults checked in Move, hash-based and very conservative; on 4 December 2026 no network had an SLH-DSA flag yet. In reserve, a Mysten paper shows how an EdDSA owner could prove they know their seed in zero knowledge, which works even for exposed keys; Mysten calls it a killswitch, not a launch feature. This builds on key rotation you may have seen with us: multisig, zkLogin, and October's passkeys with aliases.

SHOW / DO
Draw an address with a list of keys behind it. Add Q. Remove X. The address never moves.

ASK THE ROOM
Why is it opt-in instead of Sui upgrading every account automatically?

EXPECTED ANSWER
Adding a key to an account needs the current key's signature. If Sui could add keys without you, so could an attacker.

TRANSITION
Every key type Sui accepts, and where ML-DSA-65 fits.

REFERENCES
https://www.sui.io/blog/suis-post-quantum-signature-schemes ; https://eprint.iacr.org/2025/1368 (Baldimtsi, Chalkias, Roy, Sedaghat; FC 2026)

## 11. Every key type Sui accepts

EXPLAIN
Sui is unusually flexible: one chain, seven ways to authorise a transaction. Each signature starts with a flag byte. Today only flag 7 is quantum safe. A multisig is as strong as the keys it requires; Mysten's blog describes a two-of-two multisig that needs both a classical and a post-quantum signature, a useful bridge while wallets catch up. On testnet an ML-DSA-65 key works as a multisig member today, and Q-Wallet's card 03 builds exactly that two-of-two.

SHOW / DO
Open src/lib/sui.ts or the SDK file cryptography/signature-scheme: SIGNATURE_SCHEME_TO_FLAG lists exactly these.

ASK THE ROOM
Your users sign in with Google through zkLogin. Are they quantum safe?

EXPECTED ANSWER
Not as built today. The proof and the short-lived key are both elliptic-curve based. Sui would need a post-quantum version, or the account moves to ML-DSA.

TRANSITION
Zoom in on the two we use today: Ed25519 and ML-DSA-65.

REFERENCES
@mysten/sui 2.39.0 dist/cryptography/signature-scheme ; https://www.sui.io/blog/suis-post-quantum-signature-schemes

## 12. ML-DSA-65 against Ed25519

EXPLAIN
ML-DSA is the lattice signature NIST standardised as FIPS 204; 65 is the middle parameter set, NIST level 3, which Sui chose over the cheaper level. What you back up does not change: a 32-byte seed, from the same phrase. The price is size: a Sui transaction carries flag, signature and public key, 5,262 bytes against 97. Post-quantum does not mean slower: Sui's benchmark page has ML-DSA-65 verifying in 24.3 microseconds against 27.9 for Ed25519, and Mysten's blog calls it close enough that the cost per signature does not rise. It means heavier, not slower. In a multisig the ML-DSA-65 part dominates: our two-of-two with one Ed25519 and one ML-DSA-65 signature was 5,370 bytes on testnet.

SHOW / DO
After the first post-quantum send in the app, the size bar shows 97 B against the 5,262 B it measured from the real signature.

ASK THE ROOM
Sign the same transaction twice with ML-DSA-65 and you get two different signatures. Bug?

EXPECTED ANSWER
No. Hedged signing mixes fresh randomness into every signature, which hardens it against fault and side-channel attacks. Both verify. Never treat a signature as a unique id.

TRANSITION
Remember Saylor: Bitcoin can upgrade. How have upgrades like this gone before?

REFERENCES
https://csrc.nist.gov/pubs/fips/204/final ; https://www.sui.io/blog/suis-post-quantum-signature-schemes ; https://www.sui.io/blog/making-sui-quantum-ready ; https://x.com/suipiens/status/2081268509276057631 (Sui benchmark page, as posted 26 Jul) ; @mysten/sui/keypairs/mldsa65

## 13. "Can upgrade" is not "upgraded"

EXPLAIN
Saylor is right that Bitcoin can upgrade. History says how long "can" takes. SHA-1: weaknesses were published in 2005, browsers only stopped trusting SHA-1 certificates in early 2017, and the first public collision (SHAttered) landed weeks later. Bitcoin hides public keys behind a hash until you spend, but reused and old outputs have visible keys, and BIP-360, a draft for outputs ready for post-quantum signatures, entered the BIP repository only in February 2026 and, now called Pay-to-Merkle-Root, is still a draft as of 2 December 2026. Ethereum accounts cannot change their key; Vitalik Buterin's 2024 plan B is a recovery hard fork after theft starts. The lesson is crypto agility: the ability to swap the algorithm without breaking identities.

SHOW / DO
Ask: which of these would you rather be on the day a quantum computer is announced?

ASK THE ROOM
Why not just wait for the emergency and hard fork, like Ethereum's plan B?

EXPECTED ANSWER
A fork after theft starts means rolling back blocks, new software for everyone, and some users still lose funds. Migrating before is cheap; migrating during is chaos.

TRANSITION
Where is Sui's version live today?

REFERENCES
shattered.io and the Chromium SHA-1 deprecation (Chrome 56, Jan 2017) ; https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki (Status: Draft, last edited 2 Dec 2026) ; ethresear.ch "How to hard-fork to save most users' funds in a quantum emergency" (Mar 2024) ; https://x.com/saylor/status/2128496979781058717

## 14. Live status: testnet now, mainnet next

EXPLAIN
Sui ships post-quantum signing behind a protocol feature flag. It started on devnet, and in late November 2026 testnet switched it on with protocol 143, for single accounts and as a multisig member. Mainnet is on protocol 144 with the flag still off, so check the flag, not the version. Mainnet is targeted for early 2027, subject to audits. Even then nothing switches by itself; each account opts in. Devnet has one more flag, reject_mldsa65_in_legacy_multisig, which refuses ML-DSA-65 only in the old multisig format.

SHOW / DO
The network check card in the app runs this query live against all three networks. If it says unknown, the request failed; that is not the same as off.

ASK THE ROOM
Why does the app show unknown instead of off when the request fails?

EXPECTED ANSWER
A failed read is not evidence. Showing off would be a guess presented as fact.

TRANSITION
Before the line, two questions you will get after last week.

REFERENCES
https://graphql.devnet.sui.io/graphql ; https://graphql.testnet.sui.io/graphql ; https://graphql.mainnet.sui.io/graphql ; https://www.sui.io/blog/suis-post-quantum-signature-schemes

## 15. Two questions you will get

EXPLAIN
Question one: "Anthropic attacked lattices, and ML-DSA-65 is a lattice scheme. So is Sui's fix broken?" No. The paper says its algorithms are not practical for ML-DSA's parameters, the reviewers put even the smallest variant, ML-DSA-44, above 2^1000 quantum operations, and Sui chose the larger ML-DSA-65. The White House, NSA and CISA statement says the AI advances are not an immediate and widespread threat. And this is exactly why aliases matter: if a scheme ever weakens, you swap the key again without changing your address. Sui's plan also has a hash-based option, SLH-DSA, for vaults, which the lattice papers do not touch. Question two: "The NSA flagged Ed25519 and P-256. Those are Sui's default keys and passkeys." Right, and that is the point of today. Those are the keys you migrate away from, and Sui lets you do it in place.

SHOW / DO
Ask the room the first question before you show the answers. Let someone try.

ASK THE ROOM
Which answer depends on address aliases?

EXPECTED ANSWER
Both. Aliases are what let an account swap away from Ed25519 today, and swap again later if ML-DSA ever weakens, without a new address.

TRANSITION
Which brings us to the line to remember from today.

REFERENCES
https://www.tenable.com/blog/anthropics-lattice-cryptography-papers-what-they-mean-for-post-quantum-security ; https://cryptobriefing.com/anthropic-faster-attacks-lattice-encryption/ ; https://therecord.media/cisa-oncd-nsa-cryptography-warnings-quantum-resistance-guidance ; https://breachnews.com/research/nsa-cisa-oncd-ai-cryptography-discoveries-post-quantum/ ; https://www.sui.io/blog/suis-post-quantum-signature-schemes

## 16. Bitcoin's answer: we can upgrade someday.

EXPLAIN
Say it slowly, word for word: "Bitcoin's answer is: we can upgrade someday. Sui's answer is: it is already on testnet, and you keep your address." Be fair: Bitcoin can upgrade, and Saylor is right that nobody has shown an attack. The difference is that on Sui the upgrade exists, it is on a public test network, and an account can make the switch without changing who it is.

SHOW / DO
Leave it up for a beat. Then open the app.

ASK THE ROOM
What does "you keep your address" save a real business?

EXPECTED ANSWER
Every place the address is written: exchange deposit lists, payroll, invoices, names, allowlists, other contracts. A new address breaks all of them.

TRANSITION
Part four: we build it. Path A first, a quantum-safe key.

## 17. Path A: a quantum-safe key

EXPLAIN
deriveKeypair takes the phrase and an optional path. Ed25519 defaults to m/44'/784'/0'/0'/0', the path Sui wallets use. MLDSA65Keypair defaults to m/94'/784'/0'/0'/0'. Q has its own address, because an address is a hash of the flag and the public key. Path A suits new users and new treasuries: start on Q and there is nothing to migrate. Path B is for addresses you want to keep.

SHOW / DO
Click Create a new wallet in the app; the header says Sui testnet. Two addresses appear: X, the classic key, and Q, the quantum-safe key. Fund X (the Faucet button solves a proof of work in the tab, from seconds to two minutes; faucet.sui.io is the other way), fund Q from X, then send with Q and watch the size bar.

ASK THE ROOM
Both keys come from the same phrase. If the phrase leaks, what happens?

EXPECTED ANSWER
Both keys leak. The phrase is the root secret. A post-quantum key protects against a quantum attacker, not against a stolen phrase.

TRANSITION
Path B: keep the address you already have.

REFERENCES
@mysten/sui 2.39.0: Ed25519Keypair.deriveKeypair, MLDSA65Keypair.deriveKeypair, DEFAULT_MLDSA65_DERIVATION_PATH

## 18. Path B: upgrade a wallet, keep its address

EXPLAIN
Order is the whole lesson. enable, add and remove are entry functions in sui::address_alias (0x2), so each must be a top-level command, and enable and add cannot share a transaction. The AddressAliases object id is derived from 0xa and the address, so the app reads it without an indexer. After step 4 the list holds only Q, and validators demand Q for anything X sends. Do this while the old key is still safe: on the day Ed25519 can be forged, an attacker could add their own key instead.

SHOW / DO
Click the four buttons in card 02, then Prove. Open src/lib/sui.ts: aliasEnable, aliasAdd and aliasRemove are three framework calls, no custom Move.

ASK THE ROOM
What happens if you run step 4 before step 3 and Q turns out to be wrong or lost?

EXPECTED ANSWER
X is locked for good: the only key on its list is one you cannot use. Q-Wallet allows Retire as soon as Q is listed, fine for a class on a test network. A production wallet should require a successful signature from Q as X first.

TRANSITION
Proof that it worked.

REFERENCES
sui::address_alias (enable, add, remove) ; src/lib/sui.ts

## 19. Proof: the run on the live site

EXPLAIN
Every row is a real testnet transaction from the live site. X is an Ed25519 address, Q an ML-DSA-65 address, and M the two-of-two multisig of both keys. The last row is the moment of the lesson: after retirement the old key cannot sign for its own address any more. In November this ran on devnet; same code path, now on testnet.

SHOW / DO
Open one ML-DSA-65 transaction on suiscan.xyz/testnet and point at the signature size. Then run pnpm e2e yourself and compare.

ASK THE ROOM
In November these digests were on devnet. Why does it matter that they are on testnet now?

EXPECTED ANSWER
Devnet is wiped from time to time, so a proof there can vanish. Testnet keeps its history, and it is the network apps stage on before mainnet, so this is the last stop before real users.

TRANSITION
What will bite you, and how to run it yourself.

REFERENCES
https://day1-quantum-safe-wallet.vercel.app ; scripts/.e2e-result.json

## 20. Run Q-Wallet, and what will bite you

EXPLAIN
Everyone runs it on their own laptop. Keys stay in the browser and the app talks straight to the testnet full node over gRPC, and to the faucet, which now sends CORS headers, so November's faucet relay is gone. The faucet hands out a proof-of-work puzzle before it pays; the app solves it in the tab. Faucet SUI lands in the address balance, not as a coin, and the app still pays gas from it. The six gotchas on the right all came up while building and running Q-Wallet.

SHOW / DO
Do the clicks live on the projector, saying which key signs each time. Then the room repeats it in pairs. If the faucet is slow or limits the room, send testnet SUI to a few classic addresses yourself (sui client send-funds) and let pairs share.

ASK THE ROOM
Which of the six would cost a real user their account?

EXPECTED ANSWER
Order. Retiring the classic key before the new key has worked can lock an account for good. The others cost time or bytes.

TRANSITION
What to take home.

REFERENCES
https://github.com/Nuel-osas/day1-quantum-safe-wallet ; https://day1-quantum-safe-wallet.vercel.app

## 21. Change the key, keep the address.

EXPLAIN
Three things to remember: quantum breaks signature keys, not hashes or addresses; Sui's fix is a new key type plus aliases, so the address stays; and it is opt-in, so someone has to make the switch, ideally a wallet with one prompt, and before the old key can be forged.

SHOW / DO
Leave the app on the final screen with the refusal visible.

ASK THE ROOM
What would you migrate first: your own deploy key, a treasury, or user wallets?

EXPECTED ANSWER
Long-lived, high-value keys first: treasuries, upgrade authority holders, multisig members. User wallets follow once wallets support the key type.

TRANSITION
Day 2: what changed on Sui. The latest protocol upgrades, the new 1 SUI publish charge, and what they mean for your code.
