// Live view position = { row, stitch }: row = instruction index in knitting order (0 = first row knitted),
// stitch = index within the row in knitting order, or null while only rows are marked.

export function startPosition() {
  return { row: 0, stitch: null }
}

// Moves `delta` rows, kept on the chart
export function moveRow(position, delta, rowCount) {
  return { row: clampRow(position.row + delta, rowCount), stitch: null }
}

// Row number as the knitter reads it (1 = first knitted) → position, or null when not on the chart
export function positionAtRowNumber(rowNumber, rowCount) {
  if (!Number.isInteger(rowNumber) || rowNumber < 1 || rowNumber > rowCount) return null
  return { row: rowNumber - 1, stitch: null }
}

// Chart row as displayed (0 = top) → position; same mapping as rowInstructions displayRow
export function positionAtDisplayRow(displayRow, rowCount, { start }) {
  const row = start === "bottom" ? rowCount - 1 - displayRow : displayRow
  return { row: clampRow(row, rowCount), stitch: null }
}

// Saved progress may come from storage: anything off the chart starts again at row 1
export function restorePosition(saved, rowCount) {
  const row = saved?.row
  if (!Number.isInteger(row) || row < 0 || row >= rowCount) return startPosition()
  return { row, stitch: Number.isInteger(saved.stitch) ? saved.stitch : null }
}

// Up / down on screen → rows to move: knitted bottom up the next row is above
export function rowDeltaForArrow(arrow, { start }) {
  const upIsNext = start === "bottom"
  return (arrow === "up") === upIsNext ? 1 : -1
}

function clampRow(row, rowCount) {
  return Math.min(Math.max(row, 0), rowCount - 1)
}
