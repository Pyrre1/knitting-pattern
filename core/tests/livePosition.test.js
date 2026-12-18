import {
  startPosition,
  moveRow,
  positionAtRowNumber,
  positionAtDisplayRow,
  restorePosition,
  rowDeltaForArrow,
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
