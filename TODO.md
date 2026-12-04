# TODO
<!-- Index. Kanban: TODO.md (planned) → IN_PROGRESS.md (active phase) → DONE.md (finished, history).
Start a phase: move its section here → IN_PROGRESS.md. Finish: move it to DONE.md, mark ✔.
Phases: F3 result layout · G live view · H languages da/nb · I paper saver + file names
Similar past work: see the index at the top of DONE.md; grep -n "### Phase X" DONE.md, read only that section. -->

## Roadmap (test deploy)
One phase per chat. Start a chat with "Do Phase X"; decisions in each phase are settled.

**Next (found 2026-12-03, before F3):**
- [x] Bug: Auto improve flips back and forth (fixed 2026-12-04: `bestYarnCount` votes per stitch; guard in
      `yarnButtons.js`: no Auto up to a count Auto just stepped down from). Samples 1 and 2 now 2 → 3.
- [ ] Small logos (logo-with-text ≤ 20 cm): Auto goes 2 → 4 → 3. Fine-tuned 4 yarns merge black text into
      red and leave one yarn empty, though trial colours find black, red, green, white. Look at `pickColours`.
- [ ] Low priority: Change colours still drop at some sizes after the near match in `keepYarns` (tested
      2026-12-04). Find how far the sources move between sizes (log `colourDistance`), then decide.
- [ ] Check: left-out yarns (`yarnFlags.js`) are kept by exact source colour; at another size the colours can
      shift a little (fine-tune), as Change colours did (fixed with near match in `keepYarns`). Same fix?

**Ask when F2 is done, before starting G:** which small fix first? Suggestion: PNG/PDF file names (Phase I)
or default top down (Backlog, first item).

### Phase F3 — result layout: tools next to the chart (discuss first)
Problem (2026-11-29): tools that change the chart sit far from it; changing a colour, the result is out of view,
especially on phones. Decided order of `#result`, top to bottom:
- [ ] 1. Palette hint ("These are the colours …"), − / + yarn, Auto improve, Undo yarn change, Advanced settings
      toggle, then the palette (Change). Changed 2026-12-03: buttons BEFORE the yarn cards, so repeated
      − / + clicks do not make the buttons jump as the cards change (box can be hidden, so it stays here).
- [ ] 2. The chart.
- [ ] 3. Painting only: "Select to paint" A, B … + Undo. Idea: brush sizes 1 / 3 / 5 (maybe 7, asked 2026-12-03) and an eraser as buttons
      (as in Mark motif; core `brushStitches` exists).
- [ ] 4. Paint hint ("To paint in missed stitches …").
- [ ] 5. Knitting options under the hint: Knit (back and forth / round), Start from (top down …), Row help,
      Stitch view (moved from the settings form).
- [ ] 6. A divider, then Print / Save PDF and PNG.
- [ ] Print: "Include instructions" off by default (check: today it is on). Add an option to print only the
      instructions, without the chart, or instead a (i) hint (hover + click/tap) saying the print dialog can
      print only pages 3–5. Decide which at start.
Rejected: "one menu at a time" tick box and step-by-step "Show next" flow; reordering is simpler and faster.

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

### Phase H — more languages (Danish, Norwegian)
- [ ] Add `da` and `nb` to `STRINGS`, `INSTRUCTION_TERMS` and `ERRORS` in `frontend/i18n.js`
      (every key in every language). ~170 strings each; the code already handles any number of languages.
- [ ] Knitting terms differ per language (e.g. right side / wrong side, row / round): have a Danish and
      a Norwegian knitter check them before release.
- [ ] Changes entries (`changes.js`) need the new languages too, or fall back to English.
- [ ] Language picker: names in their own language (Dansk, Norsk, Svenska, English), no flags:
      flags stand for countries, not languages (e.g. English), and add images for little gain.
- [ ] Browser language detection: Norwegian may report `no`, `nb` or `nn`; map all to `nb`.

### Phase I — paper saver for print in scale, file names
- [ ] Core: estimate pages for portrait and landscape (`planTiles` for both) and pick the one with fewer pages.
- [ ] Preselect that orientation; if the user changes it, inform: "Changing from portrait to landscape
      prints about N pages instead of about M." Same check when paper size changes (Letter / A4).
- [ ] File names (noted 2026-11-22): PNG is always `knitting-pattern.png` and PDF takes the page title
      (`Stickmönster` / `Knitting pattern`), so every save clashes and tests are hard to tell apart.
      Name = source + date and time, e.g. `knitting-pattern_logo_2026-11-22_14-05.png`: source = uploaded
      image file name (without extension) or the typed text (shortened). Safe characters only (no / \ : * ? " < > |).
      PDF: set `document.title` to the same name during print, restore after. Pure helper in core + test.

## Backlog

Deferred until after the local visual MVP.

- [ ] Small fix (reported 2026-11-27): default "Start from" should be top down, not bottom up (`#knit-start` in
      `frontend/index.html`: first option is `bottom`; "Knit" stays back and forth). Check that a restored form
      still keeps the user's choice. Changes entry (en + sv).
- [ ] Small fix (reported 2026-12-01): one "Number of yarns" dropdown instead of two. Now `#yarn-count`
      (2–4 / More…) opens a second select `#yarn-count-more` (5–8 / Max → 9–20); the extra select is
      distracting. Keep the warnings (`yarnCount.js` `confirm` / `allow`, once per visit) and `read` / `set` /
      `sync` / `max`. Changes entry (en + sv).
- [ ] "Calculating…" indicator (idea 2026-12-01): show it while the pattern recalculates (fine-tune, motif
      marking, slider / mapping, yarn count), instead of "may take a few seconds" texts. Recalculation runs on
      the main thread, so the indicator must paint before the work starts (e.g. wait one frame). Changes entry.
- [ ] Own font (2026-12-03): font select gets "Other font…" + a text box for the name of a font installed on
      the computer (canvas draws any installed font by name; no download, no permission). Risk: a misspelled
      name silently falls back to the default font; check with `document.fonts.check` and say so.
      Update the Text (i) help text (`textHelp`) then.
- [ ] Automatic colour grouping (moved from Phase F2 a), 2026-12-01; backup for manual motif marking):
      group colours (hue / area) and spread yarns across groups. Faster and asks nothing of the user, but
      riskier: may help some logos and spoil others. Offer it as a trial: "Try automatic grouping" → result
      shown → "Revert" restores the previous pattern kept in memory (no recalculation; one pattern object is
      cheap). Risk: a colour in both groups (green grass and green leaves) gives two near-identical yarns.
      Fix: merge near-duplicates (as `core/areaColours.js` does) and give the freed yarn back to the group
      that needs it. Do only if users find marking too heavy.
- [ ] Bug (reported 2026-11-22): stitch view made the page very slow on a phone (Galaxy S23 Ultra), barely
      scrollable; simple logo, 60 cm wide. Not reproduced yet. Suspects: canvas too large for the phone
      (cell size × stitches), stitch drawing cost per redraw, a redraw loop, or touch/scroll on the canvas
      (`canvas.painting` sets `touch-action: none`). Reproduce on desktop with mobile emulation first.
      Low priority: not reproduced on retest with the same settings on the same phone (2026-11-24);
      maybe a one-off. Look again only if it comes back.
- [ ] Feedback hint for problem reports (About feedback section, maybe banner): "If something goes wrong
      and you are willing, please include the device and browser you used and your settings (gauge,
      size, yarn count, stitch view, print in scale …). It makes the problem easier to find and fix."
      en + sv in `i18n.js`; Changes entry. Optional later: a "Copy settings" button that puts the
      current form values on the clipboard for the mail.

- [ ] Real site: allow indexing, `sitemap.xml`, Open Graph image, redirect from prototype address.
- [ ] Dark mode.
- [ ] Cache patterns per yarn count, so switching 3 → 2 → 4 → 3 yarns reuses results.
      Measured: full recount takes ~75 ms on a 600 px logo, so probably not needed.
- [ ] Transparency handling option (`fromImageData` currently blends onto white):
      - blend onto a user-chosen background colour (cheap: parameterise the blend colour)
      - use the nearest opaque bordering colour
      - treat transparent as its own palette colour when yarn count exceeds the logo's colours
- [ ] Majority-vote stitches: map each pixel to the palette, then take the most common
      colour per cell instead of averaging. May keep very thin lines more continuous.
- [ ] Chart with letters: toggle to draw each stitch's yarn letter in the cell (instead of stitch view),
      for many near-identical colours (cross stitch, embroidery, many-colour knitting).
- [ ] Fill tool: "fill connected" brush paints every touching stitch of the clicked colour with the new
      yarn (beside click / hold to paint). Recolours one letter at a time in text (2 → up to 20 yarns),
      or a transparent background apart from white in the logo. Text needs more than 2 yarns for it.
- [x] Opposite yarn tip: built 2026-11-25 as part of "Auto improve" (`bestYarnCount`, up to 8 trial colours).
- [ ] Text tools:
      - colour one letter (or word) with its own yarn (per-letter palette index in `composeText`)
      - nudge single letters up/down/sideways (per-letter offset)
      - set height and width independently (stretch letters) instead of fixing two of three
- [ ] Handwriting font for text (Swedish "skrivstil"), low priority. Needs a free-licence font
      shipped with the app (self-hosted, CSP `'self'`). Joined letters break the "each letter drawn
      once" model in `textGrid.js` (glyphs would need to connect).
      - optional: load fonts from the device. Local Font Access API is Chromium-only; a font file
        picker (.ttf/.otf/.woff via `FontFace`) works in all browsers and stays on the device.
- [ ] Row help contrast: shade adapts to light/dark yarns; if still too faint on mid tones,
      offer a secondary marker (e.g. hatching or a row-edge marker).
- [ ] Stitch view (preview): decide after trying it whether to develop further (highlights,
      in print/PNG as an option).
