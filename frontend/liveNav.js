// Live view navigation: Next / Back buttons, ← → / A D keys and the tap zones. Zoomed in, a step first
// moves the view along the current row (core/livePan.js), at the row end it changes row. Draws what the
// next step will do over the chart: the row marker (thick edge + arrow), the cut line, the tap zones.
import {
  panTarget,
  rowEdgeScroll,
  travelSide,
  nextSide,
  sideStep,
  tapStep,
  NEXT_ZONE_SHARE,
} from "../core/livePan.js"
import { LABEL_MARGIN } from "./chart.js"
import { translate } from "./i18n.js"

const byId = (id) => document.getElementById(id)
const ARROWS = { left: "←", right: "→", top: "↑", bottom: "↓" }
// The marker sits just outside the row, so the row's own stitches stay visible
const MARKER_OFFSET = 3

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
    const { instruction, settings } = state()
    move(sideStep({ side: screenSide, direction: instruction.direction, nextIs: settings.nextIs }))
  }

  // Set position has its own taps (on the chart); a drag or pinch never makes a click
  function tap(event) {
    const { settings, picking, instruction } = state()
    if (!settings.tap || picking) return
    const box = wrap.getBoundingClientRect()
    const x = event.clientX - box.left - wrap.clientLeft
    const y = event.clientY - box.top - wrap.clientTop
    // On the scroll bars
    if (x > wrap.clientWidth || y > wrap.clientHeight) return
    const side = nextSide({ direction: instruction.direction, nextIs: settings.nextIs })
    move(tapStep({ x, width: wrap.clientWidth, nextSide: side }))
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
    renderButtons(next, back)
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

  // "Next" while it moves along the row, "Next row" when it changes row
  function renderButtons(next, back) {
    const nextButton = byId("live-next")
    nextButton.dataset.i18n = next === "left" || next === "right" ? "liveNextPan" : "liveNext"
    nextButton.textContent = translate(nextButton.dataset.i18n)
    nextButton.disabled = !next
    byId("live-arrow").disabled = !next
    byId("live-back").disabled = !back
  }

  // Frame around the part of the current row in view; its thick edge and arrow = where the next step goes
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
    byId("live-marker-arrow").textContent = next ? ARROWS[next] : ""
  }

  // Where the view will be cut: what lies before the line leaves the view at the next step
  function renderCut(current) {
    const cut = byId("live-cut")
    const target = panFor(current, 1)
    cut.hidden = !target
    if (!target) return
    place(cut, {
      left: wrap.clientLeft + target.line - wrap.scrollLeft,
      top: wrap.clientTop,
      height: wrap.clientHeight,
    })
    const arrow = ARROWS[travelSide(current.instruction.direction, 1)]
    for (const badge of cut.children) badge.textContent = arrow
  }

  // Tap to knit: the bigger zone is Next, on the side set by "Next is"; each shows the arrow of its move
  function renderZones({ settings, instruction, picking }, next, back) {
    const zones = byId("live-zones")
    zones.hidden = !settings.tap || picking
    if (zones.hidden) return
    place(zones, {
      left: wrap.clientLeft,
      top: wrap.clientTop,
      width: wrap.clientWidth,
      height: wrap.clientHeight,
    })
    const side = nextSide({ direction: instruction.direction, nextIs: settings.nextIs })
    zones.classList.toggle("next-right", side === "right")
    byId("live-zone-next").style.width = `${NEXT_ZONE_SHARE * 100}%`
    byId("live-zone-next").textContent = next ? ARROWS[next] : ""
    byId("live-zone-back").textContent = back ? ARROWS[back] : ""
  }

  return { move, side, showRowEdge, update }
}

function place(element, box) {
  for (const [key, value] of Object.entries(box)) element.style[key] = `${value}px`
}
