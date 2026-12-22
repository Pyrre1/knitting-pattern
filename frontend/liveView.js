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
  readLiveSettings,
  withOneMarker,
  DEFAULT_SETTINGS,
} from "../core/livePosition.js"
import { maxZoom, anchoredScroll, scrollToShow } from "../core/liveZoom.js"
import { drawChart, rgbToHex, LABEL_MARGIN, MIN_STITCH_CELL } from "./chart.js"
import { translate, instructionTerms } from "./i18n.js"
import { loadProgress, saveProgress, loadSettings, saveSettings } from "./liveStore.js"
import { initLiveSaveMenu } from "./liveSaveMenu.js"
import { initLiveZoom } from "./liveZoom.js"
import { initLiveNav } from "./liveNav.js"
import { isSupported as wakeLockSupported, keepAwake, release } from "./wakeLock.js"

const byId = (id) => document.getElementById(id)
// Typing fields keep their keys (Space, Backspace, arrows)
const TYPING = "input[type=number], input[type=text], select, textarea"
// Big keys for knitting hands; ↑ ↓ / W S change row on the chart, ← → / A D go along the row (liveNav.js)
const KEY_ACTIONS = {
  " ": "next",
  enter: "next",
  backspace: "back",
  arrowup: "up",
  w: "up",
  arrowdown: "down",
  s: "down",
  arrowleft: "left",
  a: "left",
  arrowright: "right",
  d: "right",
}
// View settings switch → settings key; Next is = radios
const SETTING_SWITCHES = {
  "live-frame": "frame",
  "live-fade": "fade",
  "live-follow": "follow",
  "live-tap": "tap",
}
// Reading direction on the chart, shown in the instruction and as the big arrow under it
const ARROWS = { rtl: "←", ltr: "→" }
// Smallest cell width when the chart is fitted to a very narrow frame
const MIN_CELL_WIDTH = 2
// Header drop-downs: button id → the box it opens. Set position open = set position mode
// (tapping the chart moves the marker).
const MENUS = {
  "live-set": "live-set-tools",
  "live-view-settings": "live-view-tools",
  "live-save": "live-save-tools",
}

// open({ grid, palette, options, cellRatio, stitchView?, name?, saved? }) shows a pattern from data (pattern on screen,
// saved or from a file). cellRatio = cell height ÷ width (stitches per cm ÷ rows per cm); stitchView = Show
// stitches to start with; name = suggested when saving; saved = opened from the saved list.
export function initLiveView({ yarnLabel, notify, ask }) {
  const dialog = byId("live-view")
  const canvas = byId("live-chart")
  const wrap = byId("live-chart-wrap")
  let chart = null
  let instructions = []
  let hash = null
  let position = startPosition()
  let layout = null
  let saveFailed = false
  let awakeWarned = false
  let settings = readSettings()
  const zoom = initLiveZoom({ wrap, maxZoom: maxChartZoom, onZoom: drawZoomed })
  const saveMenu = initLiveSaveMenu({ getPattern: () => chart, notify })
  const nav = initLiveNav({
    wrap,
    state: navState,
    onRow: (delta) => step(delta, delta > 0 ? "start" : "end"),
    // Moving on means the position is set, so Set position closes
    onPan: () => setMenu("live-set", false),
  })

  byId("live-close").addEventListener("click", () => dialog.close())
  dialog.addEventListener("close", stopAwake)
  for (const menu of Object.keys(MENUS)) byId(menu).addEventListener("click", () => toggleMenu(menu))
  // Esc closes an open drop-down first, then the live view
  dialog.addEventListener("cancel", (event) => {
    if (!Object.keys(MENUS).some(menuOpen)) return
    event.preventDefault()
    closeMenus()
  })
  byId("live-restart").addEventListener("click", () => moveTo(startPosition()))
  byId("live-goto-form").addEventListener("submit", goTo)
  byId("live-awake").addEventListener("change", toggleAwake)
  for (const id of Object.keys(SETTING_SWITCHES)) byId(id).addEventListener("change", changeSettings)
  for (const radio of document.querySelectorAll("input[name=live-next-is]"))
    radio.addEventListener("change", changeSettings)
  byId("live-stitches").addEventListener("change", changeStitchView)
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
    showSettings()
    byId("live-stitches").checked = Boolean(chart.stitchView)
    closeMenus()
    saveMenu.reset(chart.name ?? "", Boolean(chart.saved))
    zoom.reset()
    renderAwake()
    renderYarns()
    dialog.showModal()
    byId("live-body").focus()
    render()
    nav.showRowEdge("start")
  }

  function render() {
    const instruction = instructions[position.row]
    byId("live-position").textContent = translate(
      instruction.kind === "round" ? "livePositionRound" : "livePositionRow",
      { row: instruction.number, rows: instructions.length },
    )
    renderInstruction(instruction)
    drawLiveChart(instruction.displayRow)
    renderArrow(instruction.direction)
    nav.update()
  }

  function navState() {
    return {
      layout,
      instruction: instructions[position.row],
      stitches: chart.grid[0].length,
      isFirst: position.row === 0,
      isLast: position.row === instructions.length - 1,
      settings,
      picking: menuOpen("live-set"),
      options: chart.options,
    }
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

  function drawLiveChart(displayRow) {
    drawAtZoom()
    centreRow(displayRow)
  }

  // At zoom 1 cells fill the frame width; the frame shrinks to the chart, so nothing is left empty below it
  function fitCellWidth() {
    return Math.max(MIN_CELL_WIDTH, (wrap.clientWidth - 2 * LABEL_MARGIN) / chart.grid[0].length)
  }

  function maxChartZoom() {
    return maxZoom({
      stitches: chart.grid[0].length,
      rows: chart.grid.length,
      cellRatio: chart.cellRatio,
      fitCellWidth: fitCellWidth(),
      margin: LABEL_MARGIN,
    })
  }

  function drawAtZoom() {
    const { grid, palette, options, cellRatio, stitchView } = chart
    const cellWidth = fitCellWidth() * zoom.current()
    const stitchesFit = cellWidth >= MIN_STITCH_CELL
    byId("live-stitches-small").hidden = !stitchView || stitchesFit
    layout = drawChart(canvas, {
      grid,
      palette,
      options,
      cellWidth,
      cellHeight: cellWidth * cellRatio,
      stitchView: stitchView && stitchesFit,
      // The row frame is drawn over the chart by liveNav.js: it shows where the next step goes
      rowVisibility: settings.fade ? displayRowVisibility(instructions, position.row) : undefined,
    })
  }

  // Zooming keeps the point under the pointer / fingers in place, as long as the current row stays in view
  function drawZoomed({ from, to }) {
    const { displayRow } = instructions[position.row]
    const before = { left: wrap.scrollLeft, top: wrap.scrollTop, cellWidth: layout.cellWidth }
    drawAtZoom()
    const ratio = layout.cellWidth / before.cellWidth
    const margin = LABEL_MARGIN
    wrap.scrollLeft = anchoredScroll({ scroll: before.left, from: from.x, to: to.x, ratio, margin })
    wrap.scrollTop = scrollToShow({
      scroll: anchoredScroll({ scroll: before.top, from: from.y, to: to.y, ratio, margin }),
      viewSize: wrap.clientHeight,
      start: rowTop(displayRow),
      size: layout.cellHeight,
    })
    nav.update()
  }

  function rowTop(displayRow) {
    return LABEL_MARGIN + displayRow * layout.cellHeight
  }

  function centreRow(displayRow) {
    wrap.scrollTop = rowTop(displayRow) - (wrap.clientHeight - layout.cellHeight) / 2
  }

  // Moving on means the position is set, so Set position closes. edge = side of the new row shown when zoomed in
  function step(delta, edge) {
    setMenu("live-set", false)
    moveTo(moveRow(position, delta, instructions.length), edge)
  }

  function moveTo(next, edge = "start") {
    position = next
    writeProgress()
    render()
    nav.showRowEdge(edge)
  }

  function handleKey(event) {
    if (event.target.matches(TYPING) || event.ctrlKey || event.metaKey || event.altKey) return
    const action = KEY_ACTIONS[event.key.toLowerCase()]
    if (!action) return
    // Reached with Tab: Space / Enter press the focused control as usual
    const pressesControl = event.key === " " || event.key === "Enter"
    if (pressesControl && event.target.matches("button, input")) return
    event.preventDefault()
    if (action === "next") nav.move(1)
    else if (action === "back") nav.move(-1)
    else if (action === "left" || action === "right") nav.side(action)
    else {
      const delta = rowDeltaForArrow(action, chart.options)
      step(delta, delta > 0 ? "start" : "end")
    }
  }

  // Set position mode only, so a stray tap while knitting does not move the marker
  function tapRow(event) {
    if (!menuOpen("live-set")) return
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

  function menuOpen(menu) {
    return byId(menu).getAttribute("aria-expanded") === "true"
  }

  // One drop-down open at a time
  function toggleMenu(menu) {
    const open = !menuOpen(menu)
    closeMenus()
    setMenu(menu, open)
  }

  function closeMenus() {
    for (const menu of Object.keys(MENUS)) setMenu(menu, false)
  }

  function setMenu(menu, open) {
    byId(menu).setAttribute("aria-expanded", String(open))
    byId(MENUS[menu]).hidden = !open
    if (menu !== "live-set") return
    canvas.classList.toggle("live-pick", open)
    // Tap zones step aside while picking a row
    if (layout) nav.update()
  }

  // Belongs to the pattern (saved with it), not to the view settings
  function changeStitchView() {
    chart = { ...chart, stitchView: byId("live-stitches").checked }
    saveMenu.changed()
    render()
  }

  function changeSettings(event) {
    const read = { nextIs: document.querySelector("input[name=live-next-is]:checked").value }
    for (const [id, key] of Object.entries(SETTING_SWITCHES)) read[key] = byId(id).checked
    useSettings(withOneMarker(read, SETTING_SWITCHES[event.target.id]))
  }

  function useSettings(next) {
    settings = next
    showSettings()
    try {
      saveSettings(settings)
    } catch {
      // storage blocked (e.g. private mode): the choice lasts this visit only, like the language
    }
    render()
  }

  function showSettings() {
    for (const [id, key] of Object.entries(SETTING_SWITCHES)) byId(id).checked = settings[key]
    for (const radio of document.querySelectorAll("input[name=live-next-is]"))
      radio.checked = radio.value === settings.nextIs
  }

  function readSettings() {
    try {
      return readLiveSettings(loadSettings())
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
      return
    }
    // Screen on = about to knit: tap zones too (the switch shows it, and can be turned off again)
    if (!settings.tap) useSettings({ ...settings, tap: true })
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
