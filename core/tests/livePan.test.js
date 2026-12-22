import {
  panTarget,
  rowEdgeScroll,
  nextSide,
  sideStep,
  tapStep,
  travelSide,
  rowInView,
  zoneLayout,
} from "../livePan.js"

// 100 stitches of 10 px, 10 in view, no label margin: the example from planning
const row = { viewSize: 100, maxScroll: 900, rowStart: 0, cellWidth: 10, stitches: 100 }

describe("travelSide", () => {
  test("next follows the knitting direction, back goes against it", () => {
    expect(travelSide("ltr", 1)).toBe("right")
    expect(travelSide("rtl", 1)).toBe("left")
    expect(travelSide("ltr", -1)).toBe("left")
  })
})

describe("panTarget", () => {
  test("left to right: stitch 7 becomes the first in view, the cut line is between stitch 6 and 7", () => {
    expect(panTarget({ ...row, scroll: 0, direction: "ltr", step: 1 })).toEqual({ scroll: 60, line: 60 })
  })

  test("right to left: the view moves left, the cut line is on its new right edge", () => {
    expect(panTarget({ ...row, scroll: 900, direction: "rtl", step: 1 })).toEqual({ scroll: 840, line: 940 })
  })

  test("stops on a stitch edge when the view is not a whole number of stitches", () => {
    const target = panTarget({ ...row, rowStart: 32, scroll: 0, direction: "ltr", step: 1 })
    expect((target.scroll - 32) % 10).toBe(0)
  })

  test("never passes the end of the chart", () => {
    expect(panTarget({ ...row, scroll: 850, direction: "ltr", step: 1 })).toEqual({ scroll: 900, line: 900 })
  })

  test("row end in view: null, the step changes row", () => {
    expect(panTarget({ ...row, scroll: 900, direction: "ltr", step: 1 })).toBeNull()
    expect(panTarget({ ...row, scroll: 0, direction: "rtl", step: 1 })).toBeNull()
  })

  test("back at the row start: null", () => {
    expect(panTarget({ ...row, scroll: 0, direction: "ltr", step: -1 })).toBeNull()
  })

  test("whole row in view: null", () => {
    const fitted = { ...row, viewSize: 1000, maxScroll: 0, scroll: 0 }
    expect(panTarget({ ...fitted, direction: "ltr", step: 1 })).toBeNull()
    expect(panTarget({ ...fitted, direction: "ltr", step: -1 })).toBeNull()
  })

  test("stitches wider than the moved share still move at least one stitch", () => {
    const wide = { ...row, cellWidth: 80, stitches: 10, maxScroll: 700 }
    expect(panTarget({ ...wide, scroll: 0, direction: "ltr", step: 1 }).scroll).toBe(80)
    expect(panTarget({ ...wide, scroll: 700, direction: "rtl", step: 1 }).scroll).toBe(620)
  })
})

describe("rowEdgeScroll", () => {
  test("next row is shown from its start, back from its end", () => {
    expect(rowEdgeScroll({ maxScroll: 900, direction: "ltr", edge: "start" })).toBe(0)
    expect(rowEdgeScroll({ maxScroll: 900, direction: "rtl", edge: "start" })).toBe(900)
    expect(rowEdgeScroll({ maxScroll: 900, direction: "ltr", edge: "end" })).toBe(900)
  })
})

describe("next side", () => {
  test("knitting direction: next is the side you knit towards", () => {
    expect(nextSide({ direction: "rtl", nextIs: "knitting" })).toBe("left")
    expect(sideStep({ side: "left", direction: "rtl", nextIs: "knitting" })).toBe(1)
    expect(sideStep({ side: "right", direction: "rtl", nextIs: "knitting" })).toBe(-1)
  })

  test("right: right is always next", () => {
    expect(nextSide({ direction: "rtl", nextIs: "right" })).toBe("right")
    expect(sideStep({ side: "right", direction: "rtl", nextIs: "right" })).toBe(1)
  })
})

describe("rowInView", () => {
  test("true only when both row ends are in view", () => {
    expect(rowInView({ ...row, scroll: 0, viewSize: 1000 })).toBe(true)
    expect(rowInView({ ...row, scroll: 0 })).toBe(false)
  })
})

describe("whole row in view", () => {
  test("right is next, whatever the knitting direction", () => {
    expect(sideStep({ side: "right", direction: "rtl", nextIs: "knitting", inView: true })).toBe(1)
    const layout = zoneLayout({
      next: "top",
      back: "bottom",
      direction: "rtl",
      nextIs: "knitting",
      inView: true,
    })
    expect(layout).toEqual({ axis: "x", nextSide: "right" })
  })
})

describe("zoneLayout", () => {
  const zoomed = { direction: "ltr", nextIs: "knitting", inView: false }

  test("mid row: side by side, Next on the next side", () => {
    expect(zoneLayout({ ...zoomed, next: "right", back: "left" })).toEqual({ axis: "x", nextSide: "right" })
  })

  test("at the row end: still side by side, until the row changes", () => {
    expect(zoneLayout({ ...zoomed, next: "top", back: "left" })).toEqual({ axis: "x", nextSide: "right" })
  })

  test("row start after a row change: across, Back towards the row just knitted", () => {
    expect(zoneLayout({ ...zoomed, next: "right", back: "top" })).toEqual({ axis: "y", nextSide: "bottom" })
    expect(zoneLayout({ ...zoomed, next: "right", back: "bottom" })).toEqual({ axis: "y", nextSide: "top" })
  })

  test("first row: nothing to go back to, side by side", () => {
    expect(zoneLayout({ ...zoomed, next: "right", back: null })).toEqual({ axis: "x", nextSide: "right" })
  })
})

describe("tapStep", () => {
  const frame = { width: 300, height: 90 }
  const side = (nextSide) => ({ axis: "x", nextSide })

  test("side by side: the bigger part on the next side is Next, the rest Back", () => {
    expect(tapStep({ ...frame, x: 50, y: 0, layout: side("right") })).toBe(-1)
    expect(tapStep({ ...frame, x: 150, y: 0, layout: side("right") })).toBe(1)
    expect(tapStep({ ...frame, x: 150, y: 0, layout: side("left") })).toBe(1)
    expect(tapStep({ ...frame, x: 250, y: 0, layout: side("left") })).toBe(-1)
  })

  test("across: the upper two thirds are Next when the next row is above", () => {
    const layout = { axis: "y", nextSide: "top" }
    expect(tapStep({ ...frame, x: 0, y: 50, layout })).toBe(1)
    expect(tapStep({ ...frame, x: 0, y: 80, layout })).toBe(-1)
  })

  test("across: the lower two thirds are Next when the next row is below", () => {
    const layout = { axis: "y", nextSide: "bottom" }
    expect(tapStep({ ...frame, x: 0, y: 40, layout })).toBe(1)
    expect(tapStep({ ...frame, x: 0, y: 20, layout })).toBe(-1)
  })
})
