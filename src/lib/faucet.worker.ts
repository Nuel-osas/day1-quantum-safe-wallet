// Runs the faucet's proof of work off the main thread, so the page stays responsive for the
// seconds to a couple of minutes it takes. Message in: { host, recipient }. Message out: { ok, ... }.
import { requestSuiFromFaucetV3 } from '@mysten/sui/faucet';

self.onmessage = async (e: MessageEvent<{ host: string; recipient: string }>) => {
	try {
		const r = await requestSuiFromFaucetV3({ host: e.data.host, recipient: e.data.recipient, timeout: 300_000 });
		self.postMessage({ ok: true, digest: r.digest, amountMist: r.amountMist });
	} catch (err) {
		self.postMessage({ ok: false, error: err instanceof Error ? err.message : String(err) });
	}
};
