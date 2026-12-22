# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project
Knitting pattern generator. Input: image/logo or text. Output: stitch grid
showing colour placement (e.g. "3 white, 1 green …") suitable for transcoding
an image or text into a knitted fabric.
Status: prototype ported from old repo. Goal: finish features + polish UI.

## Stack
- Runtime: Node.js (ESM modules, `"type": "module"`)
- Tests: Jest 30 (`--experimental-vm-modules`)
- Frontend: vanilla HTML/CSS/JS (`frontend/`)
- Core logic: pure JS modules (`core/`)
- Backend: none for now; everything runs client-side

## Commands
- Install: `npm install`
- Test: `npm test`
- Single file: `npm test -- core/tests/imageScaler.test.js`
- Single test by name: `npm test -- -t "averaging RGB"`
- Coverage: `npm run coverage`
- Dev (frontend): serve the repo root with `npx serve .` and open `/frontend/`. Frontend imports `../core/*.js` as ES modules, so `file://` and `npx serve frontend` do not work.
- Lint: `npm run lint` (ESLint, recommended rules)
- Format: `npm run format` (Prettier; `npm run format:check` to check only). `*.md` is not formatted.
- No build step

## Architecture
Current state: `core/` holds all logic; `frontend/` is a vanilla MVP (upload or typed text → inputs → canvas grid + yarn list) that imports core directly. Frontend has no tests; keep logic out of it.

Intended pipeline (core modules, all pure, tests in `core/tests/`):
1. `gaugeInterpreter({unit, width, height, stitches, rows})` → swatch gauge normalised to stitches/rows per cm and per inch.
2. `sizeInterpreter({gauge, desiredWidth: {value, unit}, imageAspectRatio})` → target `stitches`, `rows`, `widthCm`, `heightCm`. `unit` ∈ `stitches|cm|inch`; `imageAspectRatio` = height ÷ width. Rows are scaled by `rowsPerCm / stitchesPerCm` to compensate for non-square stitches. `stitches`/`rows` are rounded (min 1); `widthCm`/`heightCm` are the requested size, unrounded.
3. `imageScaler(imageData, {stitches, rows})` → downsamples to a `rows × stitches` grid by averaging RGB per block. `imageData` is a 2D array `[y][x] = [r, g, b]` (not a canvas `ImageData`).
4. `pickColours.js`: `basicColours(pixels, count)` = `medianCut` + `refinePalette` (default); `pickColours(pixels, scaled, count)` (opt-in `fineTune`) picks `OVERPICK` × count, drops `yarnAdvice` flags in `order`, refines the rest; too few flags (photos) → `basicColours`. `medianCut(grid, count)` → up to `count` rough colours (`count` = number of yarns), then `refinePalette(grid, rough)` (k-means seeded by medianCut, deterministic) → final source colours. Both run on the full image, not the scaled grid: averaging into stitches blends thin lines (e.g. logo outlines) into wrong colours.
5. `mapToPalette(grid, colours)` → grid of nearest-colour indexes. Takes plain colours; pass `palette.map(e => e.source)`, never yarns. Distance: `colourDistance` (weighted squared RGB, 2/4/3), shared by all matching.
6. `pairYarns(sources, yarns?)` → `[{ source, yarn }]` in source order. No yarns → yarn = source. Otherwise min total `colourDistance` (Hungarian algorithm, exact); needs `yarns.length >= sources.length`.
7. `patternEdits`: `buildPattern(pixels, palette, image?)` → `{ pixels, palette, grid, image? }`; with `image` (full-size pixels, by reference) the grid is a majority vote per stitch (`voteGrid.js`: each pixel → nearest colour, most common wins, tie → averaged result), also on every remap; `setYarn` (grid unchanged), `removeColour` / `removeColours(pattern, indexes)` / `addColour` (remap), `paintCell(pattern, x, y, index)` (manual override of one stitch; lost on regenerate), `dropEmptyColour` (unused colour out, grid only renumbered via `dropIndex`, no remap), `keepYarns(pattern, [{ source, yarn }])` (chosen yarns back by source colour). All pure, return new patterns. Recount = rerun `createPattern` with current yarns.
8. `createPattern({ swatch, pixels, yarnCount, yarns?, desiredWidth, fineTune? })` chains 1–6 (colours from full `pixels`, grid from scaled) → `{ pixels (scaled), palette, grid, size, image? }`. `fineTune` also votes per stitch (passes `image`), so thin black-on-white text does not average into a grey nearest to a third colour. `swatch` is raw `gaugeInterpreter` input.

`areaColours(pixels, mask, { motif, background })` (`areaColours.js`): colours per area, `mask` `[y][x]` true = motif on the full image pixels (not stitches, so size/gauge changes keep it; rotate it with the pixels). `basicColours` per area; a motif colour within `NEAR_DISTANCE` of a background colour is merged (the one covering more of its area stays) and the losing area picks one more, until nothing merges. → background colours first, then motif. `areaPalette` = same, as `[{ colour, area: background|motif|both }]` (both = merged near-duplicate). `createPattern({ …, motif: { mask, yarns, mapping } })` uses it (background gets `yarnCount − yarns`; fine-tune then only votes); palette entries get `area`. `mapping` (`areaMapping.js`): `separate` (default; each stitch only its area's colours + both), `motifFocus` (motif any colour, background own), `all` (no areas, nearest of whole palette). Pattern keeps `areas: { stitches (maskToStitches), mapping }`; `buildPattern(pixels, palette, image?, areas?)` and every remap/vote respect it (`areaCandidates`, `mapWithin`, `voteGrid` `candidatesAt`); an area with no colours left / entry without `area` → fits anywhere. `splitYarns(count, previous?)` → `{ motif, background }`: first split motif gets the odd yarn; count down takes from background first (min 1), count up goes to motif. `changeMotifYarns(split, count)`: yarn buttons with a motif change only the motif (min 1).

`motifMask.js`: `quickSelect(grid, x, y, { diagonal = true }?)` (8-connected flood fill of one colour → stitch mask; `diagonal: false` = 4-connected, used by paint Fill), `brushStitches(size, x, y, brushSize)` (odd square, clipped), `markStitches(mask, size, stitchMask, value)` (sets the pixel blocks of stitches, same blocks as `imageScaler`), `maskToStitches(mask, size)` (motif when ≥ half its pixels), `emptyMask(pixels)`. `unrotateGrid(grid, turn)` (`rotateGrid.js`) undoes a turn.

`rowInstructions(grid, { start: 'bottom'|'top', method: 'flat'|'round' })` → knitting-order rows `{ kind, number, displayRow, side, direction, runs: [{ index, count }] }`. `direction` is chart reading direction on the displayed grid: bottom up → RS right → left; top down → RS left → right (fabric hangs upside down); WS (flat only) opposite. Frontend puts each row number on the side the row starts. `formatInstruction(instr, labels, terms?)` → `"Row 2 (WS, read chart left → right): 1 B, 2 A"` for rows/rounds 1–2, then short form `"3 (RS): 3 A"` (rounds: `"3: 3 A"`). `terms` (default English) localises words; frontend passes them from `frontend/i18n.js` (sv: `Varv 2 (avig, …)`, short `3 (a)`). Yarns are labelled A, B, C, D by palette index.

`planTiles({ stitches, rows, cellWidth, cellHeight, areaWidth, areaHeight, firstAreaWidth? })` (`printTiles.js`) → `{ across, down, tiles: [{ name, x, y, stitches, rows }] }`: even page tiles for print in scale, no cell cut, optional narrower first column, named A1, A2, B1 … (row letter from top).

Text path (`textGrid.js`) skips colour reduction: each distinct letter is drawn once and downsampled with `toGlyph(pixels, rows, gauge)` (0/1, narrowed for gauge), so repeated letters are identical. `composeText(glyphs, text, { layout, spacing | width, lineSpacing })` places them (fixed spacing, or fill `width` spreading spare stitches; `layout: 'column'` stacks letters top to bottom, `spacing` in rows, lines side by side, no `width`); `fitRows` binary-searches letter height for a target width; `textPattern({ swatch, grid, yarns? })` → pattern with palette [background, text]. Frontend renders the glyph pixels (system fonts only).

`rotateGrid(grid, 'none'|'right'|'left'|'180')` turns any grid 90° (right = clockwise) for sideways knitting, or 180° for a turned-up brim / folded-down cuff (text composed with normal gauge, then turned); frontend rotates image pixels before `createPattern`, and text is composed with `rotateGauge(gauge)` (stitches↔rows) then rotated. Chart is shown as knitted; final width = across the knitting.

`yarnAdvice(pattern, { nearDistance, maxOffset, minTouch, minEdge }?)` → `{ suggested, extra, order (removal order), flags: [{ index, reason: empty|near|blend, with }] }`: removes one colour at a time on a copy of the grid (fewest stitches first, recount between): empty, near-duplicate `source` of a bigger colour, or blend (thin colour near the RGB line between two bigger colours, mostly touching them or other blends on that line). Detection only, never edits the pattern. `only` option = indexes that may be flagged (others stay, ≥ 1 of `only` kept); `motifAdvice(pattern)` = with `areas` only `area: 'motif'` yarns, else plain. Tune with `node scripts/measureAdvice.js` on local `samples/`. Frontend (`yarnButtons.js`, images, 3+ yarns) uses `suggested < count` for "Auto improve" down. Up: `bestYarnCount(trialColours(pixels), image, scaled)` (`bestYarnCount.js`) → distinct colours among 8 trial colours, stitches voted like fine-tune (`image` turned like `scaled`), null = no clear answer (photos); trial cached per image. No Auto up to a count Auto just stepped down from (stops flipping).

`fromImageData({ data, width, height })` adapts canvas `ImageData` (flat RGBA) to the `[y][x] = [r,g,b]` grid; transparency is blended onto white.

Palette entry = `{ source, yarn }`: stitches map by `source`, display/output uses `yarn`.

`imageScaler` splits pixels into cells via `accumulator.computeCellSizes` (integer per-cell widths/heights, remainder spread evenly).

Test-driven history: commits prefixed `GREEN -` mark red/green TDD steps.

## Frontend map
Grep for the function name before opening `index.js` (~770 lines); read only that section.
- `index.html`: `#menu`, `#banner`, then views: `#view-pattern` = settings form (Image/Text, Swatch, Final size, Yarns, knitting options, `#rotate`), `#result` (size info, palette hint + `#yarn-buttons-hint`, `#yarn-buttons`, `#palette`, `#advanced-toggle` + `#advanced`, canvas, size line, `#toolbar` (paint), paint hint, `#knit-options`, `#output` print/PNG, instructions), `#view-live` (saved patterns), `#view-about`, `#view-changes`; dialogs `#live-view`, `#about` (first-visit prototype notice), `#confirm` (recalculate?) and `#notice` (message).
- `index.js`, top to bottom: imports + state → input handlers (change → `confirmChange` → `generate`) → keys/brush/undo handlers → `loadPixels`, text glyphs (`glyphPixels`, `createTextPattern`) → form readers (`readSwatch`, `readYarns`, `readKnitOptions`) → `generate` / `render` / `renderInstructions` → `drawGrid` / `chartSettings` → painting (`startStroke` … `cellAt`) → `confirmChange` → dialogs (`notify`, `ask`).
- `i18n.js`: `STRINGS.en` / `STRINGS.sv` (both required for every key). Static text: `data-i18n`, `data-i18n-title`, `data-i18n-placeholder`; dynamic: `translate(key, { name })` with `{name}` placeholders. `translatePage()` runs on language switch.
- `chart.js`: canvas drawing. `drawChart(canvas, { grid, palette, options, cellWidth, cellHeight, rowHelp, stitchView, scale, region })` draws the chart or one region (print tile) with numbers counted on the whole chart, returns layout; `drawCell` repaints one stitch; `fitCellSize`, `rgbToHex`, `isLight`, `LABEL_MARGIN`.
- `print.js`: Print / Save PDF, print in scale % (tiles via `planTiles`, page estimate + confirm), tiles aligned to joining edges, page 1 side column (moves `#print-info`/`#palette` in, back after print); paper only in scale mode (cm → A4, inch → Letter/A4 select), normal print leaves it to the dialog; `initPrint` returns `updatePaper`, called by `render`, paper orientation (`@page` rule via CSSOM), print-only info block (`#print-info`, `#print-footer`), PNG with optional info strip. `index.js` passes `printInfo`, `chartSettings` (normal print draws a sharper print-only `#print-chart`, CSS fits it; on-screen `#grid` untouched) and `ask`.
- `menu.js`: menu row; shows one view (`#view-pattern`, `#view-live`, `#view-about`, `#view-changes`) by URL hash, others hidden (pattern kept). About text lives in `i18n.js` + `index.html` `#view-about`.
- `changes.js`: hand-written changelog data (`CHANGES`, en + sv, newest first) rendered into `#changes-list`, grouped under release headings from `PUBLISHED` (deploy dates, hand-added at deploy) + `LAST_UPDATE`; newer entries under "Not published yet"; re-renders on the `languageswitch` event from `setLanguage`. Add an entry for each user-visible change.
- `yarnCount.js`: yarn count selects (`#yarn-count` 2–4 / More…, `#yarn-count-more` 5–8 / Max → 9–20), warnings via `ask` once per visit; `read`, `set`, `sync` (after restoring the form), `confirm`, `allow(count)` (same warnings for button changes), `max`.
- `yarnButtons.js`: image patterns: `#yarn-buttons` (− yarn, + yarn, `#yarn-auto` = Auto improve (fewer by `yarnAdvice`, else more by `bestYarnCount`, which also turns fine-tune on: without it the count flips up and down), Undo yarn change (hidden until a change)). With a motif, flags / buttons use `motifAdvice` and change only motif yarns (− disabled at 1 motif yarn). Undo history holds count + left-out + fine-tune + split (`saveColours` / `restoreColours` in `index.js`), cleared by a manual count change / new image. No automatic dropping of empty yarns.
- `yarnFlags.js`: `#yarn-flags` in the Advanced box: flagged yarns of the calculated pattern with tick boxes; unticked = left out via `removeColours`. `generate` passes the calculated pattern through `yarnFlags.apply`; left-out kept by source colour, reset on new image / count change. The list shows the pattern on screen (painted counts, Change colours); leaving out a yarn no grid uses (screen, calculated, Undo) drops it without recalculating.
- `yarnChanges.js`: yarn colours picked with Change, kept by source colour and put back after every `generate` (`keepYarns`); reset on new image / own yarn colours change.
- `advanced.js`: `#advanced-toggle` (under the palette, image patterns only) opens/hides the box `#advanced` (image patterns; tools go here); `onToggle(open)`.
- `motifMark.js`: `#motif-mark` in `#advanced`: Mark motif mode, tools `#motif-tools`: quick select (click/tap adds a patch, right-click/hold removes), brush / eraser 1/3/5 (drag; right-drag with brush erases; stroke drawn on stitches, mask updated at release). Own Undo/Redo (Ctrl+Z, Ctrl+Y) + Clear; mask kept unrotated on the loaded image, reset on new image; `dimmed()` → stitch mask passed as `dim` to `drawChart` (screen only). `applied()` = mask the pattern uses: edits apply (via `onApply` = `recalculate` in `index.js`) when marking stops, or at once when not marking; cancel puts the marks back. `index.js` `startStroke` and keys yield to it while active.
- `motifSplit.js`: `#motif-split` (shown once a motif is applied): slider background ← → motif yarns; radios `motif-mapping` (Motif separate / Motif focus / Max detail); `fit(count)` (`splitYarns`) and `mapping()` read by `readMotif` in `generate`; reset on new image.
- `paintTools.js`: painting shape next to the yarn letters: radios `paint-size` (square 1/3/5, `brushStitches`) or `#paint-fill` (4-connected `quickSelect`, once per stroke; a size or "Brush size" click turns Fill off; shows a sample of the selected brush via `showBrush`, set by `showFillSample` in `index.js`); `cellsAt(grid, cell)`, `isFill()`. The ↺ brush (`brush = "restore"`, in `index.js` `render`) puts back the calculated stitches, like right-click.
- `fineTune.js`: tick box `#fine-tune` in `#advanced` (`createPattern` `fineTune`); kept on count changes, reset on new image.
- `liveView.js`: fullscreen `#live-view`, opened from data: `open({ grid, palette, options, cellRatio, stitchView?, name? })`; header drop-downs in `MENUS`; position logic in `core/livePosition.js`. `liveZoom.js`: pinch / Ctrl+scroll / buttons (maths in `core/liveZoom.js`). `liveSaveMenu.js`: Save drop-down. `wakeLock.js`: Screen on.
- `savedPatterns.js`: `#view-live` list (Open, Delete, delete all stored data). `liveStore.js`: only localStorage I/O (patterns, progress, settings); list logic in `core/savedList.js`, format in `core/liveSave.js` (`encodePattern` / `decodePattern`, validates).
- `config.js`: deploy-specific constants (feedback email, future URL, `APP_NAME`); empty = feature hidden.
- `banner.js`: permanent prototype banner (`#banner`, under `#menu`): feedback mail from `config.js` (fills every `.feedback-email`, also on About), "Last update" from `version.js`, links to Changes.
- `version.js`: `LAST_UPDATE`, committed empty (no date locally); `Dockerfile` overwrites it with the build date. Do not set by hand.
- `style.css`: `@media print` at the end; `.no-print`, `.print-only`, `#result.chart-only` (print without instructions).
- Rule: new features go in their own module (e.g. `print.js`, `liveView.js`) imported by `index.js`; do not grow `index.js`.
- Deploy: `Dockerfile` copies only `frontend/`, `core/`, `robots.txt`; `Caddyfile` sets CSP (`'self'` only, no inline scripts/styles) and `no-cache` (snippet `headers`, also imported in `handle_errors`), serves `frontend/404.html` on 404, redirects `/favicon.ico` to `frontend/favicon.svg`.

## Communication
- Terse, aerospace style: state facts, actions, results. No preamble, no praise, no recap.
- One-line answer when one line suffices.
- Do not restate my request. Do not explain code unless asked.
- Never assume — ask if unclear.
- Ask only when blocked. Otherwise pick the sensible default and state it in one line.
- List unknowns/risks explicitly; never guess silently.

## Workflow
- Planning files (kanban): `TODO.md` planned phases + backlog, `IN_PROGRESS.md` active phase, `DONE.md` finished (history). Each has an index comment at the top; read it first, then grep `### Phase X` and read only that section. Starting a phase: move its section to `IN_PROGRESS.md`; finished: move to `DONE.md`, mark ✔. Open `DONE.md` only when past work is relevant.
1. Explore (read only) → 2. Plan (wait for approval on non-trivial changes) → 3. Implement → 4. Test → 5. Commit.
- Keep tests; add new ones for new behaviour. TDD only if it gives clear value.
- Small diffs. One concern per commit. Conventional commit messages.
- User-visible change (feat/fix in `frontend/`) → add a line to today's entry in `frontend/changes.js` (create it if missing; en + sv; plain words, no internals) in the same commit. Skip for refactors, tests, docs.
- Never commit unless asked. Never touch files outside the task scope.

## Token discipline
- Read only files needed. Use grep/glob before opening files.
- Do not paste large file contents or full test output back; summarize failures.
- Suggest /clear when switching tasks. Suggest /compact when context is long.

## Domain rules
- Stitch grid: display orientation matches input (what you see is what you get).
  For export/print, offer reversed row order (row 1 = bottom) as an option.
- Colour reduction: palette is configurable (default 2–4 colours). Support
  recalculation when target colour count changes (e.g. reduce 3 colours to 2).
  Keep conversion logic pure + unit tested.
- Gauge: user inputs stitches and rows per 10 cm (or 4×4 inch). Grid aspect
  ratio must account for this — knitted stitches are wider than tall.

## Off limits
- Do not edit: lockfiles by hand, generated files, `.env*`.
- Do not add dependencies without asking.
