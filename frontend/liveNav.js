// Live view navigation: Next / Back buttons, ← → / A D keys and the tap zones. Zoomed in, a step first
// moves the view along the current row (core/livePan.js), at the row end it changes row. Draws what the
// next step will do over the chart: the row marker (thick edge + arrow), the cut line, the tap zones.
import {
  panTarget,
  rowEdgeScroll,
  travelSide,
  sideStep,
  tapStep,
  rowInView,
  zoneLayout,
  NEXT_ZONE_SHARE,
} from "../core/livePan.js"
import { LABEL_MARGIN } from "./chart.js"
import { translate } from "./i18n.js"

const byId = (id) => document.getElementById(id)
const ARROWS = { left: "←", right: "→", top: "↑", bottom: "↓" }
// The marker sits just outside the row, so the row's own stitches stay visible
const MARKER_OFFSET = 3
// Tap zone arrows cover a few stitches, so they read at any zoom (px)
const ARROW_STITCHES = 2.5
const MIN_ARROW = 32
const MAX_ARROW = 72
// Cut line fade on the side that leaves the view: 1–2 stitches wide (px)
const FADE_STITCHES = 1.5
const MIN_FADE = 8

// state() → { layout, instruction, stitches, isFirst, isLast, settings, picking, options };
// onRow(step) changes row; onPan() runs when the view moved along the row instead.
export function initLiveNav({ wrap, state, onRow, onPan }) {
  let frameRequested = false

  byId("live-next").addEventListener("click", () => move(1))
  byId("live-arrow").addEventListener("click", () => move(1))
  byId("live-back").addEventListener("click", () => move(-1))
  wrap.addEventListener("click", tap)
  wrap.addEventListener("scroll", () => {
    if (frameRequested) return
    frameRequested = true
    requestAnimationFrame(() => {
      frameRequested = false
      update()
    })
  })

  function move(step) {
    const target = panFor(state(), step)
    if (!target) return onRow(step)
    wrap.scrollLeft = target.scroll
    onPan()
    update()
  }

  function side(screenSide) {
    const current = state()
    const { direction } = current.instruction
    move(sideStep({ side: screenSide, direction, nextIs: current.settings.nextIs, inView: inView(current) }))
  }

  // Set position has its own taps (on the chart); a drag or pinch never makes a click
  function tap(event) {
    const current = state()
    if (!current.settings.tap || current.picking) return
    const box = wrap.getBoundingClientRect()
    const x = event.clientX - box.left - wrap.clientLeft
    const y = event.clientY - box.top - wrap.clientTop
    // On the scroll bars
    if (x > wrap.clientWidth || y > wrap.clientHeight) return
    const layout = zonesFor(current, moveOf(current, 1), moveOf(current, -1))
    move(tapStep({ x, y, width: wrap.clientWidth, height: wrap.clientHeight, layout }))
  }

  function inView({ layout, stitches }) {
    const view = { scroll: wrap.scrollLeft, viewSize: wrap.clientWidth, rowStart: LABEL_MARGIN }
    return rowInView({ ...view, cellWidth: layout.cellWidth, stitches })
  }

  function zonesFor(current, next, back) {
    const { direction } = current.instruction
    return zoneLayout({ next, back, direction, nextIs: current.settings.nextIs, inView: inView(current) })
  }

  // After a row change: the next row from its start, back = the previous row from its end
  function showRowEdge(edge) {
    const { instruction } = state()
    wrap.scrollLeft = rowEdgeScroll({ maxScroll: maxScroll(), direction: instruction.direction, edge })
    update()
  }

  function update() {
    const current = state()
    const next = moveOf(current, 1)
    const back = moveOf(current, -1)
    renderButtons(current, next, back)
    const arrow = Math.min(MAX_ARROW, Math.max(MIN_ARROW, ARROW_STITCHES * current.layout.cellWidth))
    wrap.parentElement.style.setProperty("--live-arrow", `${arrow}px`)
    renderMarker(current, next)
    renderCut(current)
    renderZones(current, next, back)
  }

  // What a step does: 'left' / 'right' = the view moves along the row, 'top' / 'bottom' = row change, null = nothing
  function moveOf(current, step) {
    const { instruction, isFirst, isLast, options } = current
    if (panFor(current, step)) return travelSide(instruction.direction, step)
    if (step > 0 ? isLast : isFirst) return null
    const nextIsUp = options.start === "bottom"
    return nextIsUp === step > 0 ? "top" : "bottom"
  }

  function panFor({ layout, instruction, stitches, settings }, step) {
    if (!settings.follow) return null
    return panTarget({
      scroll: wrap.scrollLeft,
      viewSize: wrap.clientWidth,
      maxScroll: maxScroll(),
      rowStart: LABEL_MARGIN,
      cellWidth: layout.cellWidth,
      stitches,
      direction: instruction.direction,
      step,
    })
  }

  function maxScroll() {
    return wrap.scrollWidth - wrap.clientWidth
  }

  // "Next" while it moves along the row, "Next row" when it changes row. The arrow under the chart shows the
  // next step too (↑ / ↓ = row change); at the very end it keeps the knitting direction.
  function renderButtons({ instruction }, next, back) {
    const nextButton = byId("live-next")
    nextButton.dataset.i18n = next === "left" || next === "right" ? "liveNextPan" : "liveNext"
    nextButton.textContent = translate(nextButton.dataset.i18n)
    nextButton.disabled = !next
    const arrow = byId("live-arrow")
    arrow.textContent = ARROWS[next ?? travelSide(instruction.direction, 1)]
    // The arrow alone would be read as "left arrow"; it is the Next button
    arrow.setAttribute("aria-label", nextButton.textContent)
    arrow.disabled = !next
    byId("live-back").disabled = !back
  }

  // Frame around the part of the current row in view; its thick edge = where the next step goes
  function renderMarker({ layout, instruction, stitches, settings }, next) {
    const marker = byId("live-marker")
    marker.hidden = !settings.frame
    if (marker.hidden) return
    const rowStart = LABEL_MARGIN
    const rowEnd = rowStart + stitches * layout.cellWidth
    const left = Math.max(rowStart, wrap.scrollLeft)
    const right = Math.min(rowEnd, wrap.scrollLeft + wrap.clientWidth)
    const top = LABEL_MARGIN + instruction.displayRow * layout.cellHeight
    place(marker, {
      left: wrap.clientLeft + left - wrap.scrollLeft - MARKER_OFFSET,
      top: wrap.clientTop + top - wrap.scrollTop - MARKER_OFFSET,
      width: right - left + 2 * MARKER_OFFSET,
      height: layout.cellHeight + 2 * MARKER_OFFSET,
    })
    marker.className = `edge-${next ?? "none"}`
  }

  // Where the view will be cut: a line with a short fade on the side that leaves the view at the next step
  function renderCut(current) {
    const cut = byId("live-cut")
    const target = panFor(current, 1)
    cut.hidden = !target
    if (!target) return
    const fade = Math.max(MIN_FADE, FADE_STITCHES * current.layout.cellWidth)
    const leaving = travelSide(current.instruction.direction, 1) === "right" ? "left" : "right"
    const line = wrap.clientLeft + target.line - wrap.scrollLeft
    place(cut, {
      left: leaving === "left" ? line - fade : line,
      top: wrap.clientTop,
      width: fade,
      height: wrap.clientHeight,
    })
    cut.className = `leaving-${leaving}`
  }

  // Tap to knit: the bigger zone is Next; side by side, or across at a row start when zoomed in (zoneLayout).
  // Each shows the arrow of its move.
  function renderZones(current, next, back) {
    const zones = byId("live-zones")
    zones.hidden = !current.settings.tap || current.picking
    if (zones.hidden) return
    place(zones, {
      left: wrap.clientLeft,
      top: wrap.clientTop,
      width: wrap.clientWidth,
      height: wrap.clientHeight,
    })
    const layout = zonesFor(current, next, back)
    zones.className = `axis-${layout.axis} next-${layout.nextSide}`
    const nextZone = byId("live-zone-next")
    nextZone.style.flexBasis = `${NEXT_ZONE_SHARE * 100}%`
    nextZone.replaceChildren(zoneArrow(next))
    byId("live-zone-back").replaceChildren(zoneArrow(back))
  }

  return { move, side, showRowEdge, update }
}

// Own element, so the see-through is applied once to fill and outline together (one solid colour)
function zoneArrow(move) {
  const arrow = document.createElement("span")
  arrow.className = "live-zone-arrow"
  arrow.textContent = move ? ARROWS[move] : ""
  return arrow
}

function place(element, box) {
  for (const [key, value] of Object.entries(box)) element.style[key] = `${value}px`
}
