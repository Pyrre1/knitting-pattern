// Live view: fullscreen overlay for knitting row by row. Chart with the current row highlighted,
// that row's instruction in large text, progress kept in the browser per pattern.
import { rowInstructions, formatInstruction } from "../core/rowInstructions.js"
import { patternHash } from "../core/liveSave.js"
import {
  startPosition,
  moveRow,
  positionAtRowNumber,
  positionAtDisplayRow,
  restorePosition,
  rowDeltaForArrow,
} from "../core/livePosition.js"
import { drawChart, fitCellSize, LABEL_MARGIN } from "./chart.js"
import { translate, instructionTerms } from "./i18n.js"
import { loadProgress, saveProgress } from "./liveStore.js"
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

// getChart() → { grid, palette, options, rowHelp, stitchView, gauge } of the pattern on screen
export function initLiveView({ getChart, yarnLabel, notify }) {
  const dialog = byId("live-view")
  const canvas = byId("live-chart")
  let chart = null
  let instructions = []
  let hash = null
  let position = startPosition()
  let layout = null
  let saveFailed = false

  byId("live-open").addEventListener("click", open)
  byId("live-close").addEventListener("click", () => dialog.close())
  dialog.addEventListener("close", stopAwake)
  byId("live-next").addEventListener("click", () => step(1))
  byId("live-back").addEventListener("click", () => step(-1))
  byId("live-set").addEventListener("change", renderSetMode)
  byId("live-restart").addEventListener("click", () => moveTo(startPosition()))
  byId("live-goto-form").addEventListener("submit", goTo)
  byId("live-awake").addEventListener("change", toggleAwake)
  canvas.addEventListener("click", tapRow)
  dialog.addEventListener("keydown", handleKey)
  // A mouse click or tap does not leave focus on a button, so Space / Enter keep moving rows
  // instead of pressing that button again; Tab still reaches every control
  dialog.addEventListener("mousedown", (event) => {
    if (event.target.closest("button, label, input[type=checkbox]")) event.preventDefault()
  })

  function open() {
    chart = getChart()
    instructions = rowInstructions(chart.grid, chart.options)
    hash = patternHash(chart.grid, chart.options)
    position = restorePosition(readProgress(), instructions.length)
    saveFailed = false
    byId("live-set").checked = false
    byId("live-goto").max = instructions.length
    renderSetMode()
    renderAwake()
    dialog.showModal()
    byId("live-body").focus()
    render()
  }

  function render() {
    const instruction = instructions[position.row]
    const labels = chart.palette.map((_, i) => yarnLabel(i))
    byId("live-position").textContent = translate(
      instruction.kind === "round" ? "livePositionRound" : "livePositionRow",
      { row: instruction.number, rows: instructions.length },
    )
    byId("live-instruction").textContent = formatInstruction(instruction, labels, instructionTerms(), {
      full: true,
    })
    byId("live-back").disabled = position.row === 0
    byId("live-next").disabled = position.row === instructions.length - 1
    drawLiveChart(instruction.displayRow)
  }

  function drawLiveChart(displayRow) {
    const { grid, gauge, ...settings } = chart
    const cells = fitCellSize(grid[0].length, gauge)
    // The veil covers every row but the current one
    const dim = grid.map((row, y) => row.map(() => y === displayRow))
    layout = drawChart(canvas, { ...settings, grid, ...cells, dim })
    keepRowInView(displayRow)
  }

  function keepRowInView(displayRow) {
    const wrap = byId("live-chart-wrap")
    const rowTop = LABEL_MARGIN + displayRow * layout.cellHeight
    wrap.scrollTop = rowTop - (wrap.clientHeight - layout.cellHeight) / 2
  }

  function step(delta) {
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
    if (!byId("live-set").checked) return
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

  function renderSetMode() {
    const on = byId("live-set").checked
    byId("live-set-tools").hidden = !on
    canvas.classList.toggle("live-pick", on)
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
    const note = byId("live-awake-note")
    byId("live-awake").checked = false
    byId("live-awake").disabled = !supported
    note.dataset.i18n = supported ? "liveAwakeNote" : "liveAwakeUnsupported"
    note.textContent = translate(note.dataset.i18n)
  }

  async function toggleAwake() {
    if (!byId("live-awake").checked) return release()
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
}
