import { motifAdvice } from "../core/yarnAdvice.js"
import { removeColours } from "../core/patternEdits.js"
import { translate } from "./i18n.js"
import { rgbToHex } from "./chart.js"

const MIN_YARNS = 2
const MIN_MOTIF_YARNS = 1

const byId = (id) => document.getElementById(id)

// Advanced, image patterns: the yarns yarnAdvice flags, each with a tick box; unticked = left out
// (removeColours: its stitches go to the nearest yarn left). Left-out yarns are remembered by source
// colour, so a change that keeps the colours (size, gauge) keeps them out; reset on a new colour set.
// With a marked motif only motif yarns are flagged, and the motif keeps at least one.
// The list shows the pattern on screen (shown): stitch counts after painting, yarns after Change.
// onToggle(apply, { source, leaving }) decides how the change is made (recalculate, or drop an
// empty yarn as it is), then calls apply().
export function initYarnFlags({ onToggle }) {
  let base = null
  let flags = []
  let leftOut = new Set()

  // Pattern as calculated → pattern shown (flagged yarns left out)
  function apply(pattern, isImage) {
    base = isImage ? pattern : null
    flags = base && base.palette.length > MIN_YARNS ? motifAdvice(base).flags : []
    const flagged = new Set(flags.map((flag) => key(flag.index)))
    leftOut = new Set([...leftOut].filter((colour) => flagged.has(colour)))
    if (!base) return pattern
    const indexes = base.palette.flatMap((_, i) => (leftOut.has(key(i)) ? [i] : []))
    return removeColours(base, indexes)
  }

  function reset() {
    leftOut = new Set()
  }

  function key(index) {
    return rgbToHex(base.palette[index].source)
  }

  function load(saved) {
    leftOut = new Set(saved)
  }

  function render(shown) {
    byId("yarn-flags").hidden = flags.length === 0
    if (flags.length === 0) return

    // Base index → index on screen (left-out yarns are missing there), matched by source colour
    const shownIndex = base.palette.map((entry) =>
      shown.palette.findIndex((shownEntry) => rgbToHex(shownEntry.source) === rgbToHex(entry.source)),
    )
    const counts = shown.palette.map(() => 0)
    shown.grid.flat().forEach((index) => counts[index]++)
    const countOf = (index) => (shownIndex[index] === -1 ? 0 : counts[shownIndex[index]])
    const yarnOf = (index) =>
      shownIndex[index] === -1 ? base.palette[index].yarn : shown.palette[shownIndex[index]].yarn
    const kept = base.palette.length - leftOut.size
    const motifKept = base.palette.filter((entry, i) => entry.area === "motif" && !leftOut.has(key(i))).length
    const lastKept = base.areas ? motifKept <= MIN_MOTIF_YARNS : kept <= MIN_YARNS

    byId("yarn-flags-list").replaceChildren(
      ...flags.map((flag) => {
        const colour = key(flag.index)
        const out = leftOut.has(colour)
        const box = document.createElement("input")
        box.type = "checkbox"
        box.checked = !out
        box.disabled = !out && lastKept
        box.addEventListener("change", () =>
          onToggle(
            () => {
              if (out) leftOut.delete(colour)
              else leftOut.add(colour)
            },
            { source: base.palette[flag.index].source, leaving: !out },
          ),
        )

        const label = document.createElement("label")
        label.append(
          box,
          swatch(yarnOf(flag.index)),
          // An empty yarn painted with since is no longer "without stitches"
          ...(flag.reason === "empty" && countOf(flag.index) > 0 ? [] : reason(flag, yarnOf)),
          ` ${translate("stitchCount", { n: countOf(flag.index) })}`,
        )
        const li = document.createElement("li")
        li.append(label)
        return li
      }),
    )
  }

  function reason(flag, yarnOf) {
    if (flag.reason === "empty") return [` ${translate("flagEmpty")}`]
    if (flag.reason === "near") return [` ${translate("flagNear")} `, swatch(yarnOf(flag.with[0]))]
    return [
      ` ${translate("flagBlend")} `,
      swatch(yarnOf(flag.with[0])),
      ` ${translate("flagAnd")} `,
      swatch(yarnOf(flag.with[1])),
    ]
  }

  function swatch(yarn) {
    const span = document.createElement("span")
    span.className = "swatch"
    span.style.background = rgbToHex(yarn)
    return span
  }

  return { apply, reset, save: () => [...leftOut], load, render }
}
