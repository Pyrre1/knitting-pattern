import { emptyMask, quickSelect, markStitches, maskToStitches } from "../core/motifMask.js"
import { rotateGrid, unrotateGrid } from "../core/rotateGrid.js"
import { translate } from "./i18n.js"

const byId = (id) => document.getElementById(id)

// Touch: holding a stitch this long removes its patch instead of adding it
const HOLD_MS = 500
// Each step is a full image-sized mask, so the history is capped
const MAX_STEPS = 20

// "Mark motif" mode in the Advanced box (image patterns). A click adds the clicked stitch and every
// touching stitch of the same colour to the motif; right-click (touch: hold) removes them.
// Stitches outside the motif are dimmed. The mask is kept on the image as loaded (not turned),
// so size, gauge and rotation changes keep it. Marking does not change the pattern (yet).
// getChart() → { pixels (as loaded), turn, size, grid }; onStart() drops the paint brush; redraw() draws the chart.
export function initMotifMark({ cellAt, getChart, onStart, redraw }) {
  let active = false
  // null = nothing marked
  let mask = null
  let undoSteps = []
  let redoSteps = []
  let hold = null

  byId("motif-mark-toggle").addEventListener("click", () => {
    active = !active
    if (active) onStart()
    render()
    redraw()
  })
  byId("motif-undo").addEventListener("click", undo)
  byId("motif-redo").addEventListener("click", redo)
  byId("motif-clear").addEventListener("click", () => {
    if (mask) change(null)
  })

  const canvas = byId("grid")
  canvas.addEventListener("pointerdown", startClick)
  canvas.addEventListener("pointerup", endClick)
  canvas.addEventListener("pointercancel", cancelHold)
  canvas.addEventListener("pointermove", (event) => {
    // Moving off the stitch before the hold time ends it without a change
    if (hold && !sameCell(cellAt(event), hold.cell)) cancelHold()
  })

  function startClick(event) {
    if (!active) return
    const cell = cellAt(event)
    if (!cell) return
    if (event.pointerType !== "touch") {
      if (event.button === 0) mark(cell, true)
      else if (event.button === 2) mark(cell, false)
      return
    }
    cancelHold()
    hold = {
      cell,
      timer: setTimeout(() => {
        hold = null
        mark(cell, false)
      }, HOLD_MS),
    }
  }

  // A touch released before the hold time adds
  function endClick() {
    if (!hold) return
    const { cell } = hold
    cancelHold()
    mark(cell, true)
  }

  function cancelHold() {
    if (!hold) return
    clearTimeout(hold.timer)
    hold = null
  }

  function mark(cell, value) {
    const { pixels, turn, size, grid } = getChart()
    const turned = rotateGrid(mask ?? emptyMask(pixels), turn)
    const marked = markStitches(turned, size, quickSelect(grid, cell.x, cell.y), value)
    const next = unrotateGrid(marked, turn)
    if (sameMask(next, mask ?? emptyMask(pixels))) return
    change(next.flat().some(Boolean) ? next : null)
  }

  function change(next) {
    undoSteps = [...undoSteps, mask].slice(-MAX_STEPS)
    redoSteps = []
    mask = next
    render()
    redraw()
  }

  function undo() {
    if (undoSteps.length === 0) return
    redoSteps = [...redoSteps, mask]
    mask = undoSteps[undoSteps.length - 1]
    undoSteps = undoSteps.slice(0, -1)
    render()
    redraw()
  }

  function redo() {
    if (redoSteps.length === 0) return
    undoSteps = [...undoSteps, mask]
    mask = redoSteps[redoSteps.length - 1]
    redoSteps = redoSteps.slice(0, -1)
    render()
    redraw()
  }

  // Ctrl+Z undo, Ctrl+Y or Ctrl+Shift+Z redo, Esc stops marking; true when the key was used
  function handleKey(event) {
    const key = event.key.toLowerCase()
    const ctrl = (event.ctrlKey || event.metaKey) && !event.altKey
    if (ctrl && key === "z" && !event.shiftKey) undo()
    else if (ctrl && (key === "y" || (key === "z" && event.shiftKey))) redo()
    else if (key === "escape" && !ctrl) stop()
    else return false
    return true
  }

  // Stitch mask to dim around ([row][stitch] true = motif), or null when not marking
  function dimmed() {
    if (!active) return null
    const { pixels, turn, size } = getChart()
    return maskToStitches(rotateGrid(mask ?? emptyMask(pixels), turn), size)
  }

  function stop() {
    if (!active) return
    active = false
    cancelHold()
    render()
    redraw()
  }

  // Text pattern: no image to mark; render follows
  function update(isImage) {
    if (!isImage) active = false
  }

  // New image: the old marks do not fit it
  function reset() {
    active = false
    mask = null
    undoSteps = []
    redoSteps = []
  }

  function render() {
    const toggle = byId("motif-mark-toggle")
    toggle.textContent = translate(active ? "motifMarkStop" : "motifMark")
    toggle.setAttribute("aria-pressed", String(active))
    byId("motif-undo").disabled = undoSteps.length === 0
    byId("motif-redo").disabled = redoSteps.length === 0
    byId("motif-clear").disabled = mask === null
    canvas.classList.toggle("marking", active)
  }

  return { isActive: () => active, dimmed, handleKey, stop, update, reset, render }
}

function sameCell(a, b) {
  return a?.x === b?.x && a?.y === b?.y
}

function sameMask(a, b) {
  return a.every((row, y) => row.every((value, x) => value === b[y][x]))
}
