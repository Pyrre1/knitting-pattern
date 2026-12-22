import { maxZoom, clampZoom, stepZoom, anchoredScroll, scrollToShow, MAX_CANVAS_AREA } from "../liveZoom.js"

describe("maxZoom", () => {
  const margin = 32

  test("a large chart stops at the canvas area limit", () => {
    const chart = { stitches: 300, rows: 400, cellRatio: 0.75, fitCellWidth: 3, margin }
    const cellWidth = maxZoom(chart) * chart.fitCellWidth
    const area = (300 * cellWidth + 64) * (400 * 0.75 * cellWidth + 64)
    expect(area).toBeCloseTo(MAX_CANVAS_AREA, 0)
  })

  test("a long narrow chart stops at the canvas side limit", () => {
    const zoom = maxZoom({ stitches: 5, rows: 1000, cellRatio: 1, fitCellWidth: 1, margin })
    expect(zoom * 1000 + 64).toBeCloseTo(16000)
  })

  test("a small chart stops at the largest useful cell", () => {
    expect(maxZoom({ stitches: 20, rows: 20, cellRatio: 0.8, fitCellWidth: 30, margin })).toBe(2)
  })

  test("never below 1", () => {
    expect(maxZoom({ stitches: 5, rows: 5, cellRatio: 1, fitCellWidth: 200, margin })).toBe(1)
  })
})

describe("zoom steps", () => {
  test("clamps to 1 … max", () => {
    expect(clampZoom(0.5, 4)).toBe(1)
    expect(clampZoom(2, 4)).toBe(2)
    expect(clampZoom(9, 4)).toBe(4)
  })

  test("in and out again ends on exactly 1", () => {
    let zoom = 1
    for (let i = 0; i < 6; i++) zoom = stepZoom(zoom, 1, 10)
    expect(zoom).toBeGreaterThan(3)
    for (let i = 0; i < 6; i++) zoom = stepZoom(zoom, -1, 10)
    expect(zoom).toBe(1)
  })

  test("stops at max", () => {
    expect(stepZoom(3.9, 1, 4)).toBe(4)
  })
})

describe("anchoredScroll", () => {
  test("the point under the pointer stays put", () => {
    // Pointer 132 px into the chart = 100 px past the margin; at double size that is 200 + 32
    expect(anchoredScroll({ scroll: 0, from: 132, to: 132, ratio: 2, margin: 32 })).toBe(100)
  })

  test("follows fingers that move without zooming", () => {
    expect(anchoredScroll({ scroll: 50, from: 100, to: 80, ratio: 1, margin: 32 })).toBe(70)
  })
})

describe("scrollToShow", () => {
  const view = { viewSize: 100, size: 10 }

  test("no change when already visible", () => {
    expect(scrollToShow({ ...view, scroll: 50, start: 60 })).toBe(50)
  })

  test("smallest move when above or below", () => {
    expect(scrollToShow({ ...view, scroll: 50, start: 20 })).toBe(20)
    expect(scrollToShow({ ...view, scroll: 50, start: 200 })).toBe(110)
  })

  test("too big to fit: shows its start", () => {
    expect(scrollToShow({ scroll: 0, viewSize: 100, start: 40, size: 150 })).toBe(40)
  })
})
