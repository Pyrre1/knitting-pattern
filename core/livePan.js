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

// Arrow key / A / D → step
export function sideStep({ side, direction, nextIs }) {
  return side === nextSide({ direction, nextIs }) ? 1 : -1
}

// Tap at x in a frame `width` wide → step; the Next zone is the bigger part, on nextSide
export function tapStep({ x, width, nextSide: side }) {
  const nextWidth = NEXT_ZONE_SHARE * width
  const inNext = side === "right" ? x >= width - nextWidth : x < nextWidth
  return inNext ? 1 : -1
}
