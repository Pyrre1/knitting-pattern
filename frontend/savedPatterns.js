// Saved patterns page (#view-live): list with Open and Delete, and deleting everything the site has stored.
import { decodePattern } from "../core/liveSave.js"
import { getLanguage, translate } from "./i18n.js"
import { loadPatterns, deletePattern, storedBytes, clearStorage } from "./liveStore.js"

const byId = (id) => document.getElementById(id)
const BYTES_PER_KB = 1024

// openPattern({ …decoded pattern, name, saved: true }) shows it in live view
export function initSavedPatterns({ openPattern, notify, ask }) {
  byId("saved-clear").addEventListener("click", clearAll)
  window.addEventListener("hashchange", render)
  document.addEventListener("languageswitch", render)
  // May have been saved again under another name
  byId("live-view").addEventListener("close", render)
  render()

  function render() {
    let patterns = []
    let bytes = 0
    let failed = false
    try {
      bytes = storedBytes()
      patterns = loadPatterns()
    } catch {
      failed = true
    }
    byId("saved-failed").hidden = !failed
    byId("saved-empty").hidden = failed || patterns.length > 0
    byId("saved-list").replaceChildren(...patterns.map(renderEntry))
    byId("saved-size").textContent = translate("savedSize", { size: Math.ceil(bytes / BYTES_PER_KB) })
  }

  function renderEntry(entry) {
    const item = document.createElement("li")
    const name = document.createElement("strong")
    name.textContent = entry.name
    const date = document.createElement("span")
    date.className = "saved-date"
    date.textContent = formatDate(entry.savedAt)
    const text = document.createElement("div")
    text.className = "saved-text"
    text.append(name, date)
    item.append(
      text,
      button("savedOpen", entry, () => open(entry)),
      button("savedDelete", entry, () => remove(entry)),
    )
    return item
  }

  // Buttons repeat on every line, so screen readers also get the pattern name
  function button(key, entry, onClick) {
    const element = document.createElement("button")
    element.type = "button"
    element.textContent = translate(key)
    element.setAttribute("aria-label", `${translate(key)}: ${entry.name}`)
    element.addEventListener("click", onClick)
    return element
  }

  function open(entry) {
    let pattern
    try {
      pattern = decodePattern(entry.data)
    } catch {
      return notify("savedBroken")
    }
    openPattern({ ...pattern, name: entry.name, saved: true })
  }

  async function remove(entry) {
    if (!(await ask([["savedDeleteAsk", { name: entry.name }]], "savedDeleteTitle"))) return
    try {
      deletePattern(entry.id)
    } catch {
      notify("savedDeleteFailed")
    }
    render()
  }

  async function clearAll() {
    if (!(await ask(["savedClearAsk"], "savedClearTitle"))) return
    try {
      clearStorage()
    } catch {
      notify("savedDeleteFailed")
    }
    render()
  }
}

function formatDate(time) {
  return new Date(time).toLocaleString(getLanguage(), { dateStyle: "medium", timeStyle: "short" })
}
