// Compact, versioned pattern data for live view (saved in the browser), reusable by a pattern file later.
// Shape: { v: 1, grid: ["0012", …] (one base-36 digit per stitch), yarns: ["#rrggbb", …],
// options: { start, method }, cellRatio, stitchView }
// cellRatio = stitches per cm ÷ rows per cm (cell height ÷ width); stitchView = Show stitches, missing = off.
// Stored data may be broken or edited, so decoding validates everything.

export const FORMAT_VERSION = 1
const DIGITS_BASE = 36
const HEX_COLOUR = /^#[0-9a-f]{6}$/
const STARTS = ["bottom", "top"]
const METHODS = ["flat", "round"]
// FNV-1a 32-bit constants
const FNV_OFFSET = 0x811c9dc5
const FNV_PRIME = 0x01000193

export function encodePattern({ grid, palette, options, cellRatio, stitchView = false }) {
  if (palette.length > DIGITS_BASE) throw new Error(`at most ${DIGITS_BASE} yarns can be saved`)
  return {
    v: FORMAT_VERSION,
    grid: grid.map((row) => row.map((index) => index.toString(DIGITS_BASE)).join("")),
    yarns: palette.map((entry) => toHex(entry.yarn)),
    options: { start: options.start, method: options.method },
    cellRatio,
    stitchView,
  }
}

// → { grid, palette: [{ source, yarn }], options, cellRatio, stitchView }; source = yarn, since only yarns are saved
export function decodePattern(data) {
  if (data?.v !== FORMAT_VERSION) throw new Error(`unknown pattern version: ${data?.v}`)
  const yarns = decodeYarns(data.yarns)
  return {
    grid: decodeGrid(data.grid, yarns.length),
    palette: yarns.map((yarn) => ({ source: yarn, yarn })),
    options: decodeOptions(data.options),
    cellRatio: decodeCellRatio(data.cellRatio),
    stitchView: decodeStitchView(data.stitchView),
  }
}

// Key for progress: same stitches + knitting order = same pattern. Yarn colours are left out,
// so recolouring a pattern keeps its progress. → 8 hex digits.
export function patternHash(grid, { start, method }) {
  const text = `${start}|${method}|${grid.map((row) => row.join(",")).join(";")}`
  let hash = FNV_OFFSET
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, FNV_PRIME) >>> 0
  }
  return hash.toString(16).padStart(8, "0")
}

// Keeps the `max` most recently used entries of { key: { …, usedAt } }
export function pruneProgress(progress, max) {
  const newest = Object.entries(progress)
    .sort(([, a], [, b]) => b.usedAt - a.usedAt)
    .slice(0, max)
  return Object.fromEntries(newest)
}

function decodeYarns(yarns) {
  if (!Array.isArray(yarns) || yarns.length === 0 || yarns.length > DIGITS_BASE) {
    throw new Error("saved pattern has no valid yarn list")
  }
  return yarns.map((hex) => {
    if (typeof hex !== "string" || !HEX_COLOUR.test(hex)) throw new Error(`bad yarn colour: ${hex}`)
    return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16))
  })
}

function decodeGrid(rows, yarnCount) {
  if (!Array.isArray(rows) || rows.length === 0) throw new Error("saved pattern has no rows")
  const width = rows[0]?.length
  return rows.map((row) => {
    if (typeof row !== "string" || row.length === 0 || row.length !== width) {
      throw new Error("saved pattern rows differ in length")
    }
    return [...row].map((digit) => {
      const index = parseInt(digit, DIGITS_BASE)
      if (!(index < yarnCount)) throw new Error(`bad stitch: ${digit}`)
      return index
    })
  })
}

function decodeOptions(options) {
  if (!STARTS.includes(options?.start) || !METHODS.includes(options?.method)) {
    throw new Error("saved pattern has bad knitting options")
  }
  return { start: options.start, method: options.method }
}

function decodeCellRatio(ratio) {
  if (!Number.isFinite(ratio) || ratio <= 0) throw new Error(`bad cell ratio: ${ratio}`)
  return ratio
}

function decodeStitchView(stitchView = false) {
  if (typeof stitchView !== "boolean") throw new Error(`bad stitch view: ${stitchView}`)
  return stitchView
}

function toHex(rgb) {
  return `#${rgb.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`
}
