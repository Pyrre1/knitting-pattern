import { panTarget, rowEdgeScroll, nextSide, sideStep, tapStep, travelSide } from "../livePan.js"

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

describe("tapStep", () => {
  test("the bigger part on the next side is Next, the rest Back", () => {
    expect(tapStep({ x: 50, width: 300, nextSide: "right" })).toBe(-1)
    expect(tapStep({ x: 150, width: 300, nextSide: "right" })).toBe(1)
    expect(tapStep({ x: 150, width: 300, nextSide: "left" })).toBe(1)
    expect(tapStep({ x: 250, width: 300, nextSide: "left" })).toBe(-1)
  })
})
