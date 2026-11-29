import { gaugeInterpreter } from "./gaugeInterpreter.js"
import { sizeInterpreter } from "./sizeInterpreter.js"
import { imageScaler } from "./imageScaler.js"
import { basicColours, pickColours } from "./pickColours.js"
import { pairYarns } from "./pairYarns.js"
import { buildPattern } from "./patternEdits.js"
import { areaPalette } from "./areaColours.js"
import { maskToStitches } from "./motifMask.js"

// Motif mapping that lets every stitch use every colour (no areas kept)
const MAP_ALL = "all"

// `motif: { mask, yarns, mapping }` picks colours per area (areaPalette); the background gets the other
// yarns. `mapping` (default separate, see areaMapping) limits stitches to their area's colours;
// "all" lets every stitch use every colour.
export function createPattern({
  swatch,
  pixels,
  yarnCount,
  yarns = [],
  desiredWidth,
  fineTune = false,
  motif,
}) {
  const gauge = gaugeInterpreter(swatch)

  const size = sizeInterpreter({
    gauge,
    desiredWidth,
    imageAspectRatio: pixels.length / pixels[0].length,
  })

  // Colours come from the full image: averaging into stitches blends thin lines away
  const scaled = imageScaler(pixels, size)
  const sources = pickSources(pixels, scaled, yarnCount, fineTune, motif)
  const palette = pairYarns(
    sources.map((entry) => entry.colour),
    yarns,
  ).map((entry, i) => (sources[i].area ? { ...entry, area: sources[i].area } : entry))
  const mapping = motif?.mapping ?? "separate"
  const areas =
    motif && mapping !== MAP_ALL ? { stitches: maskToStitches(motif.mask, size), mapping } : undefined

  // Fine-tune also votes per stitch, so black text on white does not average into a grey stitch
  // that is nearest to another colour
  return { ...buildPattern(scaled, palette, fineTune ? pixels : undefined, areas), size }
}

// → [{ colour, area? }]
function pickSources(pixels, scaled, yarnCount, fineTune, motif) {
  if (motif) {
    return areaPalette(pixels, motif.mask, { motif: motif.yarns, background: yarnCount - motif.yarns })
  }
  const colours = fineTune ? pickColours(pixels, scaled, yarnCount) : basicColours(pixels, yarnCount)
  return colours.map((colour) => ({ colour }))
}
