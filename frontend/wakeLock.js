// Keeps the screen on while knitting (Screen Wake Lock API). The browser drops the lock when the
// page is hidden, so it is taken again when the page shows. Needs HTTPS (or localhost).
let lock = null
let wanted = false
let onLost = null

export function isSupported() {
  return "wakeLock" in navigator && window.isSecureContext
}

// Rejects when the browser refuses (e.g. battery saver); the caller tells the user.
// `lost` runs when the lock cannot be taken again after the page was hidden.
export async function keepAwake(lost) {
  wanted = true
  onLost = lost
  await acquire()
}

export async function release() {
  wanted = false
  const current = lock
  lock = null
  await current?.release()
}

async function acquire() {
  if (lock) return
  lock = await navigator.wakeLock.request("screen")
  lock.addEventListener("release", () => {
    lock = null
  })
}

document.addEventListener("visibilitychange", () => {
  if (!wanted || document.visibilityState !== "visible") return
  acquire().catch(() => {
    wanted = false
    onLost?.()
  })
})
