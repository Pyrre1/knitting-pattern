// Turns a grid 90° so a design can be knitted sideways (e.g. text along a scarf),
// or 180° so it reads right once a brim or cuff is folded over.
// Works on any cell values: pixels [r, g, b] or palette indexes.
export function rotateGrid(grid, turn) {
  if (turn === "none") return grid
  if (turn === "180") return grid.map((row) => [...row].reverse()).reverse()
  if (turn !== "right" && turn !== "left") {
    throw new Error("turn must be 'none', 'right', 'left' or '180'")
  }

  const rows = grid.length
  const stitches = grid[0]?.length ?? 0

  return Array.from({ length: stitches }, (_, y) =>
    Array.from({ length: rows }, (_, x) =>
      turn === "right" ? grid[rows - 1 - x][y] : grid[x][stitches - 1 - y],
    ),
  )
}

const INVERSE_TURN = { none: "none", right: "left", left: "right", 180: "180" }

// Back to how the grid was before rotateGrid(grid, turn), e.g. a mask edited on the turned image
export function unrotateGrid(grid, turn) {
  if (!(turn in INVERSE_TURN)) throw new Error("turn must be 'none', 'right', 'left' or '180'")
  return rotateGrid(grid, INVERSE_TURN[turn])
}

// Gauge seen from a grid that is turned 90°: its rows run across the stitches
export function rotateGauge({ stitchesPerCm, rowsPerCm, stitchesPerInch, rowsPerInch }) {
  return {
    stitchesPerCm: rowsPerCm,
    rowsPerCm: stitchesPerCm,
    stitchesPerInch: rowsPerInch,
    rowsPerInch: stitchesPerInch,
  }
}
