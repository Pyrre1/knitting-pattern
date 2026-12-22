// Live view, zoomed in: Next / Back first move the view along the current row, then change row.
// Sizes in CSS px along the chart's x axis; scroll = left edge of the view on the chart.
// direction = chart reading direction of the row ('ltr' | 'rtl'); step +1 = next, -1 = back.

// Share of the view that moves out at each step; the rest stays in view to keep your place
export const PAN_SHARE = 0.6
// Share of the chart frame that is the Next tap zone; Back gets the rest
export const NEXT_ZONE_SHARE = 2 / 3
// Rounding of scroll positions by the browser
const EDGE_TOLERANCE = 1

// Side of the screen a step moves the view towards: next = knitting direction
export function travelSide(direction, step) {
  return (direction === "ltr") === step > 0 ? "right" : "left"
}

// Where the view goes for this step: { scroll, line } with line = the edge the new view has on the side it comes
// from (shown as the cut line beforehand), or null when the row end is already in view (the step changes row).
// Moves stop on a stitch edge, so the cut line falls between two stitches.
export function panTarget({ scroll, viewSize, maxScroll, rowStart, cellWidth, stitches, direction, step }) {
  const rowEnd = rowStart + stitches * cellWidth
  const view = { scroll, viewSize, rowStart, cellWidth }
  if (travelSide(direction, step) === "right") {
    if (scroll + viewSize >= rowEnd - EDGE_TOLERANCE) return null
    const target = Math.min(stitchEdge(view, "right"), maxScroll)
    return { scroll: target, line: target }
  }
  if (scroll <= rowStart + EDGE_TOLERANCE) return null
  const target = Math.max(stitchEdge(view, "left") - viewSize, 0)
  return { scroll: target, line: target + viewSize }
}

// Stitch edge PAN_SHARE of the view from the edge the view leaves; at least one stitch on
function stitchEdge({ scroll, viewSize, rowStart, cellWidth }, side) {
  const shift = PAN_SHARE * viewSize
  if (side === "right") {
    const edge = Math.floor((scroll + shift - rowStart) / cellWidth)
    const firstVisible = Math.ceil((scroll - rowStart) / cellWidth)
    return rowStart + Math.max(edge, firstVisible + 1) * cellWidth
  }
  const viewEnd = scroll + viewSize
  const edge = Math.ceil((viewEnd - shift - rowStart) / cellWidth)
  const lastVisible = Math.floor((viewEnd - rowStart) / cellWidth)
  return rowStart + Math.min(edge, lastVisible - 1) * cellWidth
}

// Scroll that shows a row's start (where knitting it begins) or end; next row → start, back → end.
// Flat rows turn, so the next row starts where the last one ended and the view stays.
export function rowEdgeScroll({ maxScroll, direction, edge }) {
  const left = (direction === "ltr") === (edge === "start")
  return left ? 0 : maxScroll
}

// nextIs: 'knitting' = the side you knit towards is next (swaps every row on flat knitting),
// 'right' = right is always next
export function nextSide({ direction, nextIs }) {
  if (nextIs === "right") return "right"
  return direction === "ltr" ? "right" : "left"
}

// Whole row in view: Next / Back change row without moving the view
export function rowInView({ scroll, viewSize, rowStart, cellWidth, stitches }) {
  return scroll <= rowStart && scroll + viewSize >= rowStart + stitches * cellWidth
}

// Side that is Next for keys and tap zones. Whole row in view: always right, so tapping on moves forward
// from the same spot (the view does not change, nothing to follow).
export function nextSideNow({ direction, nextIs, inView }) {
  return nextSide({ direction, nextIs: inView ? "right" : nextIs })
}

// Arrow key / A / D → step
export function sideStep({ side, direction, nextIs, inView = false }) {
  return side === nextSideNow({ direction, nextIs, inView }) ? 1 : -1
}

// Tap zones: { axis, nextSide }. next / back = what each step does ('left' | 'right' = the view moves along the
// row, 'top' | 'bottom' = row change, null = nothing). Zoomed in at the start of a row, after a row change, the
// zones lie across: Back towards the row just knitted, the big Next zone away from it, so the zones trail
// behind where you knit. Otherwise side by side.
const OPPOSITE = { top: "bottom", bottom: "top" }

export function zoneLayout({ next, back, direction, nextIs, inView }) {
  const backChangesRow = back === "top" || back === "bottom"
  const nextPans = next === "left" || next === "right"
  if (backChangesRow && nextPans && !inView) return { axis: "y", nextSide: OPPOSITE[back] }
  return { axis: "x", nextSide: nextSideNow({ direction, nextIs, inView }) }
}

// Tap at x, y in a frame width × height → step; the Next zone is the bigger part, on layout.nextSide
export function tapStep({ x, y, width, height, layout }) {
  const along = layout.axis === "x" ? x : y
  const size = layout.axis === "x" ? width : height
  const nextSize = NEXT_ZONE_SHARE * size
  const nextAtEnd = layout.nextSide === "right" || layout.nextSide === "bottom"
  const inNext = nextAtEnd ? along >= size - nextSize : along < nextSize
  return inNext ? 1 : -1
}
