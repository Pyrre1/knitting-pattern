import { brushStitches, quickSelect } from "../core/motifMask.js"

const byId = (id) => document.getElementById(id)

// Shape of a paint stroke: a square brush (#paint-size, 1/3/5 stitches) or, with #paint-fill
// pressed, the patch of the same colour touching the stitch at its sides (not corners).
export function initPaintTools() {
  const fill = byId("paint-fill")
  const size = byId("paint-size")

  fill.addEventListener("click", () => {
    const on = !isFill()
    fill.setAttribute("aria-pressed", String(on))
    size.disabled = on
  })

  function isFill() {
    return fill.getAttribute("aria-pressed") === "true"
  }

  // Stitches a stroke at (x, y) changes
  function cellsAt(grid, { x, y }) {
    const chart = { stitches: grid[0].length, rows: grid.length }
    const mask = isFill()
      ? quickSelect(grid, x, y, { diagonal: false })
      : brushStitches(chart, x, y, Number(size.value))
    return maskCells(mask)
  }

  return { isFill, cellsAt }
}

function maskCells(mask) {
  return mask.flatMap((row, y) => row.flatMap((selected, x) => (selected ? [{ x, y }] : [])))
}
