// Live view zoom controls: pinch, Ctrl + scroll (also a trackpad pinch) and buttons. Keeps the zoom value;
// the chart itself is redrawn by onZoom({ from, to }), points in the frame: what was at `from` goes to `to`.
import { clampZoom, stepZoom } from "../core/liveZoom.js"

const byId = (id) => document.getElementById(id)
const LINE_HEIGHT = 16 // Wheel events counted in lines (Firefox) → px
const MAX_WHEEL_STEP = 25 // One mouse wheel notch is ~100 px; a trackpad pinch sends many of 1–10 px
const WHEEL_SPEED = 0.01

export function initLiveZoom({ wrap, maxZoom, onZoom }) {
  let zoom = 1
  let fingers = null
  let latestFingers = null

  byId("live-zoom-in").addEventListener("click", () => zoomTo(stepZoom(zoom, 1, maxZoom())))
  byId("live-zoom-out").addEventListener("click", () => zoomTo(stepZoom(zoom, -1, maxZoom())))
  byId("live-zoom-fit").addEventListener("click", () => zoomTo(1))

  wrap.addEventListener(
    "wheel",
    (event) => {
      if (!event.ctrlKey && !event.metaKey) return
      // Otherwise the browser zooms the whole page
      event.preventDefault()
      const pixels = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? event.deltaY * LINE_HEIGHT : event.deltaY
      const step = Math.max(-MAX_WHEEL_STEP, Math.min(MAX_WHEEL_STEP, pixels))
      zoomTo(clampZoom(zoom * Math.exp(-step * WHEEL_SPEED), maxZoom()), pointIn(event))
    },
    { passive: false },
  )

  // Touch events, not pointer events: the browser cancels pointers when it starts scrolling the frame
  wrap.addEventListener("touchstart", trackFingers, { passive: false })
  wrap.addEventListener("touchmove", pinch, { passive: false })
  wrap.addEventListener("touchend", trackFingers)
  wrap.addEventListener("touchcancel", trackFingers)

  function trackFingers(event) {
    fingers = event.touches.length === 2 ? readFingers(event.touches) : null
    latestFingers = null
    if (fingers && event.cancelable) event.preventDefault()
  }

  function pinch(event) {
    if (!fingers || event.touches.length !== 2) return
    if (event.cancelable) event.preventDefault()
    // Large charts redraw slowly: at most once per frame, with the latest finger positions
    if (!latestFingers) requestAnimationFrame(applyPinch)
    latestFingers = readFingers(event.touches)
  }

  function applyPinch() {
    if (!fingers || !latestFingers) return
    const previous = fingers
    fingers = latestFingers
    latestFingers = null
    const next = clampZoom((zoom * fingers.distance) / previous.distance, maxZoom())
    zoomTo(next, previous.middle, fingers.middle)
  }

  function readFingers([a, b]) {
    return {
      // Never 0, it is divided by
      distance: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
      middle: pointIn({ clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 }),
    }
  }

  function pointIn({ clientX, clientY }) {
    const box = wrap.getBoundingClientRect()
    return { x: clientX - box.left - wrap.clientLeft, y: clientY - box.top - wrap.clientTop }
  }

  function zoomTo(next, from = { x: wrap.clientWidth / 2, y: wrap.clientHeight / 2 }, to = from) {
    zoom = next
    onZoom({ from, to })
  }

  // Called when the chart is drawn: a resized window can lower the largest zoom
  function current() {
    const max = maxZoom()
    zoom = clampZoom(zoom, max)
    byId("live-zoom-fit").textContent = `${Math.round(zoom * 100)} %`
    byId("live-zoom-out").disabled = zoom === 1
    byId("live-zoom-in").disabled = zoom === max
    return zoom
  }

  return {
    current,
    reset: () => {
      zoom = 1
    },
  }
}
