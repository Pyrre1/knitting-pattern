import { quickSelect, markStitches, maskToStitches, emptyMask, brushStitches } from "../motifMask.js"

describe("quickSelect", () => {
  test("selects the clicked stitch and every touching stitch of the same colour, corners included", () => {
    const grid = [
      [1, 0, 0, 0],
      [0, 1, 0, 1],
      [0, 0, 0, 1],
    ]

    expect(quickSelect(grid, 0, 0)).toEqual([
      [true, false, false, false],
      [false, true, false, false],
      [false, false, false, false],
    ])
  })

  test("does not cross into a separate patch of the same colour", () => {
    const grid = [
      [1, 0, 0, 1],
      [1, 0, 0, 1],
    ]

    expect(quickSelect(grid, 3, 1)).toEqual([
      [false, false, false, true],
      [false, false, false, true],
    ])
  })

  test("follows a winding patch", () => {
    const grid = [
      [2, 2, 2],
      [0, 0, 2],
      [2, 2, 2],
    ]

    expect(quickSelect(grid, 0, 2).flat().filter(Boolean)).toHaveLength(7)
  })

  test("with diagonal: false, stops at a stitch joined only at a corner (paint fill)", () => {
    const grid = [
      [1, 0, 0, 0],
      [1, 1, 0, 1],
      [0, 0, 1, 1],
    ]

    expect(quickSelect(grid, 0, 0, { diagonal: false })).toEqual([
      [true, false, false, false],
      [true, true, false, false],
      [false, false, false, false],
    ])
  })

  test("throws for a stitch outside the grid", () => {
    expect(() => quickSelect([[0, 1]], 2, 0)).toThrow("stitch is outside the chart")
    expect(() => quickSelect([[0, 1]], 0, -1)).toThrow("stitch is outside the chart")
  })
})

describe("emptyMask", () => {
  test("is all background, sized like the image", () => {
    expect(emptyMask([[[0, 0, 0]], [[1, 1, 1]]])).toEqual([[false], [false]])
  })
})

describe("markStitches", () => {
  // 5 pixels into 2 stitches: widths 3 + 2 (computeCellSizes), 3 rows into 1 stitch row
  const size = { stitches: 2, rows: 1 }
  const mask = Array.from({ length: 3 }, () => Array(5).fill(false))

  test("sets every pixel of the chosen stitches, using the same blocks as the scaler", () => {
    const marked = markStitches(mask, size, [[false, true]], true)

    expect(marked).toEqual(Array.from({ length: 3 }, () => [false, false, false, true, true]))
  })

  test("removes with value false and leaves other stitches as they were", () => {
    const full = Array.from({ length: 3 }, () => Array(5).fill(true))

    const removed = markStitches(full, size, [[true, false]], false)

    expect(removed).toEqual(Array.from({ length: 3 }, () => [false, false, false, true, true]))
  })

  test("returns a new mask and keeps the input unchanged", () => {
    const marked = markStitches(mask, size, [[true, true]], true)

    expect(marked).not.toBe(mask)
    expect(mask.flat().some(Boolean)).toBe(false)
  })

  test("throws when the stitch mask does not fit the chart size", () => {
    expect(() => markStitches(mask, size, [[true]], true)).toThrow(
      "stitch mask must be the size of the chart",
    )
  })
})

describe("maskToStitches", () => {
  test("a stitch is motif when at least half its pixels are", () => {
    // 4 × 2 pixels into 2 × 1 stitches: left block 3 of 4 motif, right block 1 of 4
    const mask = [
      [true, true, false, true],
      [true, false, false, false],
    ]

    expect(maskToStitches(mask, { stitches: 2, rows: 1 })).toEqual([[true, false]])
  })

  test("counts exactly half as motif", () => {
    const mask = [[true, false]]

    expect(maskToStitches(mask, { stitches: 1, rows: 1 })).toEqual([[true]])
  })

  test("gives back the stitches marked with markStitches", () => {
    const size = { stitches: 3, rows: 2 }
    const stitchMask = [
      [true, false, true],
      [false, true, false],
    ]
    const mask = Array.from({ length: 7 }, () => Array(8).fill(false))

    expect(maskToStitches(markStitches(mask, size, stitchMask, true), size)).toEqual(stitchMask)
  })
})

describe("brushStitches", () => {
  const size = { stitches: 4, rows: 3 }

  test("size 1 is the stitch itself", () => {
    expect(brushStitches(size, 2, 1, 1)).toEqual([
      [false, false, false, false],
      [false, false, true, false],
      [false, false, false, false],
    ])
  })

  test("size 3 is a square around the stitch, cut off at the edge", () => {
    expect(brushStitches(size, 0, 0, 3)).toEqual([
      [true, true, false, false],
      [true, true, false, false],
      [false, false, false, false],
    ])
  })

  test("rejects an even or missing size", () => {
    expect(() => brushStitches(size, 0, 0, 2)).toThrow("brush size must be a positive odd integer")
    expect(() => brushStitches(size, 0, 0, 0)).toThrow("brush size must be a positive odd integer")
  })
})
