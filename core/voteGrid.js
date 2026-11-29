import { computeCellSizes } from "./accumulator.js"
import { nearestIndex, nearestOf } from "./mapToPalette.js"

// Majority vote per stitch: each image pixel goes to its nearest colour, the stitch takes the most
// common one. Averaging first would turn thin black-on-white lines grey, and grey may be nearest
// to a third colour (e.g. green). Ties keep the colour from `averagedGrid` (deterministic).
// Cells are split like imageScaler (computeCellSizes), so stitch [row][stitch] covers the same pixels.
// `candidatesAt(row, stitch)` → colour indexes that stitch may vote for (areaMapping); omitted = all.
export function voteGrid(image, { stitches, rows }, colours, averagedGrid, candidatesAt) {
  const cellWidths = computeCellSizes(image[0].length, stitches)
  const cellHeights = computeCellSizes(image.length, rows)

  const grid = []
  let yStart = 0
  for (let row = 0; row < rows; row++) {
    const gridRow = []
    let xStart = 0
    for (let stitch = 0; stitch < stitches; stitch++) {
      const votes = countVotes(
        image,
        colours,
        candidatesAt?.(row, stitch),
        xStart,
        xStart + cellWidths[stitch],
        yStart,
        yStart + cellHeights[row],
      )
      gridRow.push(winner(votes, averagedGrid[row][stitch]))
      xStart += cellWidths[stitch]
    }
    grid.push(gridRow)
    yStart += cellHeights[row]
  }
  return grid
}

function countVotes(image, colours, indexes, xStart, xEnd, yStart, yEnd) {
  const votes = colours.map(() => 0)
  const nearest = indexes ? (px) => nearestOf(px, colours, indexes) : (px) => nearestIndex(px, colours)
  for (let y = yStart; y < yEnd; y++) {
    for (let x = xStart; x < xEnd; x++) votes[nearest(image[y][x])]++
  }
  return votes
}

function winner(votes, tieBreak) {
  let best = tieBreak
  votes.forEach((count, index) => {
    if (count > votes[best]) best = index
  })
  return best
}
