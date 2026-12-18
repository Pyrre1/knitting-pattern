# In progress
<!-- Active phase only (one per chat). Moved here from TODO.md when started; moved to DONE.md when finished.
Empty = no phase active: pick one from TODO.md. -->

### Phase G — live view
- [ ] Entry points: (a) "Live view" button in the Output box (beside Print / Save PDF) for the
      rendered pattern; (b) "Live view" in the menu (Phase E) loading a pattern saved on the device.
      localStorage is enough for (b) (grid + palette + options as compact JSON, well under the ~5 MB
      limit), so build both. (b) needs a list of saved patterns (name, date, delete).
- [ ] New `frontend/liveView.js`; "Live view" button opens a fullscreen view.
- [ ] Full chart, current row highlighted; current `formatInstruction` text shown large.
- [ ] Big Prev / Next buttons, arrow keys, tap.
- [ ] Wake Lock API keeps the screen on; re-acquire on `visibilitychange`; fallback hint
      "keep screen on" when unsupported (iOS Safari < 16.4) or without HTTPS.
- [ ] Progress saved in localStorage keyed by a pattern hash (grid + options).
- [ ] Zoom: pinch on touch, Ctrl+scroll / buttons on PC; keep current row in view.
- [ ] Map instruction ↔ displayed row via `rowInstructions` `displayRow`; core helper + test only if needed.
- [ ] Menu integration (built in Phase E): `index.html` has a hidden `#menu a[data-view="live"]`.
      Unhide it, add `'live'` to `VIEWS` in `menu.js` and a `<section id="view-live" hidden>` for the
      saved-pattern list (b). Fullscreen live view itself may stay an overlay opened from there or from Output.
- [ ] Show the saving notice (`aboutStorage` in `i18n.js`) next to the save action, as decided in Phase E.
      About page section "Saving in the browser" is commented out in `index.html` (2026-11-22); unhide it here.
      Rephrase first (en + sv): PDF/PNG downloads are files on the user's device; only "save for live view"
      uses browser storage (local storage).
- [ ] Changes entry in `changes.js`.

#### Plan (agreed 2026-12-04)
Changes entries from this phase use the date the work is done (2026-12-04 was published; decided 2026-12-18).

**Chat 1**
- `core/liveSave.js` + tests: `encodePattern` / `decodePattern` (versioned `{ v: 1, … }`; grid rows as base-36
  strings, palette = yarn hex, options `{ start, method }`; bad data throws), `patternHash(grid, options)`
  (FNV-1a 32-bit; yarn colours excluded, so recolouring keeps progress). Keep the format reusable by the
  pattern file in Phase J.
- Position = `{ row, stitch }`: `row` = instruction index (knitting order), `stitch` = index in knitting order
  within the row or null (row marking only). Stitch is stored from the start so stitch marking later needs no
  migration. Highlight row = `rowInstructions(...)[row].displayRow`.
- `frontend/liveStore.js` (only localStorage I/O): saved patterns `[{ id, name, savedAt, data }]`;
  progress `{ hash: { row, stitch, usedAt } }`, pruned to 50 most recent; quota error → `notify`.
- `frontend/wakeLock.js`: `keepAwake()` / `release()`, re-acquire on `visibilitychange`; unsupported/no HTTPS → hint.
- `frontend/liveView.js`: overlay from the Output "Live view" button: chart (current row highlighted via `dim`),
  instruction in large text, Back / Next row buttons, Esc / Close.
  - Keys (knitting hands: big keys do the main moves, arrows are for fixing the marker):
    Space = next, Backspace = back one, Enter = next row. Until stitch marking exists, Space = next row too.
    Arrows + WASD move the marker (up/down = row; left/right = stitch, once stitch marking exists).
    `preventDefault` on these so Space does not scroll and Backspace does nothing else; ignored while typing in an input.
  - Position shown as coordinates ("Row 12" now, "Row 12, stitch 30" later) so they are easy to write down.
  - "Set position" mode: tap a row on the chart = "I am here", or type row (and later stitch) in a
    "Go to" input (loads written-down coordinates if storage was lost). Off by default so a stray tap
    while knitting does not move the marker. "Start from row 1" button.
  - Note next to the position (en + sv): progress is kept in this browser and may be cleared when the
    browser/app is closed, data is cleared or the device is reset; write down the coordinates when you take a break.
  - Keep screen on: toggle, off by default, with a short note (screen burn-in / battery on the user).

**Chat 1 status (2026-12-18):** built, not yet checked in a browser. Extra: `core/livePosition.js` (position
moves, tap/Go to mapping, restore), `formatInstruction(..., { full: true })`. Saved-pattern list functions in
`liveStore.js` moved to Chat 2 (no UI uses them yet).

**Chat 2**
- Zoom: pinch, Ctrl+scroll, buttons; keep current row in view.
- Save on this device (button inside the overlay, `aboutStorage` notice beside it), `#view-live` saved list
  (name, date, Open, Delete → also deletes progress), menu link, About section unhidden + rephrased (en + sv).

**Later (next update)**
- Stitch marking: Space = next stitch, Backspace = back one stitch, Enter = next row; left/right/A/D move it.
- Phone tap zones: tap the half of the screen in knitting direction = next, other half = back; upper/lower
  part or swipe up/down = row. "Helper" toggle shows thin see-through boxes over the zones; Next gets the
  biggest zone.
- Zoomed on small screens: tap pans 1/3–1/2 screen along the row; flat = bounce at row end, round = jump back
  to round start.
