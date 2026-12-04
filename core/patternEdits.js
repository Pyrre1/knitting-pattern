import { colourDistance } from "./colourDistance.js"
import { NEAR_DISTANCE } from "./yarnAdvice.js"
import { mapToPalette } from "./mapToPalette.js"
import { voteGrid } from "./voteGrid.js"
import { areaCandidates, mapWithin } from "./areaMapping.js"

// Stitches always map by source colour; yarn is only what gets knitted/displayed.
// With `image` (the full-size pixels, kept by reference) each stitch is a majority vote of its
// image pixels (voteGrid), also on every later remap; without it, the nearest colour to `pixels`.
// With `areas` ({ stitches: [row][stitch] true = motif, mapping }) each stitch only uses the colours
// of its area (areaMapping), also on every later remap.
export function buildPattern(pixels, palette, image, areas) {
  const sources = palette.map((entry) => entry.source)
  const candidatesAt = areas ? areaCandidates(palette, areas) : undefined
  const averaged = candidatesAt ? mapWithin(pixels, sources, candidatesAt) : mapToPalette(pixels, sources)
  const pattern = { pixels, palette, ...(image && { image }), ...(areas && { areas }) }
  if (!image) return { ...pattern, grid: averaged }

  const size = { stitches: pixels[0].length, rows: pixels.length }
  return { ...pattern, grid: voteGrid(image, size, sources, averaged, candidatesAt) }
}

// Remaps the stitches, keeps other fields (e.g. size)
function withPalette(pattern, palette) {
  return { ...pattern, ...buildPattern(pattern.pixels, palette, pattern.image, pattern.areas) }
}

export function setYarn(pattern, index, yarn) {
  assertIndex(pattern, index)

  const palette = pattern.palette.map((entry, i) => (i === index ? { ...entry, yarn } : entry))

  return { ...pattern, palette }
}

// Yarns chosen earlier ([{ source, yarn }]) put back on the entries with (almost) the same source
// colour, e.g. after a recalculation: at another size the colours can shift a little. Nearest pairs
// first, each entry and choice used once; the grid is unchanged.
export function keepYarns(pattern, chosen) {
  const pairs = chosen
    .flatMap((choice) =>
      pattern.palette.map((entry, index) => ({
        choice,
        index,
        distance: colourDistance(choice.source, entry.source),
      })),
    )
    .filter((pair) => pair.distance < NEAR_DISTANCE)
    .sort((a, b) => a.distance - b.distance)

  const yarns = new Map()
  const usedChoices = new Set()
  pairs.forEach(({ choice, index }) => {
    if (yarns.has(index) || usedChoices.has(choice)) return
    yarns.set(index, choice.yarn)
    usedChoices.add(choice)
  })
  const palette = pattern.palette.map((entry, index) =>
    yarns.has(index) ? { ...entry, yarn: yarns.get(index) } : entry,
  )
  return { ...pattern, palette }
}

export function removeColour(pattern, index) {
  assertIndex(pattern, index)
  if (pattern.palette.length === 1) {
    throw new Error("cannot remove the last colour")
  }

  return withPalette(
    pattern,
    pattern.palette.filter((_, i) => i !== index),
  )
}

// Removes several colours at once (palette indexes); stitches go to the nearest colour left
export function removeColours(pattern, indexes) {
  indexes.forEach((index) => assertIndex(pattern, index))
  const palette = pattern.palette.filter((_, i) => !indexes.includes(i))
  if (palette.length === 0) throw new Error("cannot remove the last colour")
  return indexes.length === 0 ? pattern : withPalette(pattern, palette)
}

export function addColour(pattern, source, yarn = source) {
  return withPalette(pattern, [...pattern.palette, { source, yarn }])
}

// Takes out a colour no stitch uses; unlike removeColour nothing is remapped, so painted stitches stay
export function dropEmptyColour(pattern, index) {
  assertIndex(pattern, index)
  if (pattern.palette.length === 1) throw new Error("cannot remove the last colour")
  const palette = pattern.palette.filter((_, i) => i !== index)
  return { ...pattern, palette, grid: dropIndex(pattern.grid, index) }
}

// Grid renumbered for a palette without `index`; the grid must not use it
export function dropIndex(grid, index) {
  if (hasStitches(grid, index)) throw new Error(`colour ${index} has stitches`)
  return grid.map((row) => row.map((cell) => (cell > index ? cell - 1 : cell)))
}

export function hasStitches(grid, index) {
  return grid.some((row) => row.includes(index))
}

// Manual override of one stitch; copies only the changed row
export function paintCell(pattern, x, y, index) {
  assertIndex(pattern, index)
  if (
    !Number.isInteger(y) ||
    y < 0 ||
    y >= pattern.grid.length ||
    !Number.isInteger(x) ||
    x < 0 ||
    x >= pattern.grid[y].length
  ) {
    throw new Error(`no stitch at ${x}, ${y}`)
  }
  if (pattern.grid[y][x] === index) return pattern

  const grid = pattern.grid.map((row, rowIndex) =>
    rowIndex === y ? row.map((cell, cellIndex) => (cellIndex === x ? index : cell)) : row,
  )

  return { ...pattern, grid }
}

function assertIndex(pattern, index) {
  if (!Number.isInteger(index) || index < 0 || index >= pattern.palette.length) {
    throw new Error(`no palette entry at index ${index}`)
  }
}
