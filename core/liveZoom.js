// Live view zoom: 1 = the chart fits the frame width (also the smallest zoom). Sizes in CSS px.
// `margin` = fixed label margin around the chart, which does not grow with the zoom.

// iPhones / iPads refuse canvases above 16 777 216 px in total
export const MAX_CANVAS_AREA = 16_000_000
const MAX_CANVAS_SIDE = 16_000
// Bigger stitches give nothing on any screen
const MAX_CELL_WIDTH = 60
const BUTTON_STEP = 1.25

// Largest zoom whose canvas a browser can still draw; never below 1 (the fitted chart is always shown).
// fitCellWidth = cell width at zoom 1; cellRatio = cell height ÷ width.
export function maxZoom({ stitches, rows, cellRatio, fitCellWidth, margin }) {
  const labels = 2 * margin
  // Area: (stitches × w + labels) × (rows × cellRatio × w + labels) = MAX_CANVAS_AREA, solved for w
  const a = stitches * rows * cellRatio
  const b = labels * (stitches + rows * cellRatio)
  const c = labels * labels - MAX_CANVAS_AREA
  const byArea = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a)
  const bySide = (MAX_CANVAS_SIDE - labels) / Math.max(stitches, rows * cellRatio)
  return Math.max(1, Math.min(byArea, bySide, MAX_CELL_WIDTH) / fitCellWidth)
}

export function clampZoom(zoom, max) {
  return Math.min(Math.max(zoom, 1), max)
}

// Zoom button: direction 1 = in, -1 = out. Rounded, so in + out ends on exactly 1 again.
export function stepZoom(zoom, direction, max) {
  const next = direction > 0 ? zoom * BUTTON_STEP : zoom / BUTTON_STEP
  return clampZoom(Math.round(next * 100) / 100, max)
}

// New scroll position (one axis) that puts the chart point seen at `from` at `to` after the cells grew by
// `ratio`. from / to = distance from the frame edge; the same for a mouse, moving for two fingers.
export function anchoredScroll({ scroll, from, to, ratio, margin }) {
  return (scroll + from - margin) * ratio + margin - to
}

// Smallest change of scroll that shows start … start + size; its start when it does not fit
export function scrollToShow({ scroll, viewSize, start, size }) {
  if (size >= viewSize || start < scroll) return start
  return Math.max(scroll, start + size - viewSize)
}
