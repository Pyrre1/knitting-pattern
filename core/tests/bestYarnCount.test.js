import { bestYarnCount, trialColours, TRIAL_COLOURS } from "../bestYarnCount.js"
import { imageScaler } from "../imageScaler.js"

const WHITE = [255, 255, 255]
const BLACK = [0, 0, 0]
const RED = [200, 0, 30]
const GREEN = [0, 140, 90]
const BLUE = [0, 60, 200]

// Equal-width columns, 4 rows
const columns = (colours, width) =>
  Array.from({ length: 4 }, () => colours.flatMap((colour) => Array(width).fill(colour)))

describe("Best yarn count", () => {
  test("counts every colour of a flat image", () => {
    const pixels = columns([WHITE, BLACK, RED, GREEN], 5)
    expect(bestYarnCount(trialColours(pixels), pixels, pixels)).toBe(4)
  })

  test("does not count soft edges", () => {
    const edge = [
      [237, 171, 181],
      [219, 87, 107],
    ]
    const pixels = Array.from({ length: 4 }, () => [
      ...Array(8).fill(WHITE),
      ...edge,
      ...Array(8).fill(RED),
      ...Array(8).fill(BLACK),
      ...Array(8).fill(GREEN),
    ])
    expect(bestYarnCount(trialColours(pixels), pixels, pixels)).toBe(4)
  })

  test("has no answer when every trial colour is distinct", () => {
    const shades = [0, 85, 170, 255]
    const colours = shades.flatMap((r) => shades.map((g) => [r, g, 128]))
    const pixels = columns(colours, 4)
    expect(trialColours(pixels)).toHaveLength(TRIAL_COLOURS)
    expect(bestYarnCount(trialColours(pixels), pixels, pixels)).toBeNull()
  })

  test("does not count a colour that wins no stitch", () => {
    // 6 × 4 stitches of 4 × 4 pixels: red, white, two mixed, white, blue. A mixed stitch is half
    // white, a quarter red and a quarter blue: white wins the vote, but the average is a pale purple,
    // and a few purple pixels make it a trial colour
    const CELL = 4
    const PURPLE = [182, 142, 185]
    const stitchColumns = [RED, WHITE, null, null, WHITE, BLUE]
    const pixels = Array.from({ length: 4 * CELL }, (_, y) =>
      Array.from({ length: stitchColumns.length * CELL }, (_, x) => {
        const stitch = Math.floor(x / CELL)
        const [px, py] = [x % CELL, y % CELL]
        if (stitch === 1 && py === 0 && px < 2) return PURPLE
        if (stitchColumns[stitch]) return stitchColumns[stitch]
        return py < 2 ? WHITE : px < 2 ? RED : BLUE
      }),
    )
    const scaled = imageScaler(pixels, { stitches: stitchColumns.length, rows: 4 })
    expect(trialColours(pixels)).toContainEqual(PURPLE)
    expect(bestYarnCount(trialColours(pixels), pixels, scaled)).toBe(3)
  })
})
