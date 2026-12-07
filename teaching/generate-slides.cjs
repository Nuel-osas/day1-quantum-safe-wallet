// Day 1 deck: Quantum-Safe Sui (21 slides) and speaker notes. Run: pnpm slides
// Told as a story: the panic (Oct to Dec 2026) -> what is actually true -> how Sui answers it ->
// the line -> building a quantum-safe key and wallet. Posts read from X with their dates and views,
// prices from CoinGecko, both on 7 Dec 2026. First taught in November 2026 on devnet; refreshed for
// December 2026, now on testnet. Facts checked 8 and 9 Nov and 4 Dec 2026; sources in each slide's
// REFERENCES note. Live-run digests from APP_URL=<live site> pnpm e2e on testnet, 4 Dec 2026.
const path = require('node:path');
const { createDeck, assets } = require('./deck-kit.cjs');

const LIVE = 'https://day1-quantum-safe-wallet.vercel.app';
const REPO = 'https://github.com/Nuel-osas/day1-quantum-safe-wallet';
const FIPS = 'https://csrc.nist.gov/pubs/fips/204/final';
const SUI_PQ = 'https://www.sui.io/blog/suis-post-quantum-signature-schemes';
const GOOGLE = 'https://research.google/pubs/securing-elliptic-curve-cryptocurrencies-against-quantum-vulnerabilities-resource-estimates-and-mitigations/';
const EDDSA = 'https://eprint.iacr.org/2025/1368';
const X = (user, id) => `https://x.com/${user}/status/${id}`;
const POST = {
	drake: X('cryptorover', '2108032540707856580'),
	carter: X('natbrunell', '2115454826246979798'),
	crash1: X('smckapildev', '2129094849773391900'),
	crash2: X('_Fort_Knox', '2129324415749865642'),
	saylor: X('saylor', '2128496979781058717'),
	doom: X('RektUSD', '2108230221472375123'),
	plan: X('BSCNews', '2085359273953886453'),
	monday: X('EmanAbio', '2108622958348444001'),
	first: X('DefiantNews', '2109981477735903255'),
	btc: X('EmanAbio', '2110780503628681233'),
	bench: X('suipiens', '2081268509276057631'),
	nsa: X('Tibetan_Diviner', '2128202447965565345'),
	tea: X('LLFOURN', '2129084629642891521'),
	p256: X('fromanshu', '2128978218405564575'),
	valsorda: X('investgeek', '2128378341283782863'),
	galactic: X('DA1CUHK', '2128412263631802390'),
	backup: X('hypeorhelp', '2127765527841890752'),
	aaronson: X('brianskellenger', '2125744801379123441'),
	bqp: X('boozippy', '2129570183735902696'),
	shor: X('scamtopsy', '2127595833889878382'),
	grover: X('cryptosatred', '2128601166628155668'),
	qubits: X('BaldNotBroke', '2128370882443718820'),
	exposed: X('Bency1749379', '2125777899886158270'),
	satoshi: X('oct_gems', '2128801064870695339'),
};
const NSA = 'https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/';
const RECORD = 'https://therecord.media/cisa-oncd-nsa-cryptography-warnings-quantum-resistance-guidance';
const BREACH = 'https://breachnews.com/research/nsa-cisa-oncd-ai-cryptography-discoveries-post-quantum/';
const TENABLE = 'https://www.tenable.com/blog/anthropics-lattice-cryptography-papers-what-they-mean-for-post-quantum-security';
const CRYPTOBRIEFING = 'https://cryptobriefing.com/anthropic-faster-attacks-lattice-encryption/';
const PRICES = 'https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=14 (and /coins/ethereum/), read 7 Dec 2026';
const BIP360 = 'https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki';
const OUT = process.env.SLIDES_OUT || path.join(__dirname, 'Day1_Quantum_Safe_Sui.pptx');
const NOTES = path.join(__dirname, 'day1-speaker-notes.md');

const d = createDeck({
	title: 'Quantum-Safe Sui: Post-Quantum Keys and Moving Your Account Without Changing Its Address',
	subject: 'Day 1, SuiHub Lagos, December 2026',
	footerLeft: 'QUANTUM-SAFE SUI · SUIHUB LAGOS',
	footerRight: 'DAY 1 · Q-WALLET',
	total: 21,
	glow: path.join(assets, 'cover-glow.png'),
});
const { C, M, CW, text, mono, card } = d;

// Two cards side by side, white then blue, with a small title and up to four two-line bullets.
function twoCards(s, left, right, { y = 2.6, h = 4.15, titleSize = 19, size = 14, step = 0.68 } = {}) {
	[[left, M, false], [right, M + 5.9, true]].forEach(([c, x, blue]) => {
		card(s, x, y, 5.65, h, blue ? C.blue : C.white, blue ? null : C.line);
		text(s, c.title, x + 0.29, y + 0.26, 5.07, 0.7, titleSize, blue ? C.near : C.ink, { lineSpacingMultiple: 1.0 });
		d.bullets(s, c.bullets, x + 0.28, y + 1.24, 5.27, { dot: blue ? C.peri : C.blue, color: blue ? C.pale : C.muted, size, step });
	});
}

// 01 Cover
d.cover({
	glyph: 'Q',
	name: 'q-wallet',
	subtitle: 'Quantum-Safe Sui',
	blurb: 'Last week quantum fear crashed the market. Bitcoin says it can upgrade someday. Sui already lets an account switch to a quantum-safe key without changing its address. Then we build it.',
	link: LIVE,
	label: '[ DAY 1 · SUIHUB LAGOS · DECEMBER 2026 ]',
	note: {
		explain: 'Today is a story in four parts. One: the panic, from a warning in October through an AI paper and an NSA advisory to a crash last week. Two: what is actually true about quantum computers and keys. Three: how Sui answered, step by step, while everyone else argued. Four: we build it, a quantum-safe key and a wallet that moves onto it without changing its address. Say early and plainly: this is not about Sui being at risk. Every major chain uses the same curves, and Sui is early with a way out. For anyone who came in November: it has moved from devnet to testnet, and an ML-DSA-65 key can now sit in a multisig; both are in the app.',
		show: `Open ${LIVE} on the projector and leave it on the onboarding screen. Ask everyone to clone ${REPO} and run pnpm install while you talk. Node 22 or newer and pnpm.`,
		ask: 'Who has an address they would hate to change? An exchange deposit address, a payroll address, a treasury, a name people know?',
		answer: 'Most of the room. Moving to a new address breaks every place it is written down, so a good fix keeps the address.',
		next: 'Start with the story. Ten weeks ago, one post started a panic.',
		refs: `${LIVE} ; ${REPO}`,
	},
});

// 02 The panic
{
	const s = d.slide({
		eyebrow: 'PART 1 · THE PANIC',
		title: 'Ten weeks from a warning to a crash',
		subtitle: 'Posts, statements and papers read at the source, with their dates. Prices from CoinGecko.',
		note: {
			explain: 'Tell it as a story, one card at a time. 8 October: Crypto Rover posts that Justin Drake of the Ethereum Foundation warns new AI models could break the cryptography securing Bitcoin and Ethereum within months, and tells people to move to fresh, unused wallets. 616,000 views. Drake is a co-author of the 2026 Google paper on breaking elliptic curves we come back to later. 28 October: Nic Carter on Natalie Brunell\'s show: AI breaking public-key encryption would throw Bitcoin "into total disarray". 24 November: Scott Aaronson writes on his blog that he has heard "many, many rumors" that OpenAI or Anthropic is "sitting on Factoring in P", and that he does not know how much to credit it. 30 November: Anthropic publishes four papers with a quantum attack on lattices, the math under the new post-quantum standards, found with unreleased Claude models. 2 December: the NSA tells national security systems to "immediately accelerate" to post-quantum cryptography, citing discoveries disclosed by AI companies. Then the market: Bitcoin was near $59,000 on 2 December and touched about $41,300 on 5 December, around 30% in three days; Ether fell from about $1,660 to $1,280.',
			show: 'Read the six cards in order, like a timeline. Pause on the last one.',
			ask: 'Was Bitcoin hacked last week?',
			answer: 'No. No attack on Bitcoin was shown. Prices fell on fear. Treat the cause as what posts said, not a proven fact: some crash posts repeated rumours, such as P-256 being broken, that nobody has confirmed.',
			next: 'What did the agencies actually say on 2 December?',
			refs: `${POST.drake} (8 Oct, 616K views) ; ${POST.carter} (28 Oct) ; ${POST.aaronson} (Aaronson, Shtetl-Optimized, 24 Nov) ; ${TENABLE} (Anthropic papers, 30 Nov) ; ${NSA} ; ${POST.crash1} and ${POST.crash2} (5 Dec) ; ${PRICES}`,
		},
	});
	d.grid(s, [
		{ title: '8 Oct · Months', body: 'Crypto Rover: Justin Drake warns AI could break Bitcoin and Ethereum keys within months. 616K views.' },
		{ title: '28 Oct · Disarray', body: 'Nic Carter: if AI breaks public-key crypto, Bitcoin "would be thrown into total disarray".' },
		{ title: '24 Nov · A rumour', body: 'Scott Aaronson hears rumours an AI lab has "Factoring in P". Unconfirmed, and it would hit RSA.' },
		{ title: '30 Nov · The papers', body: 'Anthropic publishes quantum attacks on lattices, found with Claude: the math under ML-DSA.' },
		{ title: '2 Dec · The NSA', body: 'National security systems told to "immediately accelerate" to post-quantum, citing AI discoveries.' },
		{ title: '3 to 5 Dec · The crash', body: 'Bitcoin from about $59K to $41.3K, Ether to $1,280. No attack on Bitcoin was shown.' },
	], { y: 2.55, h: 1.8 });
	d.bar(s, 'The crash cause is what posts said, not a proven fact. Prices are real; no break of Bitcoin was demonstrated.', 6.45);
}

// 03 What the agencies said on 2 December
{
	const s = d.slide({
		eyebrow: 'PART 1 · THE PANIC',
		title: '2 December: what the agencies said',
		subtitle: 'The NSA advisory and the joint ONCD, NSA and CISA statement, as reported by The Record and Breach News.',
		note: {
			explain: 'This is the day that turned rumours into headlines. The NSA told owners of national security systems to "immediately accelerate" their move to post-quantum cryptography. A joint statement from the White House cyber office (ONCD), the NSA and CISA said American AI companies had disclosed discoveries that impact the security of some cryptography in use, and in the same breath that these "do not present an immediate and widespread threat". No algorithm was named and no details are public. Within hours, Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI and Oracle said they "strongly support" moving to NIST\'s post-quantum standards "as soon as possible". The NSA\'s action list says to flag anything not approved under its CNSA suites, "including DSA, EdDSA, elliptic curves other than P-384 or P-521". That covers Ed25519, which the Sui CLI and most Sui wallets use, and P-256, the curve behind passkeys. Be precise: CNSA never approved those for national security systems; what is new is the word immediately. Filippo Valsorda read the advisory as pointing at P-256 and the Curve25519 family; that is one cryptographer\'s reading, not a published break.',
			show: 'Point at the right card. Then ask the room which of those keys they used today.',
			ask: 'If the agencies say it is not an immediate threat, why does the NSA say immediately?',
			answer: 'Because migrations take years. Not urgent today and urgent to start today are both true. That is Mosca\'s rule, which we will do in a few slides.',
			next: 'And the AI papers themselves?',
			refs: `${NSA} ; ${RECORD} ; ${BREACH} ; ${POST.tea} (22.7K views) ; ${POST.p256} ; ${POST.valsorda} ; ${POST.nsa}`,
		},
	});
	twoCards(s,
		{ title: 'What they said', bullets: ['NSA: national security systems must "immediately accelerate" to post-quantum', 'Joint statement: AI firms disclosed discoveries affecting some cryptography in use', 'Same statement: they "do not present an immediate and widespread threat"', 'Eight tech firms, Anthropic and OpenAI among them: migrate "as soon as possible"'] },
		{ title: 'What it means for Sui keys', bullets: ['The NSA checklist flags EdDSA and every curve except P-384 and P-521', 'That is Ed25519 (Sui CLI, most wallets) and P-256 (passkeys)', 'Never approved for national security systems; the news is "immediately"', "They are the keys today's class moves away from, without a new address"] });
}

// 04 The AI papers
{
	const s = d.slide({
		eyebrow: 'PART 1 · THE PANIC',
		title: 'The AI papers hit the backup plan, on paper',
		subtitle: "Anthropic's lattice papers, 30 November, and what reviewers and the paper itself say about them.",
		note: {
			explain: 'On 30 November Anthropic published four theoretical papers on lattice cryptography, found with unreleased Claude models and shared in draft with outside cryptographers and the US government first. The main one is called "Galactic quasi-polynomial quantum algorithms for integral and module lattices". Module lattices are the math under ML-KEM and ML-DSA, the new post-quantum standards, and ML-DSA-65 is the key we use today. Galactic means faster than known attacks only for sizes far beyond anything deployed. The paper says so itself: "the algorithms are not practical for the parameter sets of ML-KEM and ML-DSA". One step at rank 1,024 prepares about 2^840 copies of a quantum state; the observable universe has about 2^266 atoms. The review group estimates more than 2^1000 quantum operations even against the smallest standard, ML-DSA-44. It does not touch elliptic curves, hash-based signatures or RSA. One post put it best: "They don\'t touch your Bitcoin. They touch Bitcoin\'s backup plan", because Bitcoin\'s draft plan lists lattice schemes too.',
			show: 'Write 2^840 and 2^266 on the board, one above the other.',
			ask: 'If the attack is useless in practice, why did it move markets?',
			answer: 'Because "AI found a new attack on post-quantum crypto" is a headline, and "galactic" is a footnote. It also came two days before the NSA statement, so people joined the dots.',
			next: 'Not everyone panicked.',
			refs: `${TENABLE} ; ${CRYPTOBRIEFING} ; ${POST.galactic} ; ${POST.backup} (1 Dec)`,
		},
	});
	d.grid(s, [
		{ title: 'The papers', body: '30 Nov, Anthropic: a quantum attack on the lattices under ML-KEM and ML-DSA, found by unreleased Claude models.' },
		{ title: 'How big is galactic', body: 'One step at rank 1,024 needs about 2^840 quantum states. The universe has about 2^266 atoms. Reviewers: over 2^1000 operations for ML-DSA-44.' },
		{ title: 'What it does not touch', body: 'Elliptic curves, hashes and SLH-DSA. Anthropic: no "practical, real-world consequences for today\'s security systems".' },
	], { y: 2.7, h: 3.2, bodySize: 15 });
	d.bar(s, '"They don\'t touch your Bitcoin. They touch Bitcoin\'s backup plan." A post on 1 December.', 6.2);
}

// 05 The calm, and we have heard this before
{
	const s = d.slide({
		eyebrow: 'PART 1 · THE PANIC',
		title: 'The calm, and the déjà vu',
		subtitle: 'The most-read answer came from Bitcoin\'s loudest holder. The oldest answer: we have heard this before.',
		note: {
			explain: 'On 3 December, the day after the NSA, as the price fell, Michael Saylor posted: "Bitcoin can upgrade its cryptography, and developers are already preparing for the post-quantum era. No practical AI or quantum attack on Bitcoin\'s cryptography has been publicly demonstrated." 2.6 million views, more than every panic post on the last slide together. On 8 October, the same day as the Drake post, RektUSD posted a timeline of quantum doom headlines going back to 2019. Both are true at once: nobody has broken Bitcoin, and the headlines keep coming. Hold on to Saylor\'s words "can upgrade". We will come back to them.',
			show: 'Point at "can upgrade" on the left card.',
			ask: 'If the doom headlines have been wrong since 2019, why should a builder care now?',
			answer: 'Because "wrong so far" is not a plan. Keys live for decades, and once a public key is onchain an attacker only has to wait. The question is not whether the headline is right this year; it is how long your switch would take.',
			next: 'So what is actually true? Start with what a quantum computer is.',
			refs: `${POST.saylor} (3 Dec, 2.6M views) ; ${POST.doom} (8 Oct)`,
		},
	});
	d.compare(s,
		{ title: 'Saylor, 3 Dec · 2.6M views', bullets: ['"No practical AI or quantum attack ... has been publicly demonstrated."', '"Bitcoin can upgrade its cryptography."', 'Posted as the price was falling'], step: 0.78 },
		{ title: 'We have heard this before', bullets: ['2019: "Quantum will break Bitcoin"', '2021: "Quantum will destroy Bitcoin"', '2024: Google Willow, panic again', '2025: an "existential crisis"', '2026: "within months"'], step: 0.55 },
		{ y: 2.6, h: 4.15 });
}

// 06 What a quantum computer is
{
	const s = d.slide({
		eyebrow: 'PART 2 · WHAT IS TRUE',
		title: 'Quantum computers: one kind of math',
		subtitle: 'Not a faster laptop. A machine that wins big on a few problems with hidden structure, and one of them is ours.',
		note: {
			explain: 'Back to Drake for a moment: his name is on this paper. A classical bit is 0 or 1. A qubit can hold a blend of both, and many qubits together can represent a huge space of possibilities. The trick is not trying every answer at once; it is interference: the algorithm is arranged so wrong answers cancel and the right one gets stronger. That only works for problems with special structure. Two algorithms matter to us. Shor finds periods, which breaks factoring and discrete logarithms: RSA and every elliptic curve signature. Grover speeds up brute-force search, but only by a square root, so a 256-bit hash keeps about 128 bits of security. The Google Quantum AI paper (2026) puts a 256-bit curve at under 1,200 logical qubits, or minutes on under half a million physical qubits; no machine today can run it.',
			show: 'Write two lines on the board: Shor: exponential speedup, breaks public-key signatures. Grover: square-root speedup, weakens hashes and AES a little.',
			ask: 'If quantum computers are so powerful, why will they not replace your laptop?',
			answer: 'They are only faster on problems with the right structure. For spreadsheets, games or a web server they offer nothing, and they need extreme cooling and error correction.',
			next: 'So what exactly breaks, and what does not?',
			refs: `${GOOGLE} (Babbush, Zalcman, Gidney, Drake, Boneh and others, 2026) ; ${POST.qubits} ; ${POST.bqp}`,
		},
	});
	d.grid(s, [
		{ title: 'Qubits and interference', body: 'Qubits hold blends of 0 and 1. Algorithms make wrong answers cancel out. Only works on structured problems.' },
		{ title: "Shor's algorithm", body: 'Turns a public key into its private key, for RSA and every elliptic curve. This is the threat to signatures.' },
		{ title: "Grover's algorithm", body: 'Speeds up brute-force search by a square root only. A 256-bit hash keeps about 128 bits of security.' },
	], { y: 2.75, h: 2.85, bodySize: 15 });
	d.bar(s, 'Google, 2026: under 1,200 logical qubits break a 256-bit curve. No machine today can run it.', 5.95);
}

// 07 What breaks and what does not
{
	const s = d.slide({
		eyebrow: 'PART 2 · WHAT IS TRUE',
		title: 'What breaks and what does not',
		subtitle: 'Keys break. Hashes hold. So your address can stay; the key behind it has to change.',
		note: {
			explain: 'Shor breaks signatures; Grover only weakens hashes. A Sui address is BLAKE2b-256 of the scheme flag and the public key. Grover only halves a hash, so the address itself is fine. What breaks is the signature scheme behind it: Ed25519, secp256k1 and secp256r1, which passkeys use. zkLogin is elliptic-curve math too: a Groth16 proof plus a short-lived classical key. Mysten\'s own blog says the exposure is "concentrated almost entirely in signatures rather than hashing". Repeat the framing: this is every chain, not a Sui problem.',
			show: 'Ask the room to name what they sign with today: wallet extension, passkey, Google login, hardware wallet. Map each to a row.',
			ask: 'If the address is safe, why can an attacker still take the funds?',
			answer: 'The chain only checks signatures. Every transaction you sign publishes your public key, and it stays onchain for anyone to collect; with Shor, the attacker derives the private key from it and signs as you. That is why Charles Hoskinson keeps pointing at Satoshi\'s coins: about 1.1 million BTC in early outputs whose public keys have been visible since 2009, and nobody can move them.',
			next: 'So what does quantum safe actually mean?',
			refs: `${SUI_PQ} ; Sui address derivation: BLAKE2b-256(flag || public key) ; ${POST.shor} ; ${POST.grover} ; ${POST.exposed} ; ${POST.satoshi} (Hoskinson on Satoshi's P2PK coins)`,
		},
	});
	d.table(s, [
		['Cryptography', 'Where you meet it', 'Against a quantum computer'],
		['Ed25519, secp256k1, secp256r1', 'Signing transactions: wallets, passkeys', 'Broken: Shor recovers the private key'],
		['Groth16 proofs, short-lived keys', 'zkLogin (Google, Apple sign-in)', 'Broken: also elliptic-curve math'],
		['BLAKE2b-256 hash', 'Turning a public key into your address', 'Holds: Grover leaves about 128 bits'],
		['AES-256, ChaCha20', 'Encrypting backups and connections', 'Holds: Grover halves, still strong'],
		['ML-DSA-65', 'Post-quantum Sui accounts', 'Holds: no known quantum shortcut'],
	], { widths: [3.5, 4.1, 3.95], rowH: 0.56, size: 14 });
	d.bar(s, 'Your public key goes onchain the first time you send. About 1.1M BTC attributed to Satoshi sit behind exposed keys.', 6.42);
}

// 08 What quantum safe means
{
	const s = d.slide({
		eyebrow: 'PART 2 · WHAT IS TRUE',
		title: 'What quantum safe means, and when to act',
		subtitle: 'New math with no known quantum shortcut, standardised by NIST. And a rule of thumb for timing.',
		note: {
			explain: 'Drake says months. Saylor says no attack has been shown. Mosca\'s rule works without knowing which of them is right. Quantum safe, or post-quantum, means signatures built on problems Shor does not help with: lattices for ML-DSA, hash functions for SLH-DSA. NIST ran a public competition from 2016 and published FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA) in August 2024. Falcon, FIPS 206, is still not final, which is one reason Sui chose ML-DSA. Mosca\'s rule decides timing: X is how long your keys must stay safe, Y is how long migrating takes, Z is how long until a capable quantum computer. If X plus Y is more than Z, you are already late.',
			show: 'Do Mosca\'s rule with the room for a treasury: it must be safe for 10 years, migrating every signer takes 3 years. Nobody knows Z, so the honest answer is start now.',
			ask: 'A meme coin wallet and a 20-year treasury. Which one needs to move first?',
			answer: 'The treasury. Its X is large. The meme wallet may be empty long before Z arrives.',
			next: 'Part three: while the timeline argued, Sui shipped. Here is how it answered.',
			refs: `${FIPS} ; https://csrc.nist.gov/pubs/fips/205/final ; ${SUI_PQ} (Falcon not final)`,
		},
	});
	d.compare(s,
		{ title: 'Quantum safe means', bullets: ['Math with no known quantum shortcut', 'Lattices (ML-DSA) or hashes (SLH-DSA)', 'NIST FIPS 204 and 205, August 2024', 'Falcon (FIPS 206) is still not final'] },
		{ title: "When to act: Mosca's rule", bullets: ['X: how long keys must stay safe', 'Y: how long the migration takes', 'Z: years until a quantum computer', 'If X + Y > Z, you are already late'] },
		{ y: 2.6, h: 4.15 });
}

// 09 How Sui answered
{
	const s = d.slide({
		eyebrow: 'PART 3 · HOW SUI ANSWERS IT',
		title: 'While the timeline argued, Sui shipped',
		subtitle: 'From a plan in August to testnet in November. Dates and views from the posts; testnet checked by us.',
		note: {
			explain: 'Same months, other story. 6 August: Sui announces its plan, ML-DSA-65 for everyday accounts and SLH-DSA for high-value vaults, with address aliases to move accounts over. 9 October, the day after the Drake post: Adeniyi Abiodun, Mysten co-founder, posts that post-quantum accounts go live on devnet next Monday, "well ahead of schedule". 13 October: Kostas Chalkias, Mysten\'s chief cryptographer, reports Sui\'s first native quantum-safe transaction on devnet. 15 October: Adeniyi again, "The first post-quantum $BTC transaction will happen on #Sui": our reading is Hashi, which we built on in November, plus an ML-DSA-65 account. Late November: testnet switches it on with protocol 143. Mainnet is targeted for early 2027.',
			show: 'Read it left to right, top to bottom, then go back to slide 2 and compare the dates.',
			ask: 'On 8 October the timeline said move to fresh wallets. What did Sui ship that week?',
			answer: 'Post-quantum accounts on devnet, and a way to move an existing account onto them without a new address. Moving to a fresh wallet still leaves you on the same breakable curve.',
			next: 'What exactly did Sui build?',
			refs: `${POST.plan} (6 Aug) ; https://theblock.co/post/410968/sui-post-quantum-signature-scheme ; ${POST.monday} (9 Oct, 46K views) ; ${POST.first} (13 Oct) ; ${POST.btc} (15 Oct, 64K views) ; GraphQL protocolConfigs on testnet, 4 Dec 2026`,
		},
	});
	d.grid(s, [
		{ title: '6 Aug · The plan', body: 'ML-DSA-65 for everyday accounts, SLH-DSA for high-value vaults, address aliases to move over.' },
		{ title: '9 Oct · Next Monday', body: 'Adeniyi Abiodun, Mysten co-founder: post-quantum accounts go live on devnet next Monday. 46K views.' },
		{ title: '13 Oct · First transaction', body: "Sui's first native quantum-safe transaction, on devnet. Mainnet still rejects it." },
		{ title: '15 Oct · Bitcoin next', body: '"The first post-quantum $BTC transaction will happen on #Sui." Hashi plus ML-DSA-65. 64K views.' },
		{ title: 'Late Nov · Testnet', body: 'Testnet switches ML-DSA-65 on with protocol 143, alone and in a multisig. We ran both on 4 Dec.' },
		{ title: 'Early 2027 · Mainnet', body: 'The target, after audits. Nothing switches by itself: each account opts in.' },
	], { y: 2.6, h: 1.98 });
}

// 10 How Sui solves it
{
	const s = d.slide({
		eyebrow: 'PART 3 · HOW SUI SOLVES IT',
		title: 'How Sui solves it',
		subtitle: 'From Mysten Labs, "Sui\'s post-quantum signature schemes", 18 August 2026, and our own runs.',
		note: {
			explain: 'This is the plan from August, and what shipped. Sui adds ML-DSA-65 as a native key type, derived from the phrase people already have (the plan promised that, and it shipped: MLDSA65Keypair.deriveKeypair in @mysten/sui, which Q-Wallet uses; if a student read that the SDK cannot do it, that was true early on and is not now), and address aliases let an existing address accept the new key and drop the old one. It is opt-in: nothing moves until the owner signs. For the most valuable assets, Mysten plans SLH-DSA vaults checked in Move, hash-based and very conservative; on 4 December 2026 no network had an SLH-DSA flag yet. In reserve, a Mysten paper shows how an EdDSA owner could prove they know their seed in zero knowledge, which works even for exposed keys; Mysten calls it a killswitch, not a launch feature. This builds on key rotation you may have seen with us: multisig, zkLogin, and October\'s passkeys with aliases.',
			show: 'Draw an address with a list of keys behind it. Add Q. Remove X. The address never moves.',
			ask: 'Why is it opt-in instead of Sui upgrading every account automatically?',
			answer: 'Adding a key to an account needs the current key\'s signature. If Sui could add keys without you, so could an attacker.',
			next: 'Every key type Sui accepts, and where ML-DSA-65 fits.',
			refs: `${SUI_PQ} ; ${EDDSA} (Baldimtsi, Chalkias, Roy, Sedaghat; FC 2026)`,
		},
	});
	d.grid(s, [
		{ title: 'ML-DSA-65 key', body: 'A native key type, flag 7, NIST level 3. Validators check it like any other signature.' },
		{ title: 'Same phrase', body: "Derived at m/94'/784' beside today's m/44'/784'. Backups do not change." },
		{ title: 'Address aliases', body: 'An address keeps a list of keys allowed to sign. Add the new one, retire the old.' },
		{ title: 'Opt-in', body: 'Nothing moves until the owner signs. Each account chooses when to switch.' },
		{ title: 'SLH-DSA vaults', body: 'Hash-based signatures checked in Move, for high-value assets. Planned; on no network yet.' },
		{ title: 'A killswitch', body: 'A zero-knowledge proof of the old EdDSA seed, kept in reserve. Mysten paper, FC 2026.' },
	], { y: 2.6, h: 1.98 });
}

// 11 Every key type Sui accepts
{
	const s = d.slide({
		eyebrow: "PART 3 · SUI'S ANSWER",
		title: 'Every key type Sui accepts',
		subtitle: 'The flag byte in front of every Sui signature says which scheme signed. Flags from @mysten/sui 2.39.0.',
		note: {
			explain: 'Sui is unusually flexible: one chain, seven ways to authorise a transaction. Each signature starts with a flag byte. Today only flag 7 is quantum safe. A multisig is as strong as the keys it requires; Mysten\'s blog describes a two-of-two multisig that needs both a classical and a post-quantum signature, a useful bridge while wallets catch up. On testnet an ML-DSA-65 key works as a multisig member today, and Q-Wallet\'s card 03 builds exactly that two-of-two.',
			show: 'Open src/lib/sui.ts or the SDK file cryptography/signature-scheme: SIGNATURE_SCHEME_TO_FLAG lists exactly these.',
			ask: 'Your users sign in with Google through zkLogin. Are they quantum safe?',
			answer: 'Not as built today. The proof and the short-lived key are both elliptic-curve based. Sui would need a post-quantum version, or the account moves to ML-DSA.',
			next: 'Zoom in on the two we use today: Ed25519 and ML-DSA-65.',
			refs: `@mysten/sui 2.39.0 dist/cryptography/signature-scheme ; ${SUI_PQ}`,
		},
	});
	d.table(s, [
		['Scheme', 'Flag', 'Who uses it', 'Quantum safe?'],
		['Ed25519', '0', 'Sui CLI, most Sui wallets', 'No'],
		['secp256k1', '1', 'Bitcoin and Ethereum style keys', 'No'],
		['secp256r1', '2', 'Secure enclaves, HSMs', 'No'],
		['Multisig', '3', 'Teams, treasuries', 'Only as safe as its keys'],
		['zkLogin', '5', 'Sign in with Google or Apple', 'No'],
		['Passkey', '6', 'Face ID, fingerprint, phones', 'No (secp256r1)'],
		['ML-DSA-65', '7', 'Post-quantum accounts, multisig members', 'Yes (testnet and devnet)'],
	], { widths: [2.6, 1.0, 4.6, 3.35], rowH: 0.47, size: 14 });
}

// 12 ML-DSA-65 against Ed25519
{
	const s = d.slide({
		eyebrow: "PART 3 · SUI'S ANSWER",
		title: 'ML-DSA-65 against Ed25519',
		subtitle: 'Same backup, bigger signatures, no slower to check. Sizes measured on testnet with @mysten/sui 2.39.0.',
		note: {
			explain: 'ML-DSA is the lattice signature NIST standardised as FIPS 204; 65 is the middle parameter set, NIST level 3, which Sui chose over the cheaper level. What you back up does not change: a 32-byte seed, from the same phrase. The price is size: a Sui transaction carries flag, signature and public key, 5,262 bytes against 97. Post-quantum does not mean slower: Sui\'s benchmark page has ML-DSA-65 verifying in 24.3 microseconds against 27.9 for Ed25519, and Mysten\'s blog calls it close enough that the cost per signature does not rise. It means heavier, not slower. In a multisig the ML-DSA-65 part dominates: our two-of-two with one Ed25519 and one ML-DSA-65 signature was 5,370 bytes on testnet.',
			show: 'After the first post-quantum send in the app, the size bar shows 97 B against the 5,262 B it measured from the real signature.',
			ask: 'Sign the same transaction twice with ML-DSA-65 and you get two different signatures. Bug?',
			answer: 'No. Hedged signing mixes fresh randomness into every signature, which hardens it against fault and side-channel attacks. Both verify. Never treat a signature as a unique id.',
			next: 'Remember Saylor: Bitcoin can upgrade. How have upgrades like this gone before?',
			refs: `${FIPS} ; ${SUI_PQ} ; https://www.sui.io/blog/making-sui-quantum-ready ; ${POST.bench} (Sui benchmark page, as posted 26 Jul) ; @mysten/sui/keypairs/mldsa65`,
		},
	});
	d.table(s, [
		['', 'Ed25519 (today)', 'ML-DSA-65 (post-quantum)'],
		['Standard', 'RFC 8032', 'NIST FIPS 204, level 3'],
		['Hard problem', 'Elliptic curve discrete log', 'Module lattices'],
		['Sui signature flag', '0x00', '0x07'],
		['What you back up', '32-byte seed from your phrase', '32-byte seed from the same phrase'],
		['Public key', '32 bytes', '1,952 bytes'],
		['Signature', '64 bytes', '3,309 bytes'],
		['In the transaction', '97 bytes', '5,262 bytes'],
		['Verify time (Sui benchmark)', '27.9 microseconds', '24.3 microseconds: no slower'],
		['Signing', 'Deterministic', 'Hedged: fresh randomness each time'],
	], { widths: [3.4, 3.7, 4.45], rowH: 0.4, size: 13 });
}

// 13 Can upgrade is not upgraded
{
	const s = d.slide({
		eyebrow: 'PART 3 · "WE CAN UPGRADE"',
		title: '"Can upgrade" is not "upgraded"',
		subtitle: 'Changing cryptography is slow everywhere. The winners built a way to swap it in advance.',
		note: {
			explain: 'Saylor is right that Bitcoin can upgrade. History says how long "can" takes. SHA-1: weaknesses were published in 2005, browsers only stopped trusting SHA-1 certificates in early 2017, and the first public collision (SHAttered) landed weeks later. Bitcoin hides public keys behind a hash until you spend, but reused and old outputs have visible keys, and BIP-360, a draft for outputs ready for post-quantum signatures, entered the BIP repository only in February 2026 and, now called Pay-to-Merkle-Root, is still a draft as of 2 December 2026. Ethereum accounts cannot change their key; Vitalik Buterin\'s 2024 plan B is a recovery hard fork after theft starts. The lesson is crypto agility: the ability to swap the algorithm without breaking identities.',
			show: 'Ask: which of these would you rather be on the day a quantum computer is announced?',
			ask: 'Why not just wait for the emergency and hard fork, like Ethereum\'s plan B?',
			answer: 'A fork after theft starts means rolling back blocks, new software for everyone, and some users still lose funds. Migrating before is cheap; migrating during is chaos.',
			next: 'Where is Sui\'s version live today?',
			refs: `shattered.io and the Chromium SHA-1 deprecation (Chrome 56, Jan 2017) ; ${BIP360} (Status: Draft, last edited 2 Dec 2026) ; ethresear.ch "How to hard-fork to save most users' funds in a quantum emergency" (Mar 2024) ; ${POST.saylor}`,
		},
	});
	d.steps(s, [
		{ title: 'The web', body: 'SHA-1 weaknesses known in 2005. Browsers dropped it in 2017, weeks before the first public collision.' },
		{ title: 'Bitcoin', body: 'Keys hidden behind a hash until spent. BIP-360, for post-quantum outputs, is still a draft in December 2026.' },
		{ title: 'Ethereum', body: 'Accounts cannot change their key. Plan B (2024): a recovery hard fork after theft begins.' },
		{ title: 'The lesson', body: 'Build a way to swap the algorithm before you need it, without breaking any address.' },
	], { y: 2.9, h: 3.85, bodySize: 15 });
}

// 14 Where it is live
{
	const s = d.slide({
		tone: 'dark',
		eyebrow: 'PART 3 · WHERE IT IS LIVE',
		title: 'Live status: testnet now, mainnet next',
		subtitle: "Feature flag mldsa65_auth, read from each network's GraphQL protocolConfigs on 4 Dec 2026.",
		note: {
			explain: 'Sui ships post-quantum signing behind a protocol feature flag. It started on devnet, and in late November 2026 testnet switched it on with protocol 143, for single accounts and as a multisig member. Mainnet is on protocol 144 with the flag still off, so check the flag, not the version. Mainnet is targeted for early 2027, subject to audits. Even then nothing switches by itself; each account opts in. Devnet has one more flag, reject_mldsa65_in_legacy_multisig, which refuses ML-DSA-65 only in the old multisig format.',
			show: 'The network check card in the app runs this query live against all three networks. If it says unknown, the request failed; that is not the same as off.',
			ask: 'Why does the app show unknown instead of off when the request fails?',
			answer: 'A failed read is not evidence. Showing off would be a guess presented as fact.',
			next: 'Before the line, two questions you will get after last week.',
			refs: `https://graphql.devnet.sui.io/graphql ; https://graphql.testnet.sui.io/graphql ; https://graphql.mainnet.sui.io/graphql ; ${SUI_PQ}`,
		},
	});
	const nets = [
		['TESTNET', 'On', 'protocol 144', 'Since late November. Q-Wallet runs here.', true],
		['DEVNET', 'On', 'protocol 145', 'Where it started. Also in the app.', true],
		['MAINNET', 'Off', 'protocol 144', 'Targeted for early 2027. Opt-in.', false],
	];
	const w = (CW - 0.36) / 3;
	nets.forEach(([net, state, proto, body, on], i) => {
		const x = M + i * (w + 0.18), y = 2.8;
		card(s, x, y, w, 2.05, on ? C.blue : C.dcard, on ? null : C.dline);
		mono(s, net, x + 0.25, y + 0.22, 2, 0.22, 11, on ? C.pale : C.peri, { charSpacing: 1 });
		mono(s, proto, x + w - 2.25, y + 0.22, 2, 0.22, 11, on ? C.pale : C.dim, { align: 'right' });
		text(s, state, x + 0.25, y + 0.55, w - 0.5, 0.7, 40, C.near);
		text(s, body, x + 0.25, y + 1.38, w - 0.5, 0.55, 14, on ? C.pale : C.dim);
	});
	d.code(s, [
		'// src/lib/sui.ts, readPqFlags(): one request per network',
		"body: JSON.stringify({ query: '{ protocolConfigs { protocolVersion featureFlags { key value } } }' })",
		"const f = c.featureFlags.find((x) => x.key === 'mldsa65_auth');",
		'// a failed read returns mldsa: null (unknown), never false (off)',
	].join('\n'), { y: 5.05, h: 1.75, lang: 'TYPESCRIPT', size: 11 });
}

// 15 Two questions you will get
{
	const s = d.slide({
		eyebrow: 'PART 3 · TWO QUESTIONS YOU WILL GET',
		title: 'Two questions you will get',
		subtitle: 'Both came straight out of last week. Have the answers ready.',
		note: {
			explain: 'Question one: "Anthropic attacked lattices, and ML-DSA-65 is a lattice scheme. So is Sui\'s fix broken?" No. The paper says its algorithms are not practical for ML-DSA\'s parameters, the reviewers put even the smallest variant, ML-DSA-44, above 2^1000 quantum operations, and Sui chose the larger ML-DSA-65. The White House, NSA and CISA statement says the AI advances are not an immediate and widespread threat. And this is exactly why aliases matter: if a scheme ever weakens, you swap the key again without changing your address. Sui\'s plan also has a hash-based option, SLH-DSA, for vaults, which the lattice papers do not touch. Question two: "The NSA flagged Ed25519 and P-256. Those are Sui\'s default keys and passkeys." Right, and that is the point of today. Those are the keys you migrate away from, and Sui lets you do it in place.',
			show: 'Ask the room the first question before you show the answers. Let someone try.',
			ask: 'Which answer depends on address aliases?',
			answer: 'Both. Aliases are what let an account swap away from Ed25519 today, and swap again later if ML-DSA ever weakens, without a new address.',
			next: 'Which brings us to the line to remember from today.',
			refs: `${TENABLE} ; ${CRYPTOBRIEFING} ; ${RECORD} ; ${BREACH} ; ${SUI_PQ}`,
		},
	});
	twoCards(s,
		{ title: '"Anthropic attacked lattices. Is ML-DSA-65 broken?"', bullets: ['No. The paper: "not practical for the parameter sets of ML-KEM and ML-DSA"', 'Reviewers: over 2^1000 operations even for ML-DSA-44; Sui uses the larger 65', 'The agencies: not an immediate and widespread threat', 'If a scheme ever weakens, aliases swap the key again. Same address'] },
		{ title: '"The NSA flagged Ed25519 and P-256. Those are Sui\'s keys."', bullets: ['Right. Ed25519 is the default; P-256 is behind passkeys', 'Those are exactly the keys you migrate away from', 'Sui does it in place: add ML-DSA-65, retire the old key', "Same address, same assets. That is today's build"] });
}

// 16 The line
d.statement({
	eyebrow: 'THE LINE',
	line1: "Bitcoin's answer: we can upgrade someday.",
	line2: "Sui's answer: already on testnet,\nand you keep your address.",
	body: 'Q-Wallet shows it today: a post-quantum key from the phrase you already have, and address aliases that move your account onto it. Same address, same assets, old key retired.',
	note: {
		explain: 'Say it slowly, word for word: "Bitcoin\'s answer is: we can upgrade someday. Sui\'s answer is: it is already on testnet, and you keep your address." Be fair: Bitcoin can upgrade, and Saylor is right that nobody has shown an attack. The difference is that on Sui the upgrade exists, it is on a public test network, and an account can make the switch without changing who it is.',
		show: 'Leave it up for a beat. Then open the app.',
		ask: 'What does "you keep your address" save a real business?',
		answer: 'Every place the address is written: exchange deposit lists, payroll, invoices, names, allowlists, other contracts. A new address breaks all of them.',
		next: 'Part four: we build it. Path A first, a quantum-safe key.',
	},
});

// 17 Path A: a quantum-safe key
{
	const s = d.slide({
		tone: 'dark',
		eyebrow: 'PART 4 · PATH A · SRC/LIB/KEYS.TS',
		title: 'Path A: a quantum-safe key',
		subtitle: 'From the phrase you already have. Q is a new account, quantum safe from day one; nothing to migrate.',
		note: {
			explain: "deriveKeypair takes the phrase and an optional path. Ed25519 defaults to m/44'/784'/0'/0'/0', the path Sui wallets use. MLDSA65Keypair defaults to m/94'/784'/0'/0'/0'. Q has its own address, because an address is a hash of the flag and the public key. Path A suits new users and new treasuries: start on Q and there is nothing to migrate. Path B is for addresses you want to keep.",
			show: 'Click Create a new wallet in the app; the header says Sui testnet. Two addresses appear: X, the classic key, and Q, the quantum-safe key. Fund X (the Faucet button solves a proof of work in the tab, from seconds to two minutes; faucet.sui.io is the other way), fund Q from X, then send with Q and watch the size bar.',
			ask: 'Both keys come from the same phrase. If the phrase leaks, what happens?',
			answer: 'Both keys leak. The phrase is the root secret. A post-quantum key protects against a quantum attacker, not against a stolen phrase.',
			next: 'Path B: keep the address you already have.',
			refs: '@mysten/sui 2.39.0: Ed25519Keypair.deriveKeypair, MLDSA65Keypair.deriveKeypair, DEFAULT_MLDSA65_DERIVATION_PATH',
		},
	});
	d.code(s, [
		"import { Ed25519Keypair } from '@mysten/sui/keypairs/ed25519';",
		"import { MLDSA65Keypair } from '@mysten/sui/keypairs/mldsa65';",
		"import { generateMnemonic, validateMnemonic } from '@scure/bip39';",
		'',
		'export function newPhrase() { return generateMnemonic(wordlist, 128); }   // 12 words',
		'',
		'export function keysFrom(saved: Saved): Keys {',
		"  if (!validateMnemonic(mnemonic, wordlist)) throw new Error('That is not a valid 12 or 24 word phrase');",
		'  return {',
		"    classic: Ed25519Keypair.deriveKeypair(mnemonic),   // m/44'/784'/0'/0'/0'   address X",
		"    quantum: MLDSA65Keypair.deriveKeypair(mnemonic),   // m/94'/784'/0'/0'/0'   address Q",
		'  };',
		'}',
	].join('\n'), { size: 11 });
}

// 18 Path B: upgrade an existing wallet
{
	const s = d.slide({
		tone: 'dark',
		eyebrow: 'PART 4 · PATH B · THE MIGRATION',
		title: 'Path B: upgrade a wallet, keep its address',
		subtitle: 'X is the address you keep, Q the quantum-safe key. Only the key allowed to sign for X changes.',
		note: {
			explain: 'Order is the whole lesson. enable, add and remove are entry functions in sui::address_alias (0x2), so each must be a top-level command, and enable and add cannot share a transaction. The AddressAliases object id is derived from 0xa and the address, so the app reads it without an indexer. After step 4 the list holds only Q, and validators demand Q for anything X sends. Do this while the old key is still safe: on the day Ed25519 can be forged, an attacker could add their own key instead.',
			show: 'Click the four buttons in card 02, then Prove. Open src/lib/sui.ts: aliasEnable, aliasAdd and aliasRemove are three framework calls, no custom Move.',
			ask: 'What happens if you run step 4 before step 3 and Q turns out to be wrong or lost?',
			answer: 'X is locked for good: the only key on its list is one you cannot use. Q-Wallet allows Retire as soon as Q is listed, fine for a class on a test network. A production wallet should require a successful signature from Q as X first.',
			next: 'Proof that it worked.',
			refs: 'sui::address_alias (enable, add, remove) ; src/lib/sui.ts',
		},
	});
	d.steps(s, [
		{ title: 'Enable', body: 'Turn on aliases, signed by the classic key. X now lists [X].' },
		{ title: 'Add Q', body: 'add(Q), signed by the classic key, in its own transaction. [X, Q].' },
		{ title: 'Send as X', body: 'Sender X, signature from Q. Accepted because Q is listed.' },
		{ title: 'Retire X', body: 'remove(X), signed by Q. [Q]. Only after step 3 worked.' },
		{ title: 'Refused', body: 'The classic key is now rejected: Required Signature from Q is absent.' },
	], { y: 2.95, h: 3.75, bodySize: 15 });
}

// 19 Proof
{
	const s = d.slide({
		eyebrow: 'PROOF ON TESTNET',
		title: 'Proof: the run on the live site',
		subtitle: 'pnpm e2e against the Vercel app on testnet, 4 Dec 2026. X = 0x0b73...ed67, Q = 0xe720...50bb.',
		note: {
			explain: 'Every row is a real testnet transaction from the live site. X is an Ed25519 address, Q an ML-DSA-65 address, and M the two-of-two multisig of both keys. The last row is the moment of the lesson: after retirement the old key cannot sign for its own address any more. In November this ran on devnet; same code path, now on testnet.',
			show: 'Open one ML-DSA-65 transaction on suiscan.xyz/testnet and point at the signature size. Then run pnpm e2e yourself and compare.',
			ask: 'In November these digests were on devnet. Why does it matter that they are on testnet now?',
			answer: 'Devnet is wiped from time to time, so a proof there can vanish. Testnet keeps its history, and it is the network apps stage on before mainnet, so this is the last stop before real users.',
			next: 'What will bite you, and how to run it yourself.',
			refs: `${LIVE} ; scripts/.e2e-result.json`,
		},
	});
	d.table(s, [
		['Step', 'Sender', 'Signed by', 'Digest'],
		['Fund Q from X', 'X', 'Ed25519', '8ZCWXbSroLeeRjjt44Nh67qCgfbWGZR4UDYvDob5L17s'],
		['Send with ML-DSA-65', 'Q', 'ML-DSA-65', '65myf3Sz3ciXCuxo3r4rjSvkMUtGWjj1oBLN7sfLe5gG'],
		['Turn on aliases', 'X', 'Ed25519', 'EypqevsXJsFp2kLdypRmysoKQpWtFd2ZbwAKZosRbWSL'],
		['Add Q as an alias', 'X', 'Ed25519', 'C7o7hCFk2gqhFXnMugMVNXDhbqGE1s9f58CaFePU353G'],
		['Send as X', 'X', 'ML-DSA-65', '6SeuSHzHA2o42JG8zETg8DjEWgnHrDABdZaCjhapTmiu'],
		['Retire the classic key', 'X', 'ML-DSA-65', '81X3GTSfEUHoX9fzCCfcorAEyYWhsQnd84Vi6D1nBEP7'],
		['Send from the 2-of-2 multisig', 'M', 'Both', 'BdMWSuTjYywrfS8P1Q778T2ZrDXgcYNrwSseiYkDCimB'],
		['Classic key afterwards', 'X', 'Ed25519', 'Refused: Required Signature from 0xe720...50bb is absent'],
	], { widths: [3.0, 0.95, 1.65, 5.95], rowH: 0.43, size: 13, monoCols: [3] });
}

// 20 Gotchas and build it
{
	const s = d.slide({
		tone: 'dark',
		eyebrow: 'BUILD IT',
		title: 'Run Q-Wallet, and what will bite you',
		subtitle: 'Node 22+, pnpm and a browser. No environment variables and no server code. Testnet by default.',
		note: {
			explain: 'Everyone runs it on their own laptop. Keys stay in the browser and the app talks straight to the testnet full node over gRPC, and to the faucet, which now sends CORS headers, so November\'s faucet relay is gone. The faucet hands out a proof-of-work puzzle before it pays; the app solves it in the tab. Faucet SUI lands in the address balance, not as a coin, and the app still pays gas from it. The six gotchas on the right all came up while building and running Q-Wallet.',
			show: 'Do the clicks live on the projector, saying which key signs each time. Then the room repeats it in pairs. If the faucet is slow or limits the room, send testnet SUI to a few classic addresses yourself (sui client send-funds) and let pairs share.',
			ask: 'Which of the six would cost a real user their account?',
			answer: 'Order. Retiring the classic key before the new key has worked can lock an account for good. The others cost time or bytes.',
			next: 'What to take home.',
			refs: `${REPO} ; ${LIVE}`,
		},
	});
	d.code(s, [
		'git clone https://github.com/Nuel-osas/day1-quantum-safe-wallet',
		'cd day1-quantum-safe-wallet',
		'pnpm install',
		'pnpm dev      # http://localhost:5292',
		'pnpm build    # typecheck, then production build',
		'pnpm e2e      # clicks the whole flow on testnet',
		'',
		'# the same run against the live site',
		'APP_URL=https://day1-quantum-safe-wallet.vercel.app \\',
		'  pnpm e2e',
	].join('\n'), { w: 6.2, lang: 'SHELL', size: 10.5 });
	const x = M + 6.5, w = CW - 6.5;
	[
		['Not on mainnet yet', 'mldsa65_auth is on for testnet and devnet only'],
		['5 KB per signature', '5,262 bytes against 97; count it in batches'],
		['Random signatures', 'Never use a signature as an id'],
		['Order matters', 'Retire the old key only after Q signed as X'],
		['Faucet proof of work', 'Seconds to two minutes; pair up'],
		['Keys in localStorage', 'Fine on a test network, never real money'],
	].forEach(([t, b], i) => {
		const y = 2.85 + i * 0.66;
		mono(s, String(i + 1).padStart(2, '0'), x, y + 0.03, 0.45, 0.22, 11, C.peri);
		text(s, t, x + 0.5, y, w - 0.5, 0.3, 16, C.near);
		text(s, b, x + 0.5, y + 0.31, w - 0.5, 0.28, 12.5, C.dim);
	});
}

// 21 Take home
d.statement({
	eyebrow: 'TAKE HOME',
	line1: 'Change the key, keep the address.',
	line2: 'Switch while the old key\nis still safe.',
	body: 'The next quantum headline will come, and someone will say Bitcoin can upgrade. You can show an account that already did: a post-quantum key from the same phrase, aliases to keep the address. Live on testnet, mainnet targeted for early 2027. Each account opts in, so migrate early.',
	note: {
		explain: 'Three things to remember: quantum breaks signature keys, not hashes or addresses; Sui\'s fix is a new key type plus aliases, so the address stays; and it is opt-in, so someone has to make the switch, ideally a wallet with one prompt, and before the old key can be forged.',
		show: 'Leave the app on the final screen with the refusal visible.',
		ask: 'What would you migrate first: your own deploy key, a treasury, or user wallets?',
		answer: 'Long-lived, high-value keys first: treasuries, upgrade authority holders, multisig members. User wallets follow once wallets support the key type.',
		next: 'Day 2: what changed on Sui. The latest protocol upgrades, the new 1 SUI publish charge, and what they mean for your code.',
	},
});

const header = `# Day 1 Speaker Notes: Quantum-Safe Sui

Day 1, SuiHub Lagos, December 2026. Deck: teaching/Day1_Quantum_Safe_Sui.pptx (21 slides, rebuilt with \`pnpm slides\`). App: ${LIVE}. Repo: ${REPO}.

Tell it as a story: the panic (a warning on 8 October, the Anthropic lattice papers on 30 November, the NSA on 2 December, a crash on 3 to 5 December), what is actually true, how Sui answered while everyone argued, the line, then build. The line to say: "Bitcoin's answer is: we can upgrade someday. Sui's answer is: it is already on testnet, and you keep your address."

Framing to keep all day: quantum computers threaten the elliptic-curve keys every major chain uses. No machine can do it today. Sui is early with a way out; it is not at risk because of something it did.

Two cautions. The crash prices on slide 2 are real (CoinGecko), but the cause is what posts said; some crash posts repeated unconfirmed rumours such as "P-256 is broken". And if anyone says the SDK cannot derive a post-quantum key from a seed phrase: it can now, and Q-Wallet does exactly that.

What changed since the November class, for anyone who was there: post-quantum signing moved from devnet to testnet (protocol 143, late November), an ML-DSA-65 key now works as a multisig member (card 03 in the app), and the faucet asks for a proof of work, which the app solves in the tab.

## Before class

- Run \`APP_URL=${LIVE} pnpm e2e\` on the morning of class. It funds a fresh classic address with 0.2 testnet SUI from your Sui CLI (the CLI must be on testnet with some SUI), then clicks every step. If anything differs from slide 19, paste the new digests from scripts/.e2e-result.json and rebuild the deck.
- Check the flag: the network check card in the app, or the protocolConfigs query on slide 14. On 4 Dec 2026: testnet 144 on, devnet 145 on, mainnet 144 off.
- Students need Node 22+, pnpm and a browser. No wallet extension and no environment variables.
- Funding a full room: the Faucet button takes from a few seconds to two minutes per request (6 s and 42 s in our runs) and the faucet limits by IP. Plan pairs, point people at faucet.sui.io, and keep a few SUI on your CLI to send with \`sui client send-funds --to <address> --amount 200000000 --from-address-balance\` to anyone stuck.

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

`;

d.save(OUT, NOTES, header).then((r) => console.log(`wrote ${r.out} (${r.slides} slides) and ${r.notesOut}`));
