import { motifAdvice } from "../core/yarnAdvice.js"
import { bestYarnCount, trialColours, TRIAL_COLOURS } from "../core/bestYarnCount.js"
import { rotateGrid } from "../core/rotateGrid.js"
import { translate } from "./i18n.js"

// Advice only from this many yarns: 2 yarns cannot go lower
const ADVICE_FROM = 3
const MIN_YARNS = 2
const MIN_MOTIF_YARNS = 1
// Safety stop for one Auto click; fine-tune, then down, then up is the longest expected run
const MAX_AUTO_STEPS = 4

const byId = (id) => document.getElementById(id)

// Image patterns: − yarn / + yarn / Auto improve (best yarn count, up or down) under the palette,
// and Undo, shown once there is a change to undo.
// changeCount(count, { fineTune }) recalculates with that count; false when the user cancelled.
// saveColours() → colour choices to go back to, restoreColours(saved) → goes back (false = cancelled).
// motifYarns() → the marked motif's yarns, or null without a motif: then the buttons change only those.
// rotation() → the turn the pattern was calculated with (rotateGrid), to match the image to its stitches.
// fineTuneOn() → whether fine-tuning is on: at the best count, Auto can still turn it on.
export function initYarnButtons({
  yarnCount,
  changeCount,
  saveColours,
  restoreColours,
  motifYarns,
  rotation,
  fineTuneOn,
}) {
  // Colour choices before each button change, newest last; a manual count change clears it
  let history = []
  // { best } yarn count for Auto improve (null = none found), or null when not an image pattern
  let state = null
  // { from, to } of the last Auto improve step down: going back up from `to` would flip between
  // the two counts, when the up count (trial colours) and the down count (yarnAdvice) disagree
  let autoDown = null

  // Per image: trial colours are slow to find, and turning the image is not free either
  const trials = new WeakMap()
  const turned = new WeakMap()

  // → false when the user cancelled
  async function step(count, options) {
    history.push(saveColours())
    const changed = await changeCount(count, options)
    if (!changed) history.pop()
    return changed
  }

  byId("yarn-less").addEventListener("click", () => step(yarnCount.read() - 1))
  byId("yarn-more").addEventListener("click", async () => {
    const count = yarnCount.read() + 1
    if (await yarnCount.allow(count)) await step(count)
  })
  // One click runs every step (fine-tune, fewer, more) until nothing is left to improve, so a first-time
  // user needs no second click; one Undo goes back to before the click
  byId("yarn-auto").addEventListener("click", async () => {
    history.push(saveColours())
    let changed = false
    for (let i = 0; i < MAX_AUTO_STEPS && canImprove(); i++) {
      if (!(await autoStep())) break
      changed = true
    }
    if (!changed) history.pop()
  })
  byId("yarn-undo").addEventListener("click", async () => {
    const saved = history.pop()
    if (!(await restoreColours(saved))) history.push(saved)
  })

  function canImprove() {
    return state !== null && !(state.best === null && fineTuneOn())
  }

  // → false when the user cancelled. The recalculation updates `state` for the next step.
  async function autoStep() {
    const { best } = state
    const count = yarnCount.read()
    // Right count, but without fine-tuning one yarn can be a blend of two others (e.g. along edges)
    if (best === null) return changeCount(count, { fineTune: true })
    // A blend yarn often means a soft edge took the yarn of a real colour (e.g. black text): fine-tune
    // first at the same count. Stepping down would drop the blend but not bring the colour back.
    if (best < count && !fineTuneOn()) return changeCount(count, { fineTune: true })
    if (best < count) {
      const before = autoDown
      autoDown = { from: count, to: best }
      const changed = await changeCount(best)
      if (!changed) autoDown = before
      return changed
    }
    // Without fine-tuning a soft edge can take the added yarn, and the next step would remove it again
    if (!(await yarnCount.allow(best))) return false
    return changeCount(best, { fineTune: true })
  }

  byId("yarn-undo").addEventListener("click", async () => {
    const saved = history.pop()
    if (!(await restoreColours(saved))) history.push(saved)
  })

  // Detection only: the pattern stays as calculated until a button is used
  // image = its full pixels, or null for text
  function update(pattern, image) {
    if (!pattern || !image) {
      state = null
      return
    }
    state = { best: fewerYarns(pattern) ?? moreYarns(pattern, image) }
  }

  function fewerYarns(pattern) {
    const count = pattern.palette.length
    if (count < ADVICE_FROM) return null
    const { suggested, extra } = motifAdvice(pattern)
    // With a motif: fewer by the flagged motif yarns. The palette can hold fewer colours than the
    // count, so `suggested` could take the motif below 1 yarn.
    if (pattern.areas) return extra.length > 0 ? yarnCount.read() - extra.length : null
    return suggested < count ? suggested : null
  }

  function moreYarns(pattern, image) {
    const count = yarnCount.read()
    if (count >= TRIAL_COLOURS) return null
    if (!trials.has(image)) trials.set(image, trialColours(image))
    const best = bestYarnCount(trials.get(image), turnedImage(image), pattern.pixels)
    if (autoDown?.to === count && best >= autoDown.from) return null
    return best !== null && best > count ? best : null
  }

  function turnedImage(image) {
    const turn = rotation()
    if (turned.get(image)?.turn !== turn) turned.set(image, { turn, pixels: rotateGrid(image, turn) })
    return turned.get(image).pixels
  }

  function clear() {
    history = []
    autoDown = null
  }

  function render() {
    byId("yarn-buttons").hidden = !state
    byId("yarn-buttons-hint").hidden = !state
    if (!state) return

    const count = yarnCount.read()
    const motif = motifYarns()
    const less = byId("yarn-less")
    less.disabled = count <= MIN_YARNS || (motif !== null && motif <= MIN_MOTIF_YARNS)
    less.title = motif !== null && motif <= MIN_MOTIF_YARNS ? translate("yarnLessMotif") : ""
    byId("yarn-more").disabled = count >= yarnCount.max
    byId("yarn-undo").hidden = history.length === 0

    const auto = byId("yarn-auto")
    auto.disabled = state.best === null && fineTuneOn()
    auto.title = autoTitle(count)
  }

  function autoTitle(count) {
    if (state.best !== null) {
      return translate(state.best < count ? "yarnAutoFewer" : "yarnAutoMore", { best: state.best })
    }
    return fineTuneOn() ? translate("yarnAutoNone") : translate("yarnAutoFineTune")
  }

  return { update, clear, render }
}
