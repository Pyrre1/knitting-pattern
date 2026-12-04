import {
  buildPattern,
  setYarn,
  removeColour,
  removeColours,
  addColour,
  paintCell,
  dropEmptyColour,
  dropIndex,
  hasStitches,
  keepYarns,
} from "../patternEdits.js"

const BLACK = [0, 0, 0]
const WHITE = [255, 255, 255]
const GREY = [128, 128, 128]
const DARK_GREY = [60, 60, 60]
const BLUE = [0, 0, 255]

const pixels = [
  [BLACK, DARK_GREY],
  [GREY, WHITE],
]

const threeColours = () =>
  buildPattern(pixels, [
    { source: BLACK, yarn: BLACK },
    { source: GREY, yarn: GREY },
    { source: WHITE, yarn: WHITE },
  ])

// Full image for votes: one row, two stitches of 3 pixels (mostly black, mostly white).
// Averaged, both stitches are grey and nearest to GREEN.
const GREEN = [100, 160, 100]
const image = [[BLACK, WHITE, BLACK, WHITE, WHITE, BLACK]]
const scaledImage = [
  [
    [85, 85, 85],
    [170, 170, 170],
  ],
]
const voted = () =>
  buildPattern(
    scaledImage,
    [BLACK, WHITE, GREEN, BLUE].map((c) => ({ source: c, yarn: c })),
    image,
  )

describe("Pattern Edits", () => {
  describe("buildPattern", () => {
    test("maps pixels to palette indexes by source colour", () => {
      const pattern = threeColours()

      expect(pattern.pixels).toBe(pixels)
      expect(pattern.grid).toEqual([
        [0, 0],
        [1, 2],
      ])
    })

    test("ignores yarn colours when mapping", () => {
      const pattern = buildPattern(pixels, [
        { source: BLACK, yarn: WHITE },
        { source: WHITE, yarn: BLACK },
      ])

      expect(pattern.grid).toEqual([
        [0, 0],
        [1, 1],
      ])
    })
  })

  describe("setYarn", () => {
    test("changes only the yarn and keeps the grid", () => {
      const pattern = threeColours()
      const result = setYarn(pattern, 0, BLUE)

      expect(result.palette[0]).toEqual({ source: BLACK, yarn: BLUE })
      expect(result.grid).toEqual(pattern.grid)
    })

    test("does not modify the original pattern", () => {
      const pattern = threeColours()
      setYarn(pattern, 0, BLUE)

      expect(pattern.palette[0].yarn).toEqual(BLACK)
    })

    test("throws on an invalid index", () => {
      expect(() => setYarn(threeColours(), 3, BLUE)).toThrow("no palette entry at index 3")
    })
  })

  describe("removeColour", () => {
    test("removes the entry and remaps its stitches to the nearest remaining source", () => {
      const result = removeColour(threeColours(), 1)

      expect(result.palette).toEqual([
        { source: BLACK, yarn: BLACK },
        { source: WHITE, yarn: WHITE },
      ])
      // GREY (128) is nearer WHITE than BLACK
      expect(result.grid).toEqual([
        [0, 0],
        [1, 1],
      ])
    })

    test("does not modify the original pattern", () => {
      const pattern = threeColours()
      removeColour(pattern, 1)

      expect(pattern.palette).toHaveLength(3)
    })

    test("throws when removing the last colour", () => {
      const pattern = buildPattern(pixels, [{ source: GREY, yarn: GREY }])

      expect(() => removeColour(pattern, 0)).toThrow("cannot remove the last colour")
    })

    test("throws on an invalid index", () => {
      expect(() => removeColour(threeColours(), -1)).toThrow("no palette entry at index -1")
    })
  })

  describe("addColour", () => {
    test("appends the entry and remaps stitches", () => {
      const result = addColour(threeColours(), DARK_GREY, BLUE)

      expect(result.palette[3]).toEqual({ source: DARK_GREY, yarn: BLUE })
      expect(result.grid).toEqual([
        [0, 3],
        [1, 2],
      ])
    })

    test("uses the source as yarn when no yarn is given", () => {
      const result = addColour(threeColours(), DARK_GREY)

      expect(result.palette[3]).toEqual({ source: DARK_GREY, yarn: DARK_GREY })
    })
  })

  describe("paintCell", () => {
    test("sets one stitch to a palette index", () => {
      const result = paintCell(threeColours(), 1, 0, 2)

      expect(result.grid).toEqual([
        [0, 2],
        [1, 2],
      ])
    })

    test("does not modify the original pattern", () => {
      const pattern = threeColours()
      paintCell(pattern, 1, 0, 2)

      expect(pattern.grid[0]).toEqual([0, 0])
    })

    test("returns the same pattern when the stitch already has that colour", () => {
      const pattern = threeColours()

      expect(paintCell(pattern, 0, 0, 0)).toBe(pattern)
    })

    test("throws on an invalid palette index", () => {
      expect(() => paintCell(threeColours(), 0, 0, 3)).toThrow("no palette entry at index 3")
    })

    test("throws when the stitch is outside the grid", () => {
      expect(() => paintCell(threeColours(), 2, 0, 0)).toThrow("no stitch at 2, 0")
      expect(() => paintCell(threeColours(), 0, -1, 0)).toThrow("no stitch at 0, -1")
    })
  })

  describe("with the full image", () => {
    test("buildPattern votes per stitch and keeps the image", () => {
      expect(buildPattern(scaledImage, voted().palette).grid).toEqual([[2, 2]])
      expect(voted().grid).toEqual([[0, 1]])
      expect(voted().image).toBe(image)
    })

    test("removing a colour remaps by vote too", () => {
      const result = removeColours(voted(), [3])
      expect(result.grid).toEqual([[0, 1]])
      expect(result.image).toBe(image)
    })
  })

  describe("removeColours", () => {
    test("removes several colours and remaps their stitches", () => {
      const result = removeColours(threeColours(), [0, 1])
      expect(result.palette.map((e) => e.source)).toEqual([WHITE])
      expect(result.grid).toEqual([
        [0, 0],
        [0, 0],
      ])
    })

    test("no indexes returns the same pattern", () => {
      const pattern = threeColours()
      expect(removeColours(pattern, [])).toBe(pattern)
    })

    test("cannot remove every colour", () => {
      expect(() => removeColours(threeColours(), [0, 1, 2])).toThrow("cannot remove the last colour")
    })
  })
})

describe("Pattern edits keep other pattern fields", () => {
  const size = { stitches: 3, rows: 1 }
  const colours = [
    [0, 0, 0],
    [255, 255, 255],
    [255, 0, 0],
  ]
  const pattern = {
    ...buildPattern(
      [colours],
      colours.map((source) => ({ source, yarn: source })),
    ),
    size,
  }

  test.each([
    ["removeColour", () => removeColour(pattern, 2)],
    ["removeColours", () => removeColours(pattern, [1, 2])],
    ["addColour", () => addColour(pattern, [0, 0, 255])],
  ])("%s keeps size", (_, edit) => {
    expect(edit().size).toEqual(size)
  })
})

describe("patterns with areas", () => {
  const WHITE_ = [255, 255, 255]
  const BLACK_ = [0, 0, 0]
  const GREY_ = [200, 200, 200]
  const areas = { stitches: [[true, false]], mapping: "separate" }
  const palette = [
    { source: WHITE_, yarn: WHITE_, area: "background" },
    { source: BLACK_, yarn: BLACK_, area: "motif" },
    { source: GREY_, yarn: GREY_, area: "motif" },
  ]

  test("buildPattern keeps each stitch to its area's colours", () => {
    const pattern = buildPattern([[GREY_, GREY_]], palette, undefined, areas)

    expect(pattern.grid).toEqual([[2, 0]])
    expect(pattern.areas).toBe(areas)
  })

  test("a remap after leaving a colour out keeps the areas", () => {
    const pattern = buildPattern([[GREY_, GREY_]], palette, undefined, areas)

    const result = removeColours(pattern, [2])

    expect(result.grid).toEqual([[1, 0]])
    expect(result.areas).toBe(areas)
  })
})

describe("dropEmptyColour", () => {
  // Grey painted over: the grid keeps every other stitch as it is, indexes above shift down
  const paintedOverGrey = () => paintCell(threeColours(), 0, 1, 2)

  test("removes a colour without stitches and only renumbers the grid", () => {
    const pattern = paintedOverGrey()
    const dropped = dropEmptyColour(pattern, 1)
    expect(dropped.palette.map((entry) => entry.source)).toEqual([BLACK, WHITE])
    expect(dropped.grid).toEqual([
      [0, 0],
      [1, 1],
    ])
  })

  test("keeps painted stitches that a remap would change", () => {
    const painted = paintCell(paintedOverGrey(), 1, 1, 0)
    expect(dropEmptyColour(painted, 1).grid[1][1]).toBe(0)
  })

  test("keeps other fields", () => {
    const pattern = { ...paintedOverGrey(), size: { stitches: 2 } }
    expect(dropEmptyColour(pattern, 1).size).toEqual({ stitches: 2 })
  })

  test("refuses a colour that has stitches", () => {
    expect(() => dropEmptyColour(threeColours(), 1)).toThrow("has stitches")
  })

  test("refuses a missing index and the last colour", () => {
    expect(() => dropEmptyColour(threeColours(), 3)).toThrow("no palette entry")
    const one = { palette: [{ source: BLACK, yarn: BLACK }], grid: [[]] }
    expect(() => dropEmptyColour(one, 0)).toThrow("last colour")
  })
})

describe("dropIndex", () => {
  test("shifts indexes above the dropped one down", () => {
    expect(dropIndex([[0, 2, 3]], 1)).toEqual([[0, 1, 2]])
  })

  test("refuses a grid that still uses the index", () => {
    expect(() => dropIndex([[0, 1]], 1)).toThrow("has stitches")
  })
})

describe("hasStitches", () => {
  test("tells whether any stitch uses the index", () => {
    expect(hasStitches([[0], [2]], 2)).toBe(true)
    expect(hasStitches([[0], [2]], 1)).toBe(false)
  })
})

describe("keepYarns", () => {
  test("sets the chosen yarn on entries with the same source colour", () => {
    const kept = keepYarns(threeColours(), [{ source: GREY, yarn: BLUE }])
    expect(kept.palette.map((entry) => entry.yarn)).toEqual([BLACK, BLUE, WHITE])
  })

  test("matches a slightly different source colour (recalculated at another size)", () => {
    const kept = keepYarns(threeColours(), [{ source: [132, 126, 130], yarn: BLUE }])
    expect(kept.palette.map((entry) => entry.yarn)).toEqual([BLACK, BLUE, WHITE])
  })

  test("each entry takes at most one choice, the nearest", () => {
    const chosen = [
      { source: [134, 134, 134], yarn: GREEN },
      { source: GREY, yarn: BLUE },
    ]
    const kept = keepYarns(threeColours(), chosen)
    expect(kept.palette.map((entry) => entry.yarn)).toEqual([BLACK, BLUE, WHITE])
  })

  test("ignores source colours the palette does not have, keeps the grid", () => {
    const pattern = threeColours()
    const kept = keepYarns(pattern, [{ source: GREEN, yarn: BLUE }])
    expect(kept.palette).toEqual(pattern.palette)
    expect(kept.grid).toBe(pattern.grid)
  })
})
