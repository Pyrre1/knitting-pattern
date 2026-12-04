import { computeCellSizes } from "./accumulator.js"

// Motif marking. The mask lives on the image pixels (`[y][x]` true = motif), so size and gauge
// changes keep it; edits arrive as stitch masks (`[row][stitch]`) and use the scaler's blocks.

// 8 neighbours: a patch joined only at a corner (a diagonal line) is still one patch
const NEIGHBOURS = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
]
// 4 neighbours: a paint fill must not leak through a corner into the next shape
const SIDE_NEIGHBOURS = NEIGHBOURS.filter(([dx, dy]) => dx === 0 || dy === 0)

export function emptyMask(pixels) {
  return pixels.map((row) => row.map(() => false))
}

// Clicked stitch and every stitch of the same colour touching it (flood fill);
// `diagonal: false` follows only sides, not corners
export function quickSelect(grid, x, y, { diagonal = true } = {}) {
  if (y < 0 || y >= grid.length || x < 0 || x >= grid[y].length) {
    throw new Error("stitch is outside the chart")
  }

  const colour = grid[y][x]
  const selected = grid.map((row) => row.map(() => false))
  selected[y][x] = true
  // Explicit stack, not recursion: a big patch would overflow the call stack
  const stack = [[x, y]]
  const neighbours = diagonal ? NEIGHBOURS : SIDE_NEIGHBOURS

  while (stack.length > 0) {
    const [cx, cy] = stack.pop()
    for (const [dx, dy] of neighbours) {
      const nx = cx + dx
      const ny = cy + dy
      if (selected[ny]?.[nx] !== false || grid[ny][nx] !== colour) continue
      selected[ny][nx] = true
      stack.push([nx, ny])
    }
  }

  return selected
}

// Square of `brushSize` × `brushSize` stitches centred on (x, y), cut off at the chart edge
export function brushStitches({ stitches, rows }, x, y, brushSize) {
  if (!Number.isInteger(brushSize) || brushSize < 1 || brushSize % 2 === 0) {
    throw new Error("brush size must be a positive odd integer")
  }
  const reach = (brushSize - 1) / 2

  return Array.from({ length: rows }, (_, row) =>
    Array.from(
      { length: stitches },
      (_, stitch) => Math.abs(stitch - x) <= reach && Math.abs(row - y) <= reach,
    ),
  )
}

// Pixels of the stitches marked in `stitchMask` set to `value`; the rest kept
export function markStitches(mask, size, stitchMask, value) {
  assertStitchMask(stitchMask, size)
  const { stitchOfX, rowOfY } = blockIndexes(mask, size)

  return mask.map((row, y) => row.map((motif, x) => (stitchMask[rowOfY[y]][stitchOfX[x]] ? value : motif)))
}

// Stitch is motif when at least half its pixels are
export function maskToStitches(mask, size) {
  const { stitchOfX, rowOfY } = blockIndexes(mask, size)
  const motif = Array.from({ length: size.rows }, () => Array(size.stitches).fill(0))
  const total = Array.from({ length: size.rows }, () => Array(size.stitches).fill(0))

  mask.forEach((row, y) =>
    row.forEach((isMotif, x) => {
      const stitchRow = rowOfY[y]
      const stitch = stitchOfX[x]
      total[stitchRow][stitch]++
      if (isMotif) motif[stitchRow][stitch]++
    }),
  )

  return motif.map((row, r) => row.map((count, s) => count * 2 >= total[r][s]))
}

function blockIndexes(mask, { stitches, rows }) {
  return {
    stitchOfX: cellOfPixel(computeCellSizes(mask[0].length, stitches)),
    rowOfY: cellOfPixel(computeCellSizes(mask.length, rows)),
  }
}

// [3, 2] → [0, 0, 0, 1, 1]
function cellOfPixel(cellSizes) {
  return cellSizes.flatMap((size, cell) => Array(size).fill(cell))
}

function assertStitchMask(stitchMask, { stitches, rows }) {
  const fits = stitchMask.length === rows && stitchMask.every((row) => row.length === stitches)
  if (!fits) throw new Error("stitch mask must be the size of the chart")
}
