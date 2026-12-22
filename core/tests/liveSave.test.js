import { encodePattern, decodePattern, patternHash, pruneProgress } from "../liveSave.js"

const grid = [
  [0, 1, 1],
  [2, 0, 1],
]
const palette = [
  { source: [1, 2, 3], yarn: [255, 255, 255] },
  { source: [4, 5, 6], yarn: [0, 128, 0] },
  { source: [7, 8, 9], yarn: [10, 20, 30] },
]
const options = { start: "top", method: "flat" }
const cellRatio = 0.75

describe("encodePattern / decodePattern", () => {
  test("encodes rows as base-36 strings and yarns as hex", () => {
    expect(encodePattern({ grid, palette, options, cellRatio })).toEqual({
      v: 1,
      grid: ["011", "201"],
      yarns: ["#ffffff", "#008000", "#0a141e"],
      options: { start: "top", method: "flat" },
      cellRatio: 0.75,
      stitchView: false,
    })
  })

  test("Show stitches is kept; missing = off", () => {
    const encoded = encodePattern({ grid, palette, options, cellRatio, stitchView: true })
    expect(decodePattern(encoded).stitchView).toBe(true)
    delete encoded.stitchView
    expect(decodePattern(encoded).stitchView).toBe(false)
  })

  test("round trip keeps grid, yarns and options; source becomes the yarn", () => {
    const decoded = decodePattern(
      JSON.parse(JSON.stringify(encodePattern({ grid, palette, options, cellRatio }))),
    )
    expect(decoded.grid).toEqual(grid)
    expect(decoded.palette).toEqual(palette.map(({ yarn }) => ({ source: yarn, yarn })))
    expect(decoded.options).toEqual(options)
    expect(decoded.cellRatio).toBe(cellRatio)
  })

  test("indexes above 9 use letters", () => {
    const many = Array.from({ length: 12 }, () => ({ source: [0, 0, 0], yarn: [0, 0, 0] }))
    const encoded = encodePattern({ grid: [[11, 10, 0]], palette: many, options, cellRatio })
    expect(encoded.grid).toEqual(["ba0"])
    expect(decodePattern(encoded).grid).toEqual([[11, 10, 0]])
  })

  test("leaves out extra option fields", () => {
    expect(encodePattern({ grid, palette, options: { ...options, extra: 1 }, cellRatio }).options).toEqual(
      options,
    )
  })

  test.each([
    ["no data", null],
    ["no cell ratio", { v: 1, grid: ["0"], yarns: ["#000000"], options }],
    ["cell ratio 0", { v: 1, grid: ["0"], yarns: ["#000000"], options, cellRatio: 0 }],
    ["cell ratio not a number", { v: 1, grid: ["0"], yarns: ["#000000"], options, cellRatio: "1" }],
    ["bad stitch view", { v: 1, grid: ["0"], yarns: ["#000000"], options, cellRatio: 1, stitchView: "yes" }],
    ["unknown version", { v: 2, grid: ["0"], yarns: ["#000000"], options }],
    ["no yarns", { v: 1, grid: ["0"], yarns: [], options }],
    ["bad yarn colour", { v: 1, grid: ["0"], yarns: ["red"], options }],
    ["no rows", { v: 1, grid: [], yarns: ["#000000"], options }],
    ["rows of different length", { v: 1, grid: ["00", "0"], yarns: ["#000000"], options }],
    ["stitch without a yarn", { v: 1, grid: ["01"], yarns: ["#000000"], options }],
    ["stitch not a digit", { v: 1, grid: ["0-"], yarns: ["#000000"], options }],
    ["bad start", { v: 1, grid: ["0"], yarns: ["#000000"], options: { start: "x", method: "flat" } }],
    ["no options", { v: 1, grid: ["0"], yarns: ["#000000"] }],
  ])("throws on %s", (_, data) => {
    expect(() => decodePattern(data)).toThrow()
  })
})

describe("patternHash", () => {
  test("8 hex digits, same input same hash", () => {
    expect(patternHash(grid, options)).toMatch(/^[0-9a-f]{8}$/)
    expect(patternHash(grid, options)).toBe(
      patternHash(
        grid.map((row) => [...row]),
        { ...options },
      ),
    )
  })

  test("changes with stitches or knitting options", () => {
    const hash = patternHash(grid, options)
    expect(
      patternHash(
        [
          [0, 1, 1],
          [2, 0, 0],
        ],
        options,
      ),
    ).not.toBe(hash)
    expect(patternHash(grid, { ...options, start: "bottom" })).not.toBe(hash)
    expect(patternHash(grid, { ...options, method: "round" })).not.toBe(hash)
  })

  test("rows are kept apart: [[0,1],[1]] differs from [[0],[1,1]]", () => {
    expect(patternHash([[0, 1], [1]], options)).not.toBe(patternHash([[0], [1, 1]], options))
  })
})

describe("pruneProgress", () => {
  test("keeps the most recently used", () => {
    const progress = { a: { usedAt: 1 }, b: { usedAt: 3 }, c: { usedAt: 2 } }
    expect(pruneProgress(progress, 2)).toEqual({ b: { usedAt: 3 }, c: { usedAt: 2 } })
  })

  test("keeps all when under the limit", () => {
    expect(pruneProgress({ a: { usedAt: 1 } }, 50)).toEqual({ a: { usedAt: 1 } })
  })
})
