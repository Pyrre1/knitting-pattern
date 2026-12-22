// File names for saved patterns (PNG, PDF), so saves do not clash and are easy to tell apart.

const PREFIX = "knitting-pattern"
export const MAX_TEXT_LENGTH = 24
// Not allowed in file names on Windows / macOS / Linux, plus control characters
// eslint-disable-next-line no-control-regex
const UNSAFE = /[/\\:*?"<>|\u0000-\u001f\u007f]/g

// → "knitting-pattern_logo_2026-11-22_14-05" (no extension). `date` is read in local time.
export function patternFileName({ imageName, text, date }) {
  const part = imageName ? safePart(withoutExtension(imageName)) : safePart(text ?? "", MAX_TEXT_LENGTH)
  return [PREFIX, part, stamp(date)].filter(Boolean).join("_")
}

export function withoutExtension(name) {
  const dot = name.lastIndexOf(".")
  return dot > 0 ? name.slice(0, dot) : name
}

function safePart(value, maxLength = Infinity) {
  const dashed = value.replace(UNSAFE, "-").replace(/\s+/g, "-").replace(/-+/g, "-")
  return trimEdges(trimEdges(dashed).slice(0, maxLength))
}

function trimEdges(value) {
  return value.replace(/^[-.]+|[-.]+$/g, "")
}

function stamp(date) {
  const pad = (number) => String(number).padStart(2, "0")
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  return `${day}_${pad(date.getHours())}-${pad(date.getMinutes())}`
}
