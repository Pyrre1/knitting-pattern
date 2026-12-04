import { brushStitches, quickSelect } from "../core/motifMask.js"
import { rgbToHex, isLight } from "./chart.js"

const byId = (id) => document.getElementById(id)

// Shape of a paint stroke: a square brush (radios #paint-size, 1/3/5 stitches) or, with #paint-fill
// pressed, the patch of the same colour touching the stitch at its sides (not corners).
// The Fill button shows a sample of the selected brush, so it is clear what a fill paints.
export function initPaintTools() {
  const fill = byId("paint-fill")

  fill.addEventListener("click", () => {
    setFill(!isFill())
  })
  // Picking a size means brushing again; click (not change) also fires on the size already checked
  sizeRadios().forEach((radio) => radio.addEventListener("click", () => setFill(false)))
  byId("paint-size-label").addEventListener("click", () => setFill(false))

  function setFill(on) {
    fill.setAttribute("aria-pressed", String(on))
    byId("paint-size").classList.toggle("inactive", on)
  }

  function isFill() {
    return fill.getAttribute("aria-pressed") === "true"
  }

  // Stitches a stroke at (x, y) changes
  function cellsAt(grid, { x, y }) {
    const chart = { stitches: grid[0].length, rows: grid.length }
    const mask = isFill()
      ? quickSelect(grid, x, y, { diagonal: false })
      : brushStitches(chart, x, y, Number(sizeRadios().find((radio) => radio.checked).value))
    return maskCells(mask)
  }

  // label: text on the sample ("" = no brush); yarn: [r, g, b] fill colour, or null for none
  function showBrush(label, yarn) {
    const sample = byId("paint-fill-sample")
    sample.textContent = label
    sample.style.background = yarn ? rgbToHex(yarn) : ""
    sample.style.color = yarn ? (isLight(yarn) ? "#222" : "#fff") : ""
  }

  return { isFill, cellsAt, showBrush }
}

function sizeRadios() {
  return [...document.querySelectorAll('input[name="paint-size"]')]
}

function maskCells(mask) {
  return mask.flatMap((row, y) => row.flatMap((selected, x) => (selected ? [{ x, y }] : [])))
}
