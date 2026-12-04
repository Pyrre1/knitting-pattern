# In progress
<!-- Active phase only (one per chat). Moved here from TODO.md when started; moved to DONE.md when finished.
Empty = no phase active: pick one from TODO.md. -->

### Phase F3 — result layout: tools next to the chart (discuss first)
Problem (2026-11-29): tools that change the chart sit far from it; changing a colour, the result is out of view,
especially on phones. Decided order of `#result`, top to bottom:
- [x] 1. Palette hint ("These are the colours …"), − / + yarn, Auto improve, Undo yarn change, Advanced settings
      toggle, then the palette (Change). Changed 2026-12-03: buttons BEFORE the yarn cards, so repeated
      − / + clicks do not make the buttons jump as the cards change (box can be hidden, so it stays here).
- [x] 2. The chart.
- [x] 3. Painting only: "Select to paint" A, B … + Undo. Idea: brush sizes 1 / 3 / 5 (maybe 7, asked 2026-12-03) and an eraser as buttons
      (as in Mark motif; core `brushStitches` exists).
- [x] 4. Paint hint ("To paint in missed stitches …").
- [x] 5. Knitting options under the hint: Knit (back and forth / round), Start from (top down …), Row help,
      Stitch view (moved from the settings form).
- [x] 6. A divider, then Print / Save PDF and PNG.
- [x] Print: "Include instructions" off by default (check: today it is on). Add an option to print only the
      instructions, without the chart, or instead a (i) hint (hover + click/tap) saying the print dialog can
      print only pages 3–5. Decide which at start.
Rejected: "one menu at a time" tick box and step-by-step "Show next" flow; reordering is simpler and faster.
Decided 2026-12-04 (replaces the order above where they differ):
- Order: size info (top, stays) → palette hint + new line "add/remove yarns with − / +, or try Auto improve
  and go on from there" → − / + / Auto / Undo → palette cards → Advanced toggle + box → chart → size line
  again (same text, under the chart) → painting row: A, B … (⇄), tools Paint / Restore (eraser) / Fill
  (bucket), brush size 1 / 3 / 5 (square; 7 only if round brushes, rejected), Undo → paint hint → knitting
  options → divider → Print / PNG.
- Fill: same colour touching up/down/left/right (not diagonal). Restore = calculated colour back.
- Print: keep the tick box "Include instructions", off by default. No 3-way choice, no pages hint.
- Fix: size info says inch when the swatch unit is inch.
- Commits: (a) layout + print default + size line, (b) inch fix, (c) paint tools.
- Done 2026-12-04 (commits: layout, inch fix, paint tools). Waiting for the manual check, then move to DONE.md.
- Also changed: instructions no longer dimmed on screen when left out of print (default now off).
