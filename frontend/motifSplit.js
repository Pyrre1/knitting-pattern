import { changeMotifYarns, splitYarns } from "../core/areaColours.js"

const byId = (id) => document.getElementById(id)

const DEFAULT_MAPPING = "separate"

// Advanced box, image patterns with a marked motif: slider that splits the yarns between motif and
// background (createPattern `motif.yarns`), and which yarns each area may use (`motif.mapping`).
// A yarn count change keeps the motif's yarns (splitYarns); the yarn buttons change only the motif's
// (changeMotifYarns).
// onChange(apply) asks about painted stitches, then calls apply() and recalculates.
export function initMotifSplit({ onChange }) {
  // null = not split yet: the first split comes from the yarn count
  let split = null
  let mapping = DEFAULT_MAPPING

  const slider = byId("motif-yarns")
  slider.addEventListener("input", () => renderCounts(Number(slider.value), Number(slider.max) + 1))
  // On release, not while dragging: each value recalculates the pattern
  slider.addEventListener("change", () => {
    const total = split.motif + split.background
    const motif = Number(slider.value)
    onChange(() => {
      split = { motif, background: total - motif }
    })
  })

  for (const radio of mappingRadios()) {
    radio.addEventListener("change", () =>
      onChange(() => {
        mapping = radio.value
      }),
    )
  }

  // Split for `count` yarns, kept for the next change
  function fit(count) {
    split = splitYarns(count, split)
    return split
  }

  // Split after a yarn button changes the count to `count`; not kept until load()
  function afterButton(count) {
    return split && changeMotifYarns(split, count)
  }

  function reset() {
    split = null
    mapping = DEFAULT_MAPPING
  }

  // Shown once a motif is applied, i.e. the pattern is split
  function render(isSplit) {
    byId("motif-split").hidden = !isSplit || !split
    if (!split) return
    const total = split.motif + split.background
    slider.min = "1"
    slider.max = String(total - 1)
    slider.value = String(split.motif)
    renderCounts(split.motif, total)
    for (const radio of mappingRadios()) radio.checked = radio.value === mapping
  }

  function renderCounts(motif, total) {
    byId("motif-yarns-motif").textContent = String(motif)
    byId("motif-yarns-background").textContent = String(total - motif)
  }

  return {
    fit,
    afterButton,
    save: () => split,
    load: (saved) => {
      split = saved
    },
    mapping: () => mapping,
    reset,
    render,
  }
}

function mappingRadios() {
  return document.querySelectorAll('input[name="motif-mapping"]')
}
