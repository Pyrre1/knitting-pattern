import { translate } from "./i18n.js"

const byId = (id) => document.getElementById(id)

// "Advanced settings" button (under the palette) that opens and hides the box with clean-up tools.
// Image patterns only; hiding the box keeps its settings.
// onToggle(open) runs after the button opens or hides the box.
export function initAdvanced({ onToggle }) {
  let available = false
  let open = false

  byId("advanced-toggle").addEventListener("click", () => {
    open = !open
    render()
    onToggle(open)
  })

  function update(isImage) {
    available = isImage
  }

  function render() {
    byId("advanced-toggle").hidden = !available
    byId("advanced").hidden = !available || !open
    byId("advanced-toggle").setAttribute("aria-expanded", String(open))
    byId("advanced-toggle").textContent = translate(open ? "advancedHide" : "advancedTitle")
  }

  return { update, render }
}
