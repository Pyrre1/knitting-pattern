import { areaCandidates, mapWithin } from "../areaMapping.js"

const WHITE = [255, 255, 255]
const BLACK = [0, 0, 0]
const RED = [220, 0, 0]
const GREY = [128, 128, 128]

// Stitch 0 is motif, stitch 1 background
const stitches = [[true, false]]
const palette = [
  { source: WHITE, area: "background" },
  { source: BLACK, area: "motif" },
  { source: GREY, area: "both" },
]

describe("areaCandidates", () => {
  test("separate: each area its own colours and the shared ones", () => {
    const candidatesAt = areaCandidates(palette, { stitches, mapping: "separate" })

    expect(candidatesAt(0, 0)).toEqual([1, 2])
    expect(candidatesAt(0, 1)).toEqual([0, 2])
  })

  test("motifFocus: the motif may use every colour, the background only its own", () => {
    const candidatesAt = areaCandidates(palette, { stitches, mapping: "motifFocus" })

    expect(candidatesAt(0, 0)).toEqual([0, 1, 2])
    expect(candidatesAt(0, 1)).toEqual([0, 2])
  })

  test("a colour without an area fits anywhere", () => {
    const added = [...palette, { source: RED }]
    const candidatesAt = areaCandidates(added, { stitches, mapping: "separate" })

    expect(candidatesAt(0, 0)).toEqual([1, 2, 3])
    expect(candidatesAt(0, 1)).toEqual([0, 2, 3])
  })

  test("an area with no colours left uses the whole palette", () => {
    const backgroundOnly = [{ source: WHITE, area: "background" }]
    const candidatesAt = areaCandidates(backgroundOnly, { stitches, mapping: "separate" })

    expect(candidatesAt(0, 0)).toEqual([0])
  })

  test("rejects an unknown mapping", () => {
    expect(() => areaCandidates(palette, { stitches, mapping: "all" })).toThrow("unknown area mapping: all")
  })
})

describe("mapWithin", () => {
  test("a background stitch nearest to a motif colour takes the nearest background colour", () => {
    const sources = [WHITE, BLACK]
    const candidatesAt = (row, stitch) => (stitch === 0 ? [1] : [0])

    expect(mapWithin([[BLACK, BLACK]], sources, candidatesAt)).toEqual([[1, 0]])
  })
})
