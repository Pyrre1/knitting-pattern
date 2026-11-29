import { emptyMask, quickSelect, brushStitches, markStitches, maskToStitches } from "../core/motifMask.js"
import { rotateGrid, unrotateGrid } from "../core/rotateGrid.js"
import { translate } from "./i18n.js"

const byId = (id) => document.getElementById(id)

// Touch: holding a stitch this long removes its patch instead of adding it
const HOLD_MS = 500
// Each step is a full image-sized mask, so the history is capped
const MAX_STEPS = 20
const TOOLS = ["quick", "brush", "eraser"]

// "Mark motif" mode in the Advanced box (image patterns). Tools:
// - quick select: a click adds the clicked stitch and every touching stitch of the same colour;
//   right-click (touch: hold) removes them.
// - brush / eraser: drag to add / remove squares of 1, 3 or 5 stitches; right-drag with the brush erases.
// Stitches outside the motif are dimmed. The mask is kept on the image as loaded (not turned),
// so size, gauge and rotation changes keep it. The pattern picks colours per area from the
// applied mask; mask edits are applied when marking stops, so the chart holds still while marking.
// getChart() → { pixels (as loaded), turn, size, grid }; onStart() drops the paint brush; redraw() draws the chart;
// onApply() recalculates with applied() → true, or false when the user cancelled.
export function initMotifMark({ cellAt, getChart, onStart, redraw, onApply }) {
  let active = false
  // null = nothing marked
  let mask = null
  // Mask the pattern was calculated with
  let applied = null
  let undoSteps = []
  let redoSteps = []
  let hold = null
  let tool = "quick"
  // Brush or eraser drag: { value, touched (stitch mask), preview (dimmed view), last (cell) }
  let stroke = null

  byId("motif-mark-toggle").addEventListener("click", () => {
    if (active) return stop()
    active = true
    onStart()
    render()
    redraw()
  })
  byId("motif-undo").addEventListener("click", undo)
  byId("motif-redo").addEventListener("click", redo)
  byId("motif-clear").addEventListener("click", () => {
    if (mask) change(null)
  })
  for (const name of TOOLS) {
    byId(`motif-tool-${name}`).addEventListener("click", () => {
      tool = name
      render()
    })
  }

  const canvas = byId("grid")
  canvas.addEventListener("pointerdown", startClick)
  canvas.addEventListener("pointerup", endClick)
  canvas.addEventListener("pointercancel", () => {
    cancelHold()
    endStroke()
  })
  canvas.addEventListener("pointermove", (event) => {
    if (stroke) return moveStroke(event)
    // Moving off the stitch before the hold time ends it without a change
    if (hold && !sameCell(cellAt(event), hold.cell)) cancelHold()
  })

  function startClick(event) {
    if (!active) return
    const cell = cellAt(event)
    if (!cell) return
    if (tool !== "quick") return startStroke(event, cell)
    if (event.pointerType !== "touch") {
      if (event.button === 0) markPatch(cell, true)
      else if (event.button === 2) markPatch(cell, false)
      return
    }
    cancelHold()
    hold = {
      cell,
      timer: setTimeout(() => {
        hold = null
        markPatch(cell, false)
      }, HOLD_MS),
    }
  }

  // A touch released before the hold time adds
  function endClick() {
    if (stroke) return endStroke()
    if (!hold) return
    const { cell } = hold
    cancelHold()
    markPatch(cell, true)
  }

  function cancelHold() {
    if (!hold) return
    clearTimeout(hold.timer)
    hold = null
  }

  function markPatch(cell, value) {
    mark(quickSelect(getChart().grid, cell.x, cell.y), value)
  }

  // The drag is drawn on stitches only; the image mask is updated once, when it ends
  function startStroke(event, cell) {
    if (event.button !== 0 && event.button !== 2) return
    canvas.setPointerCapture(event.pointerId)
    const preview = dimmed()
    const touched = preview.map((row) => row.map(() => false))
    stroke = { value: tool === "brush" && event.button === 0, touched, preview, last: null }
    brushAt(cell)
  }

  function moveStroke(event) {
    const cell = cellAt(event)
    if (cell && !sameCell(cell, stroke.last)) brushAt(cell)
  }

  function brushAt(cell) {
    const square = brushStitches(getChart().size, cell.x, cell.y, Number(byId("motif-brush-size").value))
    stroke.touched = stroke.touched.map((row, y) => row.map((done, x) => done || square[y][x]))
    stroke.preview = stroke.preview.map((row, y) =>
      row.map((motif, x) => (square[y][x] ? stroke.value : motif)),
    )
    stroke.last = cell
    redraw()
  }

  function endStroke() {
    if (!stroke) return
    const { touched, value } = stroke
    stroke = null
    mark(touched, value)
  }

  function mark(stitchMask, value) {
    const { pixels, turn, size } = getChart()
    const turned = rotateGrid(mask ?? emptyMask(pixels), turn)
    const next = unrotateGrid(markStitches(turned, size, stitchMask, value), turn)
    if (sameMask(next, mask ?? emptyMask(pixels))) return redraw()
    change(next.flat().some(Boolean) ? next : null)
  }

  function change(next) {
    undoSteps = [...undoSteps, mask].slice(-MAX_STEPS)
    redoSteps = []
    show(next)
  }

  function undo() {
    if (undoSteps.length === 0) return
    redoSteps = [...redoSteps, mask]
    const previous = undoSteps[undoSteps.length - 1]
    undoSteps = undoSteps.slice(0, -1)
    show(previous)
  }

  function redo() {
    if (redoSteps.length === 0) return
    undoSteps = [...undoSteps, mask]
    const next = redoSteps[redoSteps.length - 1]
    redoSteps = redoSteps.slice(0, -1)
    show(next)
  }

  function show(next) {
    mask = next
    render()
    redraw()
    applyMarks()
  }

  // Not marking: a changed mask recalculates; cancelled (painted stitches kept) puts the marks back
  async function applyMarks() {
    if (active || mask === applied) return
    const previous = applied
    applied = mask
    if (await onApply()) return
    applied = previous
    change(previous)
  }

  // Ctrl+Z undo, Ctrl+Y or Ctrl+Shift+Z redo, Esc stops marking; true when the key was used
  function handleKey(event) {
    if (stroke) return true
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
    if (stroke) return stroke.preview
    const { pixels, turn, size } = getChart()
    return maskToStitches(rotateGrid(mask ?? emptyMask(pixels), turn), size)
  }

  function stop() {
    if (!active) return
    cancelHold()
    endStroke()
    active = false
    render()
    redraw()
    applyMarks()
  }

  // Text pattern: no image to mark; render follows
  function update(isImage) {
    if (!isImage) active = false
  }

  // New image: the old marks do not fit it
  function reset() {
    active = false
    mask = null
    applied = null
    stroke = null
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
    byId("motif-tools").hidden = !active
    for (const name of TOOLS) byId(`motif-tool-${name}`).setAttribute("aria-pressed", String(tool === name))
    byId("motif-brush-size-label").hidden = tool === "quick"
    canvas.classList.toggle("marking", active)
  }

  return { isActive: () => active, applied: () => applied, dimmed, handleKey, stop, update, reset, render }
}

function sameCell(a, b) {
  return a?.x === b?.x && a?.y === b?.y
}

function sameMask(a, b) {
  return a.every((row, y) => row.every((value, x) => value === b[y][x]))
}
