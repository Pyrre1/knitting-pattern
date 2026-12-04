const byId = (id) => document.getElementById(id)

// Advanced settings, image patterns: tick box that recalculates with fine-tuned colours (createPattern `fineTune`).
// onToggle(apply) asks about painted stitches, then calls apply() and recalculates.
export function initFineTune({ onToggle }) {
  let on = false

  byId("fine-tune").addEventListener("change", () =>
    onToggle(() => {
      on = !on
    }),
  )

  function reset() {
    load({ on: false })
  }

  function load(saved) {
    on = saved.on
  }

  function render() {
    byId("fine-tune").checked = on
  }

  return { isOn: () => on, save: () => ({ on }), load, reset, render }
}
