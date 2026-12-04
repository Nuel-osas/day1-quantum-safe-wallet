// Clicks through the whole Q-Wallet flow in headless Chrome against real testnet (or devnet).
//   APP_URL=http://localhost:5292 pnpm e2e              testnet, classic funded with 0.2 SUI by the Sui CLI
//   NETWORK=devnet pnpm e2e                             devnet instead
//   FAUCET=1 pnpm e2e                                   fund through the app's Faucet button (proof of work, slow)
// CLI funding uses `sui client send-funds` from the CLI's active address, which must be on the same network.
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const APP = process.env.APP_URL ?? 'http://localhost:5292';
const NETWORK = process.env.NETWORK === 'devnet' ? 'devnet' : 'testnet';
const USE_FAUCET = process.env.FAUCET === '1';
const SHOTS = process.env.SHOTS ?? new URL('./.shots/', import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, protocolTimeout: 600_000 });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1100 });
page.on('console', (m) => m.type() === 'error' && console.log('  [console]', m.text().slice(0, 200)));

const text = (sel: string) => page.$eval(sel, (e) => (e as HTMLElement).innerText.trim());
async function idle() {
	await page.waitForFunction(() => !document.querySelector('[data-testid=busy]'), { timeout: 120_000 });
	const err = await page.$('[data-testid=error]');
	if (err) throw new Error('app error: ' + (await text('[data-testid=error]')));
}
const enabled = (id: string) =>
	page.waitForFunction((id) => { const b = document.querySelector(`[data-testid=${id}]`) as HTMLButtonElement | null; return !!b && !b.disabled; }, { timeout: 90_000, polling: 1500 }, id);
async function click(id: string, label: string) {
	await enabled(id);
	const before = (await page.$$('[data-testid=digest]')).length;
	await page.click(`[data-testid=${id}]`);
	await idle();
	const after = await page.$$eval('[data-testid=digest]', (els) => els.map((e) => e.textContent));
	const digest = after.length > before ? after[0] : null;
	console.log(`  ${label}: ${digest}`);
	return digest;
}

function cliFund(to: string, mist: number) {
	const env = execFileSync('sui', ['client', 'active-env'], { encoding: 'utf8' }).trim().split('\n').pop()!.trim();
	if (env !== NETWORK) throw new Error(`The Sui CLI is on ${env}, not ${NETWORK}: fund with FAUCET=1 instead`);
	const out = execFileSync('sui', ['client', 'send-funds', '--to', to, '--amount', String(mist), '--from-address-balance', '--json'], { encoding: 'utf8' });
	const j = JSON.parse(out.slice(out.indexOf('{')));
	return (j.digest ?? j.effects?.transactionDigest) as string;
}

await page.goto(APP, { waitUntil: 'networkidle0' });
await page.evaluate((n) => { localStorage.clear(); localStorage.setItem('qwallet-network', n); }, NETWORK);
await page.reload({ waitUntil: 'networkidle0' });
const shown = await text('[data-testid=network] button.on');
console.log('network:', shown);
if (!shown.toLowerCase().includes(NETWORK)) throw new Error(`app shows ${shown}, expected ${NETWORK}`);
await page.waitForFunction(() => document.querySelector('[data-testid=flags]')?.textContent?.includes('protocol'), { timeout: 30_000 });
console.log('flags:', (await text('[data-testid=flags]')).replace(/\s+/g, ' '));
await page.screenshot({ path: `${SHOTS}onboarding.png`, fullPage: true });

await page.click('[data-testid=create]');
await page.waitForSelector('[data-testid=classic]');
const X = await text('[data-testid=classic]');
const Q = await text('[data-testid=quantum]');
console.log('classic', X, '\nquantum', Q);

const steps: Record<string, string | null> = {};
if (USE_FAUCET) {
	const t = Date.now();
	await page.click('[data-testid=fund-classic]');
	await page.waitForFunction(() => !document.querySelector('[data-testid=busy]'), { timeout: 330_000, polling: 2000 });
	await idle();
	console.log(`  funded by the in-app faucet in ${Math.round((Date.now() - t) / 1000)} s`);
	steps.fundClassic = 'faucet v3 (proof of work)';
} else {
	steps.fundClassic = cliFund(X, 200_000_000);
	console.log('  fund classic 0.2 SUI from the CLI:', steps.fundClassic);
}
// The app reads balances on load and after its own actions; press Refresh until the funds show.
for (let i = 0; i < 30; i++) {
	const ready = await page.$eval('[data-testid=fund-quantum]', (b) => !(b as HTMLButtonElement).disabled);
	if (ready) break;
	await page.click('[data-testid=refresh]');
	await new Promise((r) => setTimeout(r, 2000));
}
steps.fundQuantum = await click('fund-quantum', 'fund quantum key (classic signs)');
steps.pqSend = await click('send-pq', 'send with ML-DSA-65');
console.log('  sizes:', (await text('[data-testid=sizes]')).replace(/\s+/g, ' '));
steps.enable = await click('enable', 'turn on aliases (classic signs)');
steps.addQ = await click('add-q', 'add quantum key as alias (classic signs)');
steps.sendAsX = await click('send-as-x', 'send as classic account (quantum signs)');
steps.retire = await click('retire', 'retire classic key (quantum signs)');
steps.fundMultisig = await click('fund-multisig', 'fund 2-of-2 multisig (quantum signs)');
steps.sendMultisig = await click('send-multisig', 'send from multisig (Ed25519 + ML-DSA-65 sign)');
const multisigSize = await text('[data-testid=multisig-size]');
console.log('  ', multisigSize);
await enabled('prove');
await page.click('[data-testid=prove]');
await idle();
await page.waitForSelector('[data-testid=proof]');
const proof = await text('[data-testid=proof]');
console.log('  proof:', proof.slice(0, 200));
const aliases = await page.$$eval('[data-testid=aliases] code', (els) => els.map((e) => e.textContent));
console.log('  aliases now:', aliases);
await page.click('[data-testid=refresh]');
await page.click('[data-testid=refresh-multisig]');
await new Promise((r) => setTimeout(r, 3000));
await page.screenshot({ path: `${SHOTS}final.png`, fullPage: true });

const M = await text('[data-testid=multisig]');
const ok = proof.includes('Old key refused') && aliases.length === 1 && aliases[0] === Q && !!steps.sendMultisig;
writeFileSync(new URL('./.e2e-result.json', import.meta.url), JSON.stringify({ app: APP, network: NETWORK, at: new Date().toISOString(), X, Q, M, steps, multisigSize, proof, aliases, ok }, null, 2));
console.log(ok ? 'PASS' : 'FAIL');
await browser.close();
if (!ok) process.exit(1);
