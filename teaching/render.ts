// Render the deck to PDF on macOS: Quick Look HTML -> fonts and shape fixes -> Chrome print.
//   PYTHON=/path/to/python-with-pymupdf pnpm slides:pdf
// Also writes one PNG per slide (SHOTS dir) so every page can be checked by eye.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync } from 'node:fs';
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

// Quick Look stores some shapes as PDF attachments and sometimes hands one slide's attachment to a
// shape on another slide (a card from slide 9 drawn over the table on slide 12). It varies from run
// to run, so preview a freshly named copy until no attachment is shared between slides.
function sharedAttachments(dir: string) {
	const html = readFileSync(join(dir, 'Preview.html'), 'utf8');
	const seen = new Map<string, number>();
	const shared = new Set<string>();
	html.split('<div class="slide"').slice(1).forEach((slide, i) => {
		for (const [, a] of slide.matchAll(/(Attachment\d+\.pdf)/g)) {
			if (seen.has(a) && seen.get(a) !== i) shared.add(a);
			seen.set(a, i);
		}
	});
	return [...shared];
}
let preview = '';
for (let attempt = 1; ; attempt++) {
	const dir = mkdtempSync(join(work, 'ql-'));
	const fresh = join(dir, `${name}-${Date.now()}.pptx`);
	copyFileSync(pptx, fresh);
	execFileSync('qlmanage', ['-p', '-o', dir, fresh], { stdio: 'ignore' });
	preview = join(dir, readdirSync(dir).find((f) => f.endsWith('.qlpreview'))!);
	const shared = sharedAttachments(preview);
	if (!shared.length) break;
	console.log(`attempt ${attempt}: Quick Look shared ${shared.join(', ')} between slides, previewing again`);
	if (attempt === 12) throw new Error('Quick Look kept mixing shapes between slides; try again later');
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
