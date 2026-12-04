# Teaching: Day 1 Deck and Speaker Notes

- `Day1_Quantum_Safe_Sui.pptx`: 14 editable slides with presenter notes.
- `Day1_Quantum_Safe_Sui.pdf`: the same deck rendered with the real fonts.
- `day1-speaker-notes.md`: before-class checks, run of show, and the notes for every slide.

## Rebuild

```sh
pnpm slides                                    # pptx + speaker notes
PYTHON=/path/to/python-with-pymupdf pnpm slides:pdf   # macOS only: Quick Look + Chrome
```

`pnpm slides:pdf` asks Quick Look for an HTML preview of the pptx, rasterises the shapes Quick Look stores as PDFs (`render-quicklook.py`, needs PyMuPDF), injects the fonts from `fonts/`, and prints the PDF in Chrome. Set `SHOTS=<dir>` to keep one PNG per slide for checking.

## The style kit

`deck-kit.cjs` holds the Account Layer Week look (the Standing Order deck): DM Sans and JetBrains Mono, dark `07080F`, paper `F4F5F8`, blue `2338FF`, periwinkle `A3B2FF`, mono `[ EYEBROW ]` labels. Pass a different footer and day label to `createDeck()` to reuse it for another day. Slide types: `cover`, `statement`, `section`, `slide` (light or dark) with `compare`, `steps`, `code`, `table`, `grid` and `bar`.

Three Quick Look quirks the kit and the renderer work around:

- It caches shape renders by name and by id, so a shape on one slide can be drawn on the next. Every object gets a deck-unique name, and ids are renumbered to `slide * 1000 + id` on save.
- Even then it sometimes hands one slide's PDF shape attachment to a shape on another slide, differently on every run. `render.ts` previews a freshly named copy of the deck and tries again until no attachment is shared between slides (it took six tries on 4 December 2026).
- Its HTML collapses repeated spaces, so code indentation, aligned comments and blank lines use no-break spaces.

Fonts are under the SIL Open Font License; the licences are in `fonts/`.
