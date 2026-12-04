// Shared by the browser app and the scripts. ML-DSA-65 (mldsa65_auth) is on for Sui testnet and
// devnet and off for mainnet, so the app runs on testnet by default and offers devnet as a choice.
import { bcs } from '@mysten/sui/bcs';
import type { PublicKey, Signer } from '@mysten/sui/cryptography';
import { getFaucetHost, requestSuiFromFaucetV3 } from '@mysten/sui/faucet';
import { SuiGrpcClient } from '@mysten/sui/grpc';
import { MultiSigPublicKey } from '@mysten/sui/multisig';
import { Transaction } from '@mysten/sui/transactions';
import { deriveObjectID, fromBase64, normalizeSuiAddress } from '@mysten/sui/utils';

export type Network = 'testnet' | 'devnet';
export const NETWORKS: Network[] = ['testnet', 'devnet'];
const NETWORK_KEY = 'qwallet-network';

// The browser keeps the choice in localStorage (?network=devnet also works); scripts read SUI_NETWORK.
// Anything unknown falls back to testnet.
function pickNetwork(): Network {
	const fromUrl = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('network') : null;
	let saved: string | null = null;
	try { saved = typeof localStorage !== 'undefined' ? localStorage.getItem(NETWORK_KEY) : null; } catch {}
	const fromEnv = typeof process !== 'undefined' ? process.env?.SUI_NETWORK : undefined;
	const n = fromUrl ?? saved ?? fromEnv;
	return n === 'devnet' ? 'devnet' : 'testnet';
}
export const NETWORK: Network = pickNetwork();

// Same phrase, same addresses on both networks; switching reloads so every client is rebuilt.
export function switchNetwork(n: Network) {
	try { localStorage.setItem(NETWORK_KEY, n); } catch {}
	const url = new URL(location.href);
	url.searchParams.delete('network');
	location.replace(url.toString());
}

export const GRPC_URL = `https://fullnode.${NETWORK}.sui.io:443`;
export const EXPLORER = `https://suiscan.xyz/${NETWORK}`;
export const txLink = (d: string) => `${EXPLORER}/tx/${d}`;
export const acctLink = (a: string) => `${EXPLORER}/account/${a}`;
export const faucetPage = (a: string) => `https://faucet.sui.io/?address=${a}`;

export const client = new SuiGrpcClient({ network: NETWORK, baseUrl: GRPC_URL });

// sui::address_alias. AddressAliasState is the system singleton at 0xa; each address's
// AddressAliases object is derived from (0xa, AliasKey(address)), so no indexer is needed.
const ALIAS_STATE_ID = normalizeSuiAddress('0xa');
export function aliasesObjectId(owner: string) {
	return deriveObjectID(ALIAS_STATE_ID, '0x2::address_alias::AliasKey', bcs.Address.serialize(normalizeSuiAddress(owner)).toBytes());
}
const AddressAliasesBcs = bcs.struct('AddressAliases', {
	id: bcs.Address,
	aliases: bcs.struct('VecSet', { contents: bcs.vector(bcs.Address) }),
});
export type AliasState = { enabled: boolean; objectId: string; aliases: string[] };

// Same rule the validator applies: no object means only the address's own key can sign.
export async function readAliasState(owner: string): Promise<AliasState> {
	const objectId = aliasesObjectId(owner);
	try {
		const { object } = await client.core.getObject({ objectId, include: { content: true } });
		return { enabled: true, objectId, aliases: AddressAliasesBcs.parse(object.content!).aliases.contents };
	} catch (e) {
		if (/not found|NotFound|does not exist/i.test(String(e))) return { enabled: false, objectId, aliases: [normalizeSuiAddress(owner)] };
		throw e;
	}
}

// Alias functions are `entry`: each must be its own top-level PTB command.
export const aliasEnable = (tx: Transaction) =>
	tx.moveCall({ target: '0x2::address_alias::enable', arguments: [tx.object(ALIAS_STATE_ID)] });
export const aliasAdd = (tx: Transaction, aliasesId: string, alias: string) =>
	tx.moveCall({ target: '0x2::address_alias::add', arguments: [tx.object(aliasesId), tx.pure.address(alias)] });
export const aliasRemove = (tx: Transaction, aliasesId: string, alias: string) =>
	tx.moveCall({ target: '0x2::address_alias::remove', arguments: [tx.object(aliasesId), tx.pure.address(alias)] });

export const MIST = 1_000_000_000n;
export function fromMist(v: string | bigint, dp = 4) {
	const n = BigInt(v);
	const whole = n / MIST;
	const frac = (n % MIST).toString().padStart(9, '0').slice(0, dp).replace(/0+$/, '');
	return frac ? `${whole}.${frac}` : `${whole}`;
}
export function toMist(amount: string): bigint {
	const [w, f = ''] = amount.trim().split('.');
	if (!/^\d*$/.test(w) || !/^\d*$/.test(f) || f.length > 9) throw new Error('Enter an amount like 0.001');
	return BigInt(w || '0') * MIST + BigInt((f + '000000000').slice(0, 9));
}

export async function suiBalance(owner: string): Promise<bigint> {
	const { balance } = await client.core.getBalance({ owner });
	return BigInt(balance.balance);
}

export type Sent = { digest: string; ok: boolean; error: string | null; signatureBytes: number };

// Build with `sender`, sign with `signer`. When the signer is an alias of the sender, the
// validator accepts it because the signer's address is in the sender's AddressAliases list.
export async function signAndRun(sender: string, signer: Pick<Signer, 'signTransaction'>, build: (tx: Transaction) => void): Promise<Sent> {
	const tx = new Transaction();
	tx.setSender(sender);
	build(tx);
	const bytes = await tx.build({ client });
	const { signature } = await signer.signTransaction(bytes);
	const r = await client.core.executeTransaction({ transaction: bytes, signatures: [signature], include: { effects: true } });
	const t = r.Transaction ?? r.FailedTransaction!;
	await client.core.waitForTransaction({ digest: t.digest }).catch(() => {});
	return {
		digest: t.digest,
		ok: t.status.success,
		error: t.status.success ? null : JSON.stringify(t.status.error),
		signatureBytes: fromBase64(signature).length,
	};
}

// Sui's faucet (v3) asks for a small proof of work first, then pays 1 SUI into the address
// balance. It sends CORS headers, so no server is needed. In the browser the work runs in a Web
// Worker (seconds to a couple of minutes); in Node (scripts) it runs inline.
export type FaucetPaid = { digest: string; amountMist: string };
export async function faucet(recipient: string): Promise<FaucetPaid> {
	const host = getFaucetHost(NETWORK);
	const to = normalizeSuiAddress(recipient);
	const explain = (msg: string) =>
		/Too many|429/i.test(msg)
			? new Error(`The ${NETWORK} faucet is rate limiting this connection. Use faucet.sui.io, or import a funded ${NETWORK} key.`)
			: new Error(`Faucet: ${msg}`);
	if (typeof Worker === 'undefined') {
		try {
			const r = await requestSuiFromFaucetV3({ host, recipient: to, timeout: 300_000 });
			return { digest: r.digest, amountMist: r.amountMist };
		} catch (e) {
			throw explain(e instanceof Error ? e.message : String(e));
		}
	}
	const worker = new Worker(new URL('./faucet.worker.ts', import.meta.url), { type: 'module' });
	try {
		const out = await new Promise<{ ok: boolean; digest?: string; amountMist?: string; error?: string }>((resolve, reject) => {
			worker.onmessage = (e) => resolve(e.data);
			worker.onerror = (e) => reject(new Error(e.message || 'the faucet worker failed'));
			worker.postMessage({ host, recipient: to });
		});
		if (!out.ok) throw explain(out.error ?? 'unknown error');
		return { digest: out.digest!, amountMist: out.amountMist! };
	} finally {
		worker.terminate();
	}
}

// A 2-of-2 multisig whose members are the classic key and the ML-DSA-65 key: both must sign.
// ML-DSA-65 is accepted as a multisig member wherever mldsa65_auth is on.
export function quantumMultisig(classic: PublicKey, quantum: PublicKey) {
	return MultiSigPublicKey.fromPublicKeys({
		threshold: 2,
		publicKeys: [{ publicKey: classic, weight: 1 }, { publicKey: quantum, weight: 1 }],
	});
}

export type Flag = { network: string; protocol: number | null; mldsa: boolean | null };

// Read the post-quantum switch straight from each network. A failed read is unknown (null), not "off".
export async function readPqFlags(): Promise<Flag[]> {
	return Promise.all(
		['testnet', 'devnet', 'mainnet'].map(async (network) => {
			try {
				const r = await fetch(`https://graphql.${network}.sui.io/graphql`, {
					method: 'POST',
					headers: { 'content-type': 'application/json' },
					body: JSON.stringify({ query: '{ protocolConfigs { protocolVersion featureFlags { key value } } }' }),
				});
				const c = (await r.json()).data.protocolConfigs;
				const f = c.featureFlags.find((x: { key: string }) => x.key === 'mldsa65_auth');
				return { network, protocol: Number(c.protocolVersion), mldsa: f ? Boolean(f.value) : false };
			} catch {
				return { network, protocol: null, mldsa: null };
			}
		}),
	);
}
