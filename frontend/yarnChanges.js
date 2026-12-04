import { keepYarns } from "../core/patternEdits.js"
import { rgbToHex } from "./chart.js"

// Yarn colours picked with Change, kept by source colour so a recalculation (size, gauge, yarns left
// out, fine-tune …) keeps them. Reset on a new image and when own yarn colours change: those then
// decide the yarns.
export function initYarnChanges() {
  let chosen = new Map()

  return {
    set: (source, yarn) => chosen.set(rgbToHex(source), { source, yarn }),
    forget: (source) => chosen.delete(rgbToHex(source)),
    reset: () => {
      chosen = new Map()
    },
    apply: (pattern) => keepYarns(pattern, [...chosen.values()]),
  }
}
