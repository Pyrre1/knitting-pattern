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

**Chat 1b — feedback round (agreed 2026-12-18), do before Chat 2**
Checked in browser 2026-12-18: all chat 1 checks pass. Changes:
- Output box order: Print, Print in scale (+ scale / paper), Include instructions. Live view button moves out
  of `#output` into its own place below it (print settings do not affect live view).
- Header: title (hidden on narrow screens), position, **Set position** toggle, **Screen on** switch, Close.
  Set position on → strip under the header with Go to row + Start from row 1.
- "Keys: …" text right above Back / Next. Progress note stays at the bottom, small.
- Screen on = On/Off switch (styled checkbox, `role="switch"`), not a plain checkbox. Turning it on asks
  first via `ask` (battery + burn-in warning), **once per visit** like the yarn count warnings. The warning
  text replaces the "Off by default…" note.
- Instruction line built from runs (not a string): `Row 19 (RS) ← : 3 [A] 2 [B]`; keep RS/WS for flat,
  `Round 19 ←` for round; arrow = reading direction. Letters as chips in the yarn colour, text dark/light
  by `isLight`. Remove the unused `formatInstruction` `full` option (+ its test).
- Chart: rows fade by distance from the current row (knitting order): current 100 % visible, previous 60 %,
  next 80 %, then 60, 40 … never fainter than today's veil (`DIM_VEIL` 0.7 white = 30 % visible).
  Visibility per row = pure helper in `core/livePosition.js` + test; `drawChart` gets a per-row veil option.
- Frame around the current row: dark inner + white outer line (shows on any colours).
- Settings: Frame and Fade are both on by default, each can be switched off (e.g. bad eyesight wants all rows
  clear + frame; others want a clean chart). Simple switches; kept in localStorage like the language.
  Frame colour / width etc. → backlog ("advanced live view settings"), not now.
- Chart sized to fill the frame width (no empty space below); big arrow under the chart, starting on the
  side where the row starts, pointing in knitting direction.
- Stitch marker ("where I am now"): skipped, stays in "Later" (stitch marking).
- Open from data, not from page state: `liveView.open({ grid, palette, options, cellRatio })` so Chat 2 saved
  patterns and the Phase J pattern file can open it. Add `cellRatio` (stitchesPerCm / rowsPerCm, needed for
  cell height) to the `liveSave.js` v1 format now (nothing is stored in v1 yet). Untrusted file → `decodePattern`
  validates (Phase J adds size limit etc.).
- Update the 2026-12-18 changes entry (en + sv).
- Manual check: switch + popup on phone, fade/frame on light and dark patterns, arrow bottom up / top down,
  chip colours, Frame/Fade off, Output order.

**Chat 1b status (2026-12-18):** built; browser check 1 passed except Go to row (fixed). Round 2 feedback
done, not yet checked: Show stitches passed to live view (`open({ …, stitchView })`), green/grey switches,
runs as boxes (count large, letter small, border = yarn colour), centred framed direction arrow, Live view
beside the Output box when there is room, Go to row input clickable. Not committed. Phone check only once live.
Round 3 (2026-12-19), not yet checked: Back / Next / keys close Set position; arrow is a Next row button;
order chart → arrow → keys → Back / Next → text (instruction + yarn overview, own scroll area); yarn overview
like print (letter, colour, stitches).
Round 3 checked in browser 2026-12-19: all pass. Round 4 (2026-12-19), checked in browser, all pass (+ spacing fix in the text area): Set position and
View settings (Frame, Fade) are drop-downs under their header buttons (one open at a time, Esc closes them
first); yarn overview above the instruction; at least one of Frame / Fade stays on (`keepOneMarker`).
Chat 2: saved patterns carry no Show stitches setting — decide (live setting or store it) when planning.

**Chat 2**
- Zoom: pinch, Ctrl+scroll, buttons; keep current row in view.
- Save on this device (button inside the overlay, `aboutStorage` notice beside it), `#view-live` saved list
  (name, date, Open, Delete → also deletes progress), menu link, About section unhidden + rephrased (en + sv).

**Chat 2 status (2026-12-21):** built, not yet checked in a browser, not committed. Decided:
- Show stitches is stored with the pattern (`stitchView` in the `liveSave.js` v1 format, missing = off; Phase J
  reuses it) and has its own switch under View settings; needs cells ≥ 6 px, so it can appear when zoomed in.
- Saved entry id = pattern hash + yarn colours: same again = updated, another colour version = own entry.
  Colour versions share progress; Delete removes it only with the last version.
- Zoom 100 % = fits the width (minimum), reset at every opening; maximum by canvas area (iPhone limit).
- "Delete all stored data" on the Live view page (`localStorage.clear()`), with the stored size shown.
- Feedback 2026-12-22: zoom buttons moved to the header (after the position); `#live-text` min-height
  `min(12rem, 30dvh)` so tall charts keep the instruction readable; once saved / opened from the list, Stitch view
  changes save at once. Auto save of pattern page edits → TODO backlog.
- Sideways scroll at row change when zoomed: not included; most important next step for small screens (see Later).

Chat 2 browser check: zoom checked; the rest of the check list was lost at a /clear (user thinks all passed).

**Chat 3 — follow the row, tap to knit (agreed 2026-12-22)**
- Zoomed in, every Next (Next button, arrow button, Space / Enter, ← → / A D, Next tap zone) moves the view 60 % along the
  row in knitting direction (40 % kept, stops on a stitch edge); with the row end in view it changes row. Back the
  same way back. Not zoomed = whole rows. Switch "Follow the row when zoomed in" (default on) turns panning off.
- Row change: next row shown from its start, back from its end (flat = view stays, round = jumps to round start).
- Cut line (all devices): vertical line + arrow badges top / bottom where the next step cuts the view.
- Frame = overlay box around the part of the row in view (canvas frame no longer drawn in live view); the edge
  where the next step goes is thick with an arrow badge (side = along the row, top / bottom = row change).
- Tap to knit (own switch, default off; Screen on switches it on, visible, can be turned off): Next zone 2/3
  (arrow of the move), Back 1/3 (darker, so the big zone keeps the chart readable; changed 2026-12-22). Not while Set position is open.
- "Next is": the side I knit towards (default) / always right; used by tap zones and ← → / A D.
- Next button reads "Next" while it pans, "Next row" when it changes row.
- Stitch marking clash: later a setting "Move by: screen / stitch"; in stitch mode ← → move one stitch.
- Code: `core/livePan.js` (pure, tested), `readLiveSettings` / `withOneMarker` in `core/livePosition.js`,
  `frontend/liveNav.js` (buttons, side keys, taps, overlays), `#live-chart-box` in `index.html`.

**Chat 3 status (2026-12-22):** built, tests / lint / format pass, not committed. PC browser check passed
(items 1–6, 9, 10); phone items 7–8 not yet checked (user tests after publish).
Phone feedback 2026-12-22: zones work but are hard to see → green edge on Next, red edge on Back, darker
grey Back zone, stronger arrows. Full-window knitting mode → TODO.md Phase G2 (next).
PC feedback 2026-12-22 (built, same release date): arrow badges sized to ~2.5 stitches (32–72 px, `--live-badge`);
zoomed in at the row end the zones lie across (Next 2/3 towards the next row, `zoneLayout`); whole row in view →
right is always Next (zones and ← →), so taps stay on one spot; save-file note reworded to "Future feature, in
development" (sv "Framtida funktion, under utveckling") so it does not read as what the button does.
Not checked in a browser yet: these four.
Round 3 (2026-12-22, same release): zones lie across only right after a row change (zoomed in, Back towards the
row just knitted, Next away; back to side by side after the first move along the row), not at the row end; the
arrow under the chart shows the next step (↑ / ↓ at a row change); cut line = dark edge + 1–2 stitch fade on the
side that leaves the view (no badges); marker arrow badge removed (thick edge stays); zone + under arrows bold
(text stroke; zone arrows see-through as one element, solid colour). Cut line marker yellow (`--cut-line`, user's
choice; alternative if unclear: stripes). Assumed "Back towards the row just knitted" (user described a top-down chart: back up, next down).
Not checked in a browser yet.
Check list:
1. PC, zoomed in, flat, RS row: Space walks along the row in steps; the cut line marks where the view starts
   next; at the row end Space changes row and the view does not jump. Round pattern: jumps back to round start.
2. Backspace / Back walks back; at the row start it goes to the previous row, shown from its end.
3. ← → / A D: with "the side I knit towards" → always moves the view right; with "always right" → = Next.
4. Not zoomed: Space / ← → change whole rows; the frame's top or bottom edge is thick with ↑ / ↓.
5. Frame: thick edge + arrow on the side the next step goes; at the row end it moves to top / bottom.
6. Next button reads "Next" while moving along, "Next row" at the row end; disabled at the last row end.
7. Phone: Tap to knit on → big zone with arrow on the knitting side, small darker Back zone; taps move; drag / pinch do not tap.
   Flat rows: zones swap sides each row ("the side I knit towards").
8. Screen on switches Tap to knit on; Set position open: taps pick a row, zones hidden.
9. Follow off: Next always changes row, no cut line.
10. Settings survive closing and reopening live view; Swedish texts read well.

**Later (next update)**
- Browser check 2026-12-22: zoom works. User ideas 2026-12-22 (plan next chat, merge with the items below):
  - PC: A / ← and D / → scroll sideways when zoomed; at the row edge they change row (next / previous)
    instead. Conflicts with left/right = stitch in stitch marking below: decide when planning.
  - Phone (first priority): touch zones left / right scroll sideways; only at an edge do they change row.
  - "Active mode", tied to Screen on: tapping the biggest part of the screen = next, a smaller part = back.
  - Preference (switch / slider): "Right = next" vs "the side in knitting direction = next".
- Stitch marking: Space = next stitch, Backspace = back one stitch, Enter = next row; left/right/A/D move it.
  Explicit "Row by row / Stitch by stitch" switch (buttons become Back / Next stitch). Not switched on by
  turning Frame + Fade off (decided 2026-12-19: hidden side effect). In stitch mode the stitch marker counts as
  a marker, so Frame and Fade may then both be off.
- Phone tap zones: tap the half of the screen in knitting direction = next, other half = back; upper/lower
  part or swipe up/down = row. "Helper" toggle shows thin see-through boxes over the zones; Next gets the
  biggest zone.
- Zoomed on small screens: tap pans 1/3–1/2 screen along the row; flat = bounce at row end, round = jump back
  to round start.
- Touch devices: floating Back / Next buttons (always on screen while knitting, even when the chart is tall)
  (user idea 2026-12-19).
- Follow mode for phones / tablets (user idea 2026-12-18, may become its own phase; ask before planning
  details): fitting a wide chart to a phone makes stitches too small, so a setting zooms in and most of the
  screen becomes a tap zone. Tap = nudge ~60 % along the row (rest of the old view still shown, faded = what
  was just knitted; tapping that faded part = back). A line shows where the next view will cut the current one.
  At the row end a frame / icon shows that the next tap changes row instead of moving along. Exit with an X or
  press-and-hold. Overlaps the two items above; merge them when planned.
