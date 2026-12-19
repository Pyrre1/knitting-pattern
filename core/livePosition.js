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

// Fading the chart by distance from the current row (knitting order): the next rows stay clearer
// than the ones already knitted. Never fainter than the motif veil (30 % visible).
export const MIN_VISIBILITY = 0.3
const NEXT_VISIBILITY = 0.8
const PREVIOUS_VISIBILITY = 0.6
const VISIBILITY_STEP = 0.2

// distance = row − current row (+1 = next row) → 0…1 visible
export function rowVisibility(distance) {
  if (distance === 0) return 1
  const first = distance > 0 ? NEXT_VISIBILITY : PREVIOUS_VISIBILITY
  const faded = first - VISIBILITY_STEP * (Math.abs(distance) - 1)
  // Rounded so steps compare exactly (0.8 − 0.4 is not 0.4 in floating point)
  return Math.max(MIN_VISIBILITY, Math.round(faded * 100) / 100)
}

// rowInstructions + current instruction index → visibility per displayed row (0 = top)
export function displayRowVisibility(instructions, currentRow) {
  const visibility = []
  instructions.forEach((instruction, row) => {
    visibility[instruction.displayRow] = rowVisibility(row - currentRow)
  })
  return visibility
}

// View settings { frame, fade }: at least one shows where you are. Switching off the last one
// turns the other one back on.
export function keepOneMarker(settings, changed) {
  if (Object.values(settings).some(Boolean)) return settings
  const other = Object.keys(settings).find((key) => key !== changed)
  return { ...settings, [other]: true }
}

function clampRow(row, rowCount) {
  return Math.min(Math.max(row, 0), rowCount - 1)
}
