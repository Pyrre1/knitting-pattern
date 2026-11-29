import { nearestOf } from "./mapToPalette.js"

// Which palette entries a stitch may use when the pattern has a motif (palette entries carry
// `area`: background, motif or both; an entry without one, e.g. added by hand, fits anywhere).
// - separate: each area only its own colours, so background yarns can change without touching the motif
// - motifFocus: the motif may also use background colours, for more detail in the motif
// (Every colour everywhere needs no areas at all.)
export const AREA_MAPPINGS = ["separate", "motifFocus"]

// `stitches` = [row][stitch] true = motif → candidatesAt(row, stitch) → palette indexes.
// An area left with no colours (e.g. after leaving yarns out) uses the whole palette.
export function areaCandidates(palette, { stitches, mapping }) {
  if (!AREA_MAPPINGS.includes(mapping)) throw new Error(`unknown area mapping: ${mapping}`)

  const all = palette.map((_, index) => index)
  const fits = (area) => all.filter((index) => [area, "both", undefined].includes(palette[index].area))
  const orAll = (indexes) => (indexes.length > 0 ? indexes : all)
  const motif = mapping === "motifFocus" ? all : orAll(fits("motif"))
  const background = orAll(fits("background"))

  return (row, stitch) => (stitches[row][stitch] ? motif : background)
}

// Each stitch → nearest of the colours it may use
export function mapWithin(grid, colours, candidatesAt) {
  return grid.map((row, y) => row.map((px, x) => nearestOf(px, colours, candidatesAt(y, x))))
}
