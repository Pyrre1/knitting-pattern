// Live view "Save" drop-down: keeps the pattern on this device under a name (list: savedPatterns.js).
// Opening and closing the drop-down is done by liveView.js.
import { encodePattern, patternHash } from "../core/liveSave.js"
import { savedEntry, cleanName } from "../core/savedList.js"
import { savePattern } from "./liveStore.js"

const byId = (id) => document.getElementById(id)

// Once saved (or opened from the saved list), later changes in live view are saved at once
export function initLiveSaveMenu({ getPattern, notify }) {
  let savedName = null

  byId("live-save-form").addEventListener("submit", (event) => {
    event.preventDefault()
    const name = cleanName(byId("live-save-name").value)
    if (!name) return notify("liveSaveNoName")
    if (!save(name)) return
    byId("live-saved").hidden = false
    // Focus back on the view, so Space moves rows
    byId("live-body").focus()
  })
  byId("live-save-name").addEventListener("input", hideSaved)

  function save(name) {
    const pattern = getPattern()
    try {
      savePattern(
        savedEntry({
          hash: patternHash(pattern.grid, pattern.options),
          name,
          savedAt: Date.now(),
          data: encodePattern(pattern),
        }),
      )
    } catch {
      notify("liveSaveFailed")
      return false
    }
    savedName = name
    return true
  }

  // "Saved" is only true until something changes
  function hideSaved() {
    byId("live-saved").hidden = true
  }

  function changed() {
    if (savedName) save(savedName)
    else hideSaved()
  }

  // A pattern was opened: suggest its name
  function reset(name, saved) {
    byId("live-save-name").value = cleanName(name)
    savedName = saved ? cleanName(name) : null
    hideSaved()
  }

  return { reset, changed }
}
