# TODO
<!-- Index. Kanban: TODO.md (planned) → IN_PROGRESS.md (active phase) → DONE.md (finished, history).
Start a phase: move its section here → IN_PROGRESS.md. Finish: move it to DONE.md, mark ✔.
Phases: G2 live view knitting mode (next) · H languages da/nb · I paper saver + file names · J pattern file (save/open)
Similar past work: see the index at the top of DONE.md; grep -n "### Phase X" DONE.md, read only that section. -->

## Roadmap (test deploy)
One phase per chat. Start a chat with "Do Phase X"; decisions in each phase are settled.

**Next small fix, before starting G:** none open (PNG/PDF file names done 2026-12-04; Safari PDF name not tested yet).

### Phase G2 — live view knitting mode (next, noted 2026-12-22)
User idea after the Chat 3 test: Screen on works, but knitting needs more room.
- Knitting mode in the full window: switching on Screen on (or its own button) asks what to show, visual
  chart (preselected) or readable text instructions, and fills the window with it (header and settings tucked away).
- Decide when planning: tied to Screen on or its own button (Frame / Fade decision: no hidden side effects);
  Fullscreen API (hides browser bars; not on iPhone Safari, works on iPad / Android / PC) or just the full
  page; how to get out (X, Esc, press-and-hold); text mode = current instruction large + Next / Back zones?
- In full window: replace the arrow under the chart with a floating see-through next-step indicator at the
  bottom middle of the screen (user idea 2026-12-22).
- Overlaps Later items in IN_PROGRESS.md (floating buttons, follow mode); merge when planned.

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
- [x] File names (noted 2026-11-22): PNG is always `knitting-pattern.png` and PDF takes the page title
      (`Stickmönster` / `Knitting pattern`), so every save clashes and tests are hard to tell apart.
      Name = source + date and time, e.g. `knitting-pattern_logo_2026-11-22_14-05.png`: source = uploaded
      image file name (without extension) or the typed text (shortened). Safe characters only (no / \ : * ? " < > |).
      PDF: set `document.title` to the same name during print, restore after. Pure helper in core + test.

### Phase J — pattern file: save to / open from device (next candidate after G, noted 2026-12-04)
Goal: one file holds everything needed to restore a pattern on any device (phone ↔ PC) or send it to someone.
- [ ] Format: JSON (`.knit.json`; readable text, `JSON.parse`, no dependency). Versioned (`v`), reuses
      `core/liveSave.js` encoding. Contents: result (grid incl. painted stitches, palette source + yarn, size),
      settings (swatch, final size, yarn count, own yarns, knit options, rotate, fine-tune, motif mask / split /
      mapping, left-out and changed yarns), live view position, and the source: image file as data URL
      (or text + text settings).
- [ ] Load shows the stored grid as is (no recalculation, so painted stitches and the chart stay exact even if
      the colour algorithm changes later); the image is there so later edits recalculate as normal.
- [ ] Core: `encodeFile` / `decodeFile` + tests (strict validation: shared files are untrusted; text only via
      `textContent`; size limit; unknown newer `v` → clear error).
- [ ] Frontend: "Save pattern file" / "Open pattern file" (own module); restoring the form must bypass the
      "reset on new image" paths in yarnCount, yarnFlags, yarnChanges, motifMark, motifSplit, fineTune — main risk.
- [ ] Check: iOS Safari download goes to Files; opening from Files/Downloads on Android and iOS.
- [ ] Changes entry.

## Backlog

- [ ] Auto save edits of a saved pattern (asked 2026-12-22): once a pattern is saved for live view, later edits on
      the pattern page (painting, yarn changes) update the saved entry too, e.g. 20 s after the last change.
      Needs a link pattern page ↔ saved entry (an edited grid gets a new hash, so its progress would start
      over: carry the position over or ask). Live view already saves the position on every move and, for a
      saved pattern, Stitch view at once (2026-12-22). Fits with Phase J (pattern file).

Deferred until after the local visual MVP.

**Cosmetics:**
- [ ] Painting row (found 2026-12-04): with many yarns (up to 20) Fill and Undo wrap to the next line. Keep
      "Brush size" and its 1 / 3 / 5 together on one line (no wrap inside that group); see `paintTools.js`
      and `style.css`.

- [ ] Feature (asked 2026-12-04, low priority: workaround is + yarn): "Add empty yarn" in the painting row, to
      paint with a new yarn without recalculating (no remap, grid unchanged; core `addColour` remaps, so a
      no-remap variant is needed). Kept apart from + yarn, which recalculates for a clearer image.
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

**Yarns kept across size changes (checked 2026-12-04, sim: `node .scratch/simKeep.mjs $(ls samples | grep png)`):**
- [ ] Change colours drop at some sizes (`keepYarns`): not reproduced. Sim: 7 samples, 15–50 cm, 3–5 yarns,
      fine-tune on/off → chosen source found again in all 4368 cases (70 via near match). Without fine-tune the
      sources do not depend on size. Cause is elsewhere (motif areas? rotation? left-out yarn?). Needs exact
      repro steps (image, settings, size change) first.
- [ ] Left-out yarns (`yarnFlags.js`) come back after a size/gauge/rotation change. Two causes: (a) no longer
      flagged at the new size → `apply()` drops the mark by design (97 sim cases; near match cannot help; the
      yarn is then not in the list, only − yarn removes it); (b) source shifted with fine-tune (50 cases, one
      sample) → near match would fix. Rare path (Advanced open, untick, then size change; count / fine-tune
      changes reset anyway), mild annoyance. Design choice before coding: keep a left-out yarn out even when
      no longer flagged?
