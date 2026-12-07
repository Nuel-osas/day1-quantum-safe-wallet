// Render the deck to PDF on macOS: Quick Look HTML -> fonts and shape fixes -> Chrome print.
//   PYTHON=/path/to/python-with-pymupdf pnpm slides:pdf
// Also writes one PNG per slide (SHOTS dir) so every page can be checked by eye.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';

const here = new URL('.', import.meta.url).pathname;
const name = 'Day1_Quantum_Safe_Sui';
const pptx = join(here, `${name}.pptx`);
const pdf = join(here, `${name}.pdf`);
const work = process.env.WORK ?? mkdtempSync(join(tmpdir(), 'deck-'));
const shots = process.env.SHOTS ?? join(work, 'shots');
mkdirSync(shots, { recursive: true });

// Quick Look renders rounded shapes to PDF attachments in parallel and sometimes drops one from
// another slide onto this one (a ghost card over a screenshot). So each attachment is matched to a
// non-rectangle shape of its own slide by position (Quick Look pads them by 20px); attachments that
// match nothing, or a shape already matched, are removed. If a shape is left without its
// attachment, the preview is rendered again.
const require = createRequire(import.meta.url);
const JSZip = require(require.resolve('jszip', { paths: [require.resolve('pptxgenjs')] }));
const zip = await JSZip.loadAsync(readFileSync(pptx));
const slideNo = (f: string) => Number(f.match(/(\d+)\.xml$/)![1]);
const files = Object.keys(zip.files).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f)).sort((a, b) => slideNo(a) - slideNo(b));
type Box = { x: number; y: number; w: number; h: number };
const shapes: Box[][] = [];
for (const f of files) {
	const xml: string = await zip.file(f).async('string');
	shapes.push((xml.match(/<p:sp>[\s\S]*?<\/p:sp>/g) ?? []).filter((sp) => /prst="(?!rect")[a-zA-Z]+"/.test(sp)).map((sp) => {
		const [x, y, w, h] = sp.match(/<a:off x="(\d+)" y="(\d+)"\/><a:ext cx="(\d+)" cy="(\d+)"\/>/)!.slice(1).map((v) => Number(v) / 12700);
		return { x, y, w, h };
	}));
}
const IMG = /<img src="(Attachment\d+\.pdf)" style="position:absolute; top:(-?\d+); left:(-?\d+); width:(\d+); height:(\d+);">/g;
let preview = '';
for (let attempt = 1; ; attempt++) {
	for (const f of readdirSync(work).filter((f) => f.endsWith('.qlpreview'))) rmSync(join(work, f), { recursive: true });
	execFileSync('qlmanage', ['-p', '-o', work, pptx], { stdio: 'ignore' });
	preview = join(work, readdirSync(work).find((f) => f.endsWith('.qlpreview'))!);
	const [head, ...parts] = readFileSync(join(preview, 'Preview.html'), 'utf8').split('<div class="slide"');
	const owners = new Map<string, number>();
	parts.forEach((part, i) => { for (const m of part.matchAll(IMG)) owners.set(m[1], (owners.get(m[1]) ?? 0) + 1); });
	const missing: number[] = [];
	let removed = 0;
	const fixed = parts.map((part, i) => {
		const want = shapes[i] ?? [];
		const imgs = [...part.matchAll(IMG)].map((m) => ({ tag: m[0], name: m[1], top: +m[2], left: +m[3], width: +m[4], height: +m[5] }));
		// prefer an attachment that appears on this slide only
		imgs.sort((a, b) => owners.get(a.name)! - owners.get(b.name)!);
		const keep = new Set<string>();
		for (const box of want) {
			const hit = imgs.find((m) => !keep.has(m.tag) && Math.abs(m.left + 20 - box.x) < 3 && Math.abs(m.top + 20 - box.y) < 3 && Math.abs(m.width - 40 - box.w) < 3 && Math.abs(m.height - 40 - box.h) < 3);
			if (hit) keep.add(hit.tag);
			else missing.push(i + 1);
		}
		let out = part;
		for (const m of imgs) if (!keep.has(m.tag)) { out = out.replace(m.tag, ''); removed++; }
		return out;
	});
	if (!missing.length) {
		writeFileSync(join(preview, 'Preview.html'), [head, ...fixed].join('<div class="slide"'));
		if (removed) console.log(`removed ${removed} misplaced Quick Look shapes`);
		break;
	}
	if (attempt === 12) throw new Error(`Quick Look kept dropping shapes on slides ${[...new Set(missing)].join(', ')}`);
	console.log(`attempt ${attempt}: shapes missing on slides ${[...new Set(missing)].join(', ')}, rendering again`);
}
execFileSync(process.env.PYTHON ?? 'python3', [join(here, 'render-quicklook.py'), preview], { stdio: 'inherit' });

const browser = await puppeteer.launch({
	executablePath: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
	headless: true,
	args: ['--allow-file-access-from-files'],
});
const page = await browser.newPage();
await page.setViewport({ width: 960, height: 540, deviceScaleFactor: 2 });
await page.goto('file://' + join(preview, 'Rendered.html'), { waitUntil: 'networkidle0' });
await page.evaluate(() => document.fonts.ready);
const slides = await page.$$('div.slide');
for (const [i, el] of slides.entries()) await el.screenshot({ path: join(shots, `slide-${String(i + 1).padStart(2, '0')}.png`) });
await page.pdf({ path: pdf, width: '960px', height: '540px', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
await browser.close();
console.log(`${slides.length} slides -> ${pdf}\nshots: ${shots}`);
if (process.env.COPY_TO) for (const f of [`${name}.pptx`, `${name}.pdf`, 'day1-speaker-notes.md']) copyFileSync(join(here, f), join(process.env.COPY_TO, f));
