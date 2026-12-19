// Live view: fullscreen overlay for knitting row by row. Chart with the current row highlighted,
// that row's instruction in large text, progress kept in the browser per pattern.
import { rowInstructions } from "../core/rowInstructions.js"
import { patternHash } from "../core/liveSave.js"
import {
  startPosition,
  moveRow,
  positionAtRowNumber,
  positionAtDisplayRow,
  restorePosition,
  rowDeltaForArrow,
  displayRowVisibility,
  keepOneMarker,
} from "../core/livePosition.js"
import { drawChart, rgbToHex, LABEL_MARGIN, MIN_STITCH_CELL } from "./chart.js"
import { translate, instructionTerms } from "./i18n.js"
import { loadProgress, saveProgress, loadSettings, saveSettings } from "./liveStore.js"
import { isSupported as wakeLockSupported, keepAwake, release } from "./wakeLock.js"

const byId = (id) => document.getElementById(id)
// Typing fields keep their keys (Space, Backspace, arrows)
const TYPING = "input[type=number], input[type=text], select, textarea"
// Big keys for knitting hands; arrows / WASD fix the marker on the chart
const KEY_ACTIONS = {
  " ": "next",
  enter: "next",
  backspace: "back",
  arrowup: "up",
  w: "up",
  arrowdown: "down",
  s: "down",
}
// Reading direction on the chart, shown in the instruction and as the big arrow under it
const ARROWS = { rtl: "←", ltr: "→" }
const DEFAULT_SETTINGS = { frame: true, fade: true }
// Smallest cell width when the chart is fitted to a very narrow frame
const MIN_CELL_WIDTH = 2

// open({ grid, palette, options, cellRatio, stitchView? }) shows a pattern from data (pattern on screen, saved
// or from a file). cellRatio = cell height ÷ width (stitches per cm ÷ rows per cm); stitchView = Show stitches.
export function initLiveView({ yarnLabel, notify, ask }) {
  const dialog = byId("live-view")
  const canvas = byId("live-chart")
  let chart = null
  let instructions = []
  let hash = null
  let position = startPosition()
  let layout = null
  let saveFailed = false
  let awakeWarned = false
  let settings = readSettings()

  byId("live-close").addEventListener("click", () => dialog.close())
  dialog.addEventListener("close", stopAwake)
  byId("live-next").addEventListener("click", () => step(1))
  byId("live-arrow").addEventListener("click", () => step(1))
  byId("live-back").addEventListener("click", () => step(-1))
  byId("live-set").addEventListener("click", toggleSetMode)
  byId("live-view-settings").addEventListener("click", toggleViewSettings)
  // Esc closes an open drop-down first, then the live view
  dialog.addEventListener("cancel", (event) => {
    if (!setModeOn() && !viewSettingsOpen()) return
    event.preventDefault()
    setSetMode(false)
    setViewSettings(false)
  })
  byId("live-restart").addEventListener("click", () => moveTo(startPosition()))
  byId("live-goto-form").addEventListener("submit", goTo)
  byId("live-awake").addEventListener("change", toggleAwake)
  byId("live-frame").addEventListener("change", changeSettings)
  byId("live-fade").addEventListener("change", changeSettings)
  canvas.addEventListener("click", tapRow)
  dialog.addEventListener("keydown", handleKey)
  window.addEventListener("resize", () => {
    if (dialog.open) render()
  })
  // A mouse click or tap does not leave focus on a button, so Space / Enter keep moving rows
  // instead of pressing that button again; Tab still reaches every control
  // Typing fields still get focus (a click on one sits inside its label)
  dialog.addEventListener("mousedown", (event) => {
    if (event.target.matches(TYPING)) return
    if (event.target.closest("button, label, input[type=checkbox]")) event.preventDefault()
  })

  function open(pattern) {
    chart = pattern
    instructions = rowInstructions(chart.grid, chart.options)
    hash = patternHash(chart.grid, chart.options)
    position = restorePosition(readProgress(), instructions.length)
    saveFailed = false
    byId("live-goto").max = instructions.length
    byId("live-frame").checked = settings.frame
    byId("live-fade").checked = settings.fade
    setSetMode(false)
    setViewSettings(false)
    renderAwake()
    renderYarns()
    dialog.showModal()
    byId("live-body").focus()
    render()
  }

  function render() {
    const instruction = instructions[position.row]
    byId("live-position").textContent = translate(
      instruction.kind === "round" ? "livePositionRound" : "livePositionRow",
      { row: instruction.number, rows: instructions.length },
    )
    renderInstruction(instruction)
    byId("live-back").disabled = position.row === 0
    byId("live-next").disabled = position.row === instructions.length - 1
    byId("live-arrow").disabled = byId("live-next").disabled
    drawLiveChart(instruction.displayRow)
    renderArrow(instruction.direction)
  }

  // "Row 19 (RS) ←:" then one box per run: stitch count large, yarn letter small, border in the yarn colour
  function renderInstruction({ kind, number, side, direction, runs }) {
    const terms = instructionTerms()
    const heading =
      kind === "round"
        ? `${terms.round} ${number} ${ARROWS[direction]}`
        : `${terms.row} ${number} (${terms.sides[side]}) ${ARROWS[direction]}`
    byId("live-instruction").replaceChildren(`${heading}: `, ...runs.map(runBox))
  }

  // Count and letter share one box, so a line break never separates them
  function runBox({ index, count }) {
    const box = document.createElement("span")
    box.className = "live-run"
    box.style.borderColor = rgbToHex(chart.palette[index].yarn)
    const letter = document.createElement("small")
    letter.textContent = yarnLabel(index)
    box.append(String(count), letter)
    return box
  }

  // Yarn overview like the print: letter, colour, stitches (tells near-alike yarns apart by amount)
  function renderYarns() {
    const counts = chart.palette.map(() => 0)
    chart.grid.flat().forEach((index) => counts[index]++)
    const items = chart.palette.map((entry, i) => {
      const item = document.createElement("li")
      const swatch = document.createElement("span")
      swatch.className = "swatch"
      swatch.style.background = rgbToHex(entry.yarn)
      item.append(`${yarnLabel(i)} `, swatch, ` ${translate("stitchCount", { n: counts[i] })}`)
      return item
    })
    byId("live-yarns").replaceChildren(...items)
  }

  // Current knitting direction, centred under the chart
  function renderArrow(direction) {
    const arrow = byId("live-arrow")
    arrow.textContent = ARROWS[direction]
    // The arrow alone would be read as "left arrow"; it is the Next row button
    arrow.setAttribute("aria-label", translate("liveNext"))
  }

  // Cells fill the frame width; the frame shrinks to the chart, so nothing is left empty below it
  function drawLiveChart(displayRow) {
    const { grid, palette, options, cellRatio, stitchView } = chart
    const wrap = byId("live-chart-wrap")
    const cellWidth = Math.max(MIN_CELL_WIDTH, (wrap.clientWidth - 2 * LABEL_MARGIN) / grid[0].length)
    layout = drawChart(canvas, {
      grid,
      palette,
      options,
      cellWidth,
      cellHeight: cellWidth * cellRatio,
      stitchView: stitchView && cellWidth >= MIN_STITCH_CELL,
      rowVisibility: settings.fade ? displayRowVisibility(instructions, position.row) : undefined,
      frameRow: settings.frame ? displayRow : undefined,
    })
    keepRowInView(displayRow)
  }

  function keepRowInView(displayRow) {
    const wrap = byId("live-chart-wrap")
    const rowTop = LABEL_MARGIN + displayRow * layout.cellHeight
    wrap.scrollTop = rowTop - (wrap.clientHeight - layout.cellHeight) / 2
  }

  // Moving on means the position is set, so Set position closes
  function step(delta) {
    setSetMode(false)
    moveTo(moveRow(position, delta, instructions.length))
  }

  function moveTo(next) {
    position = next
    writeProgress()
    render()
  }

  function handleKey(event) {
    if (event.target.matches(TYPING) || event.ctrlKey || event.metaKey || event.altKey) return
    const action = KEY_ACTIONS[event.key.toLowerCase()]
    if (!action) return
    // Reached with Tab: Space / Enter press the focused control as usual
    const pressesControl = event.key === " " || event.key === "Enter"
    if (pressesControl && event.target.matches("button, input")) return
    event.preventDefault()
    if (action === "next") step(1)
    else if (action === "back") step(-1)
    else step(rowDeltaForArrow(action, chart.options))
  }

  // Set position mode only, so a stray tap while knitting does not move the marker
  function tapRow(event) {
    if (!setModeOn()) return
    const box = canvas.getBoundingClientRect()
    const y = (event.clientY - box.top) * (canvas.height / box.height) - LABEL_MARGIN
    const displayRow = Math.floor(y / layout.cellHeight)
    if (displayRow < 0 || displayRow >= instructions.length) return
    moveTo(positionAtDisplayRow(displayRow, instructions.length, chart.options))
  }

  function goTo(event) {
    event.preventDefault()
    const next = positionAtRowNumber(Number(byId("live-goto").value), instructions.length)
    if (!next) return notify("liveGoToInvalid")
    byId("live-goto").value = ""
    moveTo(next)
    byId("live-body").focus()
  }

  // Set position drop-down open = set position mode (tapping the chart moves the marker)
  function setModeOn() {
    return byId("live-set").getAttribute("aria-expanded") === "true"
  }

  // One drop-down open at a time
  function toggleSetMode() {
    setViewSettings(false)
    setSetMode(!setModeOn())
  }

  function setSetMode(on) {
    byId("live-set").setAttribute("aria-expanded", String(on))
    byId("live-set-tools").hidden = !on
    canvas.classList.toggle("live-pick", on)
  }

  function viewSettingsOpen() {
    return byId("live-view-settings").getAttribute("aria-expanded") === "true"
  }

  function toggleViewSettings() {
    setSetMode(false)
    setViewSettings(!viewSettingsOpen())
  }

  function setViewSettings(on) {
    byId("live-view-settings").setAttribute("aria-expanded", String(on))
    byId("live-view-tools").hidden = !on
  }

  function changeSettings(event) {
    const changed = event.target.id === "live-frame" ? "frame" : "fade"
    settings = keepOneMarker({ frame: byId("live-frame").checked, fade: byId("live-fade").checked }, changed)
    byId("live-frame").checked = settings.frame
    byId("live-fade").checked = settings.fade
    try {
      saveSettings(settings)
    } catch {
      // storage blocked (e.g. private mode): the choice lasts this visit only, like the language
    }
    render()
  }

  function readSettings() {
    try {
      return keepOneMarker({ ...DEFAULT_SETTINGS, ...loadSettings() }, "fade")
    } catch {
      // storage blocked or broken: defaults; a change overwrites broken data
      return { ...DEFAULT_SETTINGS }
    }
  }

  function readProgress() {
    try {
      return loadProgress(hash)
    } catch {
      notify("liveStorageFailed")
      return null
    }
  }

  // Reported once per opening, not on every row
  function writeProgress() {
    try {
      saveProgress(hash, position)
    } catch {
      if (saveFailed) return
      saveFailed = true
      notify("liveStorageFailed")
    }
  }

  function renderAwake() {
    const supported = wakeLockSupported()
    byId("live-awake").checked = false
    byId("live-awake").disabled = !supported
    byId("live-awake-unsupported").hidden = supported
  }

  // Battery / burn-in warning once per visit, like the yarn count warnings
  async function toggleAwake() {
    const toggle = byId("live-awake")
    if (!toggle.checked) return release()
    if (!awakeWarned) {
      const agreed = await ask(["liveAwakeWarn"], "liveAwakeTitle")
      // Focus back on the view, so Space moves rows instead of flipping the switch
      byId("live-body").focus()
      if (!agreed) {
        toggle.checked = false
        return
      }
      awakeWarned = true
    }
    try {
      await keepAwake(awakeLost)
    } catch {
      awakeLost()
    }
  }

  function awakeLost() {
    byId("live-awake").checked = false
    notify("liveAwakeFailed")
  }

  function stopAwake() {
    byId("live-awake").checked = false
    release()
  }

  return { open }
}
