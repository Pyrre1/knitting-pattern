import { createPattern } from "../createPattern.js"

const BLACK = [0, 0, 0]
const WHITE = [255, 255, 255]
const BLUE = [0, 0, 255]
const YELLOW = [255, 255, 0]

// 4x4 image: left half black, right half white
const pixels = [
  [BLACK, BLACK, WHITE, WHITE],
  [BLACK, BLACK, WHITE, WHITE],
  [BLACK, BLACK, WHITE, WHITE],
  [BLACK, BLACK, WHITE, WHITE],
]

// Square stitches: 20 stitches and 20 rows per 10 cm
const squareSwatch = { unit: "cm", width: 10, height: 10, stitches: 20, rows: 20 }

describe("Create Pattern", () => {
  test("builds a pattern from swatch, image, yarn count and width", () => {
    const pattern = createPattern({
      swatch: squareSwatch,
      pixels,
      yarnCount: 2,
      desiredWidth: { unit: "stitches", value: 2 },
    })

    expect(pattern.size.stitches).toBe(2)
    expect(pattern.size.rows).toBe(2)
    expect(pattern.palette).toEqual([
      { source: BLACK, yarn: BLACK },
      { source: WHITE, yarn: WHITE },
    ])
    expect(pattern.grid).toEqual([
      [0, 1],
      [0, 1],
    ])
  })

  test("pairs the given yarns with the image colours without changing the grid", () => {
    const pattern = createPattern({
      swatch: squareSwatch,
      pixels,
      yarnCount: 2,
      yarns: [YELLOW, BLUE],
      desiredWidth: { unit: "stitches", value: 2 },
    })

    expect(pattern.palette).toEqual([
      { source: BLACK, yarn: BLUE },
      { source: WHITE, yarn: YELLOW },
    ])
    expect(pattern.grid).toEqual([
      [0, 1],
      [0, 1],
    ])
  })

  test("adds rows when stitches are wider than tall", () => {
    // 20 stitches, 30 rows per 10 cm -> 1.5 rows per stitch width
    const pattern = createPattern({
      swatch: { unit: "cm", width: 10, height: 10, stitches: 20, rows: 30 },
      pixels,
      yarnCount: 2,
      desiredWidth: { unit: "stitches", value: 2 },
    })

    expect(pattern.size.rows).toBe(3)
    expect(pattern.grid).toHaveLength(3)
  })

  test("finds colours from the full image, not the averaged stitches", () => {
    const RED = [200, 0, 40]
    const GREEN = [0, 140, 90]

    // A 1 px red line between green and white blends away when averaged to 2 stitches
    const row = [GREEN, GREEN, RED, WHITE, WHITE, WHITE]
    const lined = Array.from({ length: 6 }, () => row)

    const pattern = createPattern({
      swatch: squareSwatch,
      pixels: lined,
      yarnCount: 3,
      desiredWidth: { unit: "stitches", value: 2 },
    })

    expect(pattern.palette.map((entry) => entry.source)).toEqual(expect.arrayContaining([GREEN, RED, WHITE]))
  })

  test("fine-tunes the colours only when asked", () => {
    // Red stripes with soft pink edges, a green block and a small black block
    const GREEN = [0, 140, 90]
    const RED = [200, 0, 30]
    const PINK = [
      [237, 171, 181],
      [219, 87, 107],
    ]
    const stripe = [...PINK, ...Array(8).fill(RED), ...[...PINK].reverse()]
    const logo = Array.from({ length: 80 }, (_, y) =>
      Array.from({ length: 80 }, (_, x) => {
        if (y < 20) return x < 40 ? GREEN : WHITE
        if (y >= 70 && x >= 70) return BLACK
        return y >= 66 ? WHITE : (stripe[x % 20] ?? WHITE)
      }),
    )
    const input = {
      swatch: squareSwatch,
      pixels: logo,
      yarnCount: 4,
      desiredWidth: { unit: "stitches", value: 80 },
    }
    const sources = (pattern) => pattern.palette.map((entry) => entry.source)

    expect(sources(createPattern(input))).not.toContainEqual(BLACK)
    expect(sources(createPattern({ ...input, fineTune: true }))).toContainEqual(BLACK)
  })

  test("fine-tune votes per stitch, so thin black text gets no stitch of a third colour", () => {
    // Green band on top; below, a black/white checkerboard: each 3×3 stitch averages to a grey
    // that is nearest to green
    const GREEN = [100, 160, 100]
    const image = Array.from({ length: 12 }, (_, y) =>
      Array.from({ length: 12 }, (_, x) => (y < 3 ? GREEN : (x + y) % 2 === 0 ? BLACK : WHITE)),
    )
    const input = {
      swatch: squareSwatch,
      pixels: image,
      yarnCount: 3,
      desiredWidth: { unit: "stitches", value: 4 },
    }
    const greenStitches = (pattern) => {
      const green = pattern.palette.findIndex((entry) => entry.source.join() === GREEN.join())
      return pattern.grid
        .slice(1)
        .flat()
        .filter((index) => index === green).length
    }

    const fineTuned = createPattern({ ...input, fineTune: true })
    expect(fineTuned.image).toBe(image)
    expect(greenStitches(fineTuned)).toBe(0)
    const averaged = createPattern(input)
    expect(averaged.image).toBeUndefined()
    expect(greenStitches(averaged)).toBeGreaterThan(0)
  })

  test("keeps the scaled pixels for later edits", () => {
    const pattern = createPattern({
      swatch: squareSwatch,
      pixels,
      yarnCount: 2,
      desiredWidth: { unit: "stitches", value: 2 },
    })

    expect(pattern.pixels).toEqual([
      [BLACK, WHITE],
      [BLACK, WHITE],
    ])
  })

  test("with a motif mask, picks colours per area, background first", () => {
    // Left half (black) is the motif
    const mask = pixels.map((row) => row.map((_, x) => x < 2))

    const pattern = createPattern({
      swatch: squareSwatch,
      pixels,
      yarnCount: 2,
      desiredWidth: { unit: "stitches", value: 2 },
      motif: { mask, yarns: 1 },
    })

    expect(pattern.palette.map((entry) => entry.source)).toEqual([WHITE, BLACK])
    expect(pattern.grid).toEqual([
      [1, 0],
      [1, 0],
    ])
  })

  describe("motif mapping", () => {
    const DARK = [40, 40, 40]
    const RED = [220, 0, 0]
    // Stitches: motif black, motif red, background white, background dark grey
    const motifPixels = [
      [BLACK, RED, WHITE, DARK],
      [BLACK, RED, WHITE, DARK],
    ]
    const mask = motifPixels.map((row) => row.map((_, x) => x < 2))
    const make = (mapping) =>
      createPattern({
        swatch: squareSwatch,
        pixels: motifPixels,
        yarnCount: 3,
        desiredWidth: { unit: "stitches", value: 4 },
        motif: { mask, yarns: 2, mapping },
      })

    test("separate (default): one background yarn knits the background in one colour", () => {
      const pattern = make(undefined)

      expect(pattern.palette.map((entry) => entry.area)).toEqual(["background", "motif", "motif"])
      expect(pattern.grid[0]).toEqual([1, 2, 0, 0])
    })

    test("all: a background stitch may take a motif colour", () => {
      const pattern = make("all")

      expect(pattern.areas).toBeUndefined()
      expect(pattern.grid[0]).toEqual([1, 2, 0, 1])
    })
  })
})
