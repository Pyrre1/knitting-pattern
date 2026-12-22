import {
  startPosition,
  moveRow,
  positionAtRowNumber,
  positionAtDisplayRow,
  restorePosition,
  rowDeltaForArrow,
  rowVisibility,
  displayRowVisibility,
  keepOneMarker,
  readLiveSettings,
  withOneMarker,
  DEFAULT_SETTINGS,
} from "../livePosition.js"
import { rowInstructions } from "../rowInstructions.js"

describe("live position", () => {
  test("starts at the first knitted row, no stitch", () => {
    expect(startPosition()).toEqual({ row: 0, stitch: null })
  })

  test("moveRow stays on the chart", () => {
    expect(moveRow({ row: 2, stitch: null }, 1, 5)).toEqual({ row: 3, stitch: null })
    expect(moveRow({ row: 4, stitch: null }, 1, 5)).toEqual({ row: 4, stitch: null })
    expect(moveRow({ row: 0, stitch: null }, -1, 5)).toEqual({ row: 0, stitch: null })
  })

  test("positionAtRowNumber: 1-based, null off the chart", () => {
    expect(positionAtRowNumber(1, 5)).toEqual({ row: 0, stitch: null })
    expect(positionAtRowNumber(5, 5)).toEqual({ row: 4, stitch: null })
    expect(positionAtRowNumber(0, 5)).toBeNull()
    expect(positionAtRowNumber(6, 5)).toBeNull()
    expect(positionAtRowNumber(2.5, 5)).toBeNull()
    expect(positionAtRowNumber(NaN, 5)).toBeNull()
  })

  test.each([
    ["bottom", "flat"],
    ["top", "flat"],
    ["bottom", "round"],
    ["top", "round"],
  ])("positionAtDisplayRow matches rowInstructions displayRow (%s, %s)", (start, method) => {
    const grid = [[0], [1], [0], [1]]
    const instructions = rowInstructions(grid, { start, method })
    instructions.forEach(({ displayRow }, row) => {
      expect(positionAtDisplayRow(displayRow, grid.length, { start })).toEqual({ row, stitch: null })
    })
  })

  test("restorePosition keeps valid saved progress", () => {
    expect(restorePosition({ row: 3, stitch: null, usedAt: 1 }, 5)).toEqual({ row: 3, stitch: null })
    expect(restorePosition({ row: 3, stitch: 7 }, 5)).toEqual({ row: 3, stitch: 7 })
  })

  test.each([[undefined], [null], [{ row: 5 }], [{ row: -1 }], [{ row: "2" }]])(
    "restorePosition starts again on %p",
    (saved) => {
      expect(restorePosition(saved, 5)).toEqual({ row: 0, stitch: null })
    },
  )

  test("arrow up is the next row when knitting bottom up, back when top down", () => {
    expect(rowDeltaForArrow("up", { start: "bottom" })).toBe(1)
    expect(rowDeltaForArrow("down", { start: "bottom" })).toBe(-1)
    expect(rowDeltaForArrow("up", { start: "top" })).toBe(-1)
    expect(rowDeltaForArrow("down", { start: "top" })).toBe(1)
  })
})

describe("row visibility", () => {
  test("current row fully visible, next rows clearer than previous ones", () => {
    expect(rowVisibility(0)).toBe(1)
    expect([1, 2, 3, 4, 10].map(rowVisibility)).toEqual([0.8, 0.6, 0.4, 0.3, 0.3])
    expect([-1, -2, -3, -10].map(rowVisibility)).toEqual([0.6, 0.4, 0.3, 0.3])
  })

  test("per displayed row follows knitting order", () => {
    const grid = [[0], [0], [0], [0]]
    // Bottom up: knitting row 0 is the bottom displayed row
    const bottomUp = rowInstructions(grid, { start: "bottom", method: "flat" })
    expect(displayRowVisibility(bottomUp, 1)).toEqual([0.6, 0.8, 1, 0.6])
    const topDown = rowInstructions(grid, { start: "top", method: "flat" })
    expect(displayRowVisibility(topDown, 1)).toEqual([0.6, 1, 0.8, 0.6])
  })
})

describe("keepOneMarker", () => {
  test("keeps settings while one marker is on", () => {
    expect(keepOneMarker({ frame: false, fade: true }, "frame")).toEqual({ frame: false, fade: true })
  })

  test("switching off the last one turns the other back on", () => {
    expect(keepOneMarker({ frame: false, fade: false }, "frame")).toEqual({ frame: false, fade: true })
    expect(keepOneMarker({ frame: false, fade: false }, "fade")).toEqual({ frame: true, fade: false })
  })
})

describe("readLiveSettings", () => {
  test("nothing saved: defaults", () => {
    expect(readLiveSettings(null)).toEqual(DEFAULT_SETTINGS)
  })

  test("older saved settings keep their values and get the new defaults", () => {
    expect(readLiveSettings({ frame: false, fade: true })).toEqual({ ...DEFAULT_SETTINGS, frame: false })
  })

  test("unknown values fall back to the default", () => {
    const settings = readLiveSettings({ tap: "yes", nextIs: "up" })
    expect(settings.tap).toBe(false)
    expect(settings.nextIs).toBe("knitting")
  })

  test("both markers off: the frame comes back on", () => {
    expect(readLiveSettings({ frame: false, fade: false }).frame).toBe(true)
  })
})

describe("withOneMarker", () => {
  test("only frame and fade count as markers", () => {
    const settings = { ...DEFAULT_SETTINGS, frame: false, fade: false, follow: true }
    expect(withOneMarker(settings, "fade")).toEqual({ ...settings, frame: true })
  })
})
